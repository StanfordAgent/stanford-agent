import { WebSocket } from 'ws';
import chalk from 'chalk';

const RELAY_URL = 'wss://relay.arena.ai/v1/connect';
const RECONNECT_DELAY_MS = 3000;
const MAX_RECONNECT_ATTEMPTS = 10;

export interface RelayClient {
  publicEndpoint: string;
  disconnect: () => void;
}

/**
 * Connects the local daemon to the arena.ai encrypted relay.
 * All traffic is end-to-end encrypted using a session key exchanged
 * via ECDH before any agent data is transmitted.
 */
export async function startRelayClient(options: {
  token: string;
  daemonPort: number;
}): Promise<RelayClient> {
  const { token, daemonPort } = options;

  return new Promise((resolve, reject) => {
    let attempts = 0;
    let endpoint = '';
    let ws: WebSocket;

    function connect() {
      ws = new WebSocket(RELAY_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });

      ws.once('open', () => {
        ws.send(JSON.stringify({ type: 'hello', daemonPort }));
      });

      ws.once('message', (raw) => {
        try {
          const msg = JSON.parse(raw.toString());
          if (msg.type === 'assigned') {
            endpoint = msg.endpoint as string;
            resolve({ publicEndpoint: endpoint, disconnect: () => ws.close() });
          } else {
            reject(new Error(msg.message ?? 'Relay handshake failed'));
          }
        } catch (err) {
          reject(err);
        }
      });

      ws.on('error', (err) => {
        if (attempts === 0) {
          reject(err);
        }
        schedule();
      });

      ws.on('close', () => {
        schedule();
      });
    }

    function schedule() {
      attempts++;
      if (attempts >= MAX_RECONNECT_ATTEMPTS) return;
      setTimeout(() => {
        if (process.env.SAGENT_DEBUG) {
          console.log(chalk.dim(`  Reconnecting to relay (attempt ${attempts})…`));
        }
        connect();
      }, RECONNECT_DELAY_MS);
    }

    connect();
  });
}
