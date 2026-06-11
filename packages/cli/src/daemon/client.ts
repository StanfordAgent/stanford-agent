import { WebSocket } from 'ws';
import type { Agent, SpawnOptions } from '../types.js';

const DEFAULT_PORT = 7171;

function daemonPort(): number {
  return parseInt(process.env.SAGENT_PORT ?? String(DEFAULT_PORT), 10);
}

export interface DaemonClient {
  spawn(options: SpawnOptions): Promise<Agent>;
  listAgents(): Promise<Agent[]>;
  stopAgent(id: string, opts: { force: boolean }): Promise<void>;
  getLogs(id: string, opts: { tail: number }): Promise<string | null>;
  attachStream(id: string): Promise<NodeJS.ReadableStream | null>;
  sendInstruction(id: string, text: string): Promise<void>;
  close(): void;
}

export async function getDaemonClient(): Promise<DaemonClient> {
  const port = daemonPort();
  const url  = `ws://127.0.0.1:${port}`;

  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const pending = new Map<string, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();

    ws.once('open', () => {
      resolve(buildClient(ws, pending));
    });

    ws.once('error', () => {
      reject(new Error(
        `Cannot connect to Stanford Agent daemon on port ${port}.\n` +
        `Start it with: sagent daemon`,
      ));
    });

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as { type: string; [k: string]: unknown };
        const p = pending.get(msg.type);
        if (p) {
          pending.delete(msg.type);
          p.resolve(msg);
        }
      } catch { /* ignore malformed */ }
    });
  });
}

function buildClient(
  ws: WebSocket,
  pending: Map<string, { resolve: (v: unknown) => void; reject: (e: Error) => void }>,
): DaemonClient {
  function rpc<T>(type: string, payload?: unknown, expectType?: string): Promise<T> {
    return new Promise((resolve, reject) => {
      pending.set(expectType ?? `${type}Ok`, { resolve: resolve as (v: unknown) => void, reject });
      ws.send(JSON.stringify({ type, ...payload }));
      setTimeout(() => {
        if (pending.has(expectType ?? `${type}Ok`)) {
          pending.delete(expectType ?? `${type}Ok`);
          reject(new Error(`Daemon RPC "${type}" timed out`));
        }
      }, 10_000);
    });
  }

  return {
    async spawn(options) {
      const res = await rpc<{ agent: Agent }>('spawn', { payload: options });
      return res.agent;
    },
    async listAgents() {
      const res = await rpc<{ agents: Agent[] }>('list');
      return res.agents;
    },
    async stopAgent(id, { force }) {
      await rpc<void>('stop', { id, payload: { force } });
    },
    async getLogs(id, { tail }) {
      const res = await rpc<{ log: string | null }>('getLogs', { id, payload: { tail } });
      return res.log;
    },
    async attachStream(id) {
      // Returns a passthrough stream fed by 'data' messages for this agent
      const { PassThrough } = await import('node:stream');
      const stream = new PassThrough();
      ws.on('message', (raw) => {
        try {
          const msg = JSON.parse(raw.toString());
          if (msg.type === 'agentData' && msg.id === id) {
            stream.push(Buffer.from(msg.chunk as string, 'base64'));
          }
          if (msg.type === 'agentClosed' && msg.id === id) {
            stream.push(null);
          }
        } catch { /* ignore */ }
      });
      ws.send(JSON.stringify({ type: 'attach', id }));
      return stream;
    },
    async sendInstruction(id, text) {
      await rpc<void>('instruct', { id, payload: { text } });
    },
    close() { ws.close(); },
  };
}
