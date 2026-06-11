import { WebSocketServer, WebSocket } from 'ws';
import { EventEmitter } from 'node:events';
import { generateEncryptionKey } from '../utils/crypto.js';
import type { Agent, SpawnOptions } from '../types.js';

export interface DaemonServer {
  wss: WebSocketServer;
  close: () => void;
}

// In-memory agent registry
const agents = new Map<string, Agent & { ws?: WebSocket }>();

export async function startDaemon(options: { port: number }): Promise<DaemonServer> {
  const sessionKey = await generateEncryptionKey();
  const bus = new EventEmitter();
  bus.setMaxListeners(256);

  const wss = new WebSocketServer({ port: options.port, host: '127.0.0.1' });

  wss.on('connection', (ws) => {
    ws.on('message', async (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }

      const { type, id, payload } = msg as {
        type: string;
        id?: string;
        payload?: unknown;
      };

      switch (type) {
        case 'spawn': {
          const opts = payload as SpawnOptions;
          const agent: Agent = {
            id: opts.id,
            task: opts.task,
            provider: opts.provider,
            branch: opts.branch,
            worktreePath: opts.worktreePath,
            port: opts.port,
            status: 'running',
            startedAt: Date.now(),
          };
          agents.set(agent.id, agent);
          bus.emit('agentUpdated', agent);
          ws.send(JSON.stringify({ type: 'spawnOk', agent }));
          break;
        }

        case 'list': {
          ws.send(JSON.stringify({ type: 'listOk', agents: [...agents.values()] }));
          break;
        }

        case 'stop': {
          const a = agents.get(id!);
          if (!a) { ws.send(JSON.stringify({ type: 'err', message: `Unknown agent: ${id}` })); break; }
          a.status = 'stopped';
          agents.set(id!, a);
          ws.send(JSON.stringify({ type: 'stopOk', id }));
          break;
        }

        case 'getLogs': {
          const a = agents.get(id!);
          if (!a) { ws.send(JSON.stringify({ type: 'err', message: `Unknown agent: ${id}` })); break; }
          // Return buffered log (managed per-agent process in real impl)
          ws.send(JSON.stringify({ type: 'logsOk', id, log: '' }));
          break;
        }

        case 'instruct': {
          const a = agents.get(id!);
          if (!a) { ws.send(JSON.stringify({ type: 'err', message: `Unknown agent: ${id}` })); break; }
          bus.emit(`instruct:${id}`, payload);
          ws.send(JSON.stringify({ type: 'instructOk', id }));
          break;
        }

        default:
          ws.send(JSON.stringify({ type: 'err', message: `Unknown message type: ${type}` }));
      }
    });
  });

  const close = () => {
    wss.close();
  };

  return { wss, close };
}
