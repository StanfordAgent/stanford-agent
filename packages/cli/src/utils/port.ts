import * as net from 'node:net';

const RANGE_START = 3100;
const RANGE_END   = 3999;

/** Find a free TCP port in the dev range. */
export function reservePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    let port = RANGE_START;

    function tryPort(p: number) {
      if (p > RANGE_END) {
        reject(new Error('No free port found in range 3100-3999'));
        return;
      }
      server.listen(p, '127.0.0.1', () => {
        const addr = server.address() as net.AddressInfo;
        server.close(() => resolve(addr.port));
      });
      server.on('error', () => {
        server.removeAllListeners();
        tryPort(p + 1);
      });
    }

    tryPort(port);
  });
}
