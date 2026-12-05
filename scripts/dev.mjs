import { createServer } from 'node:http';
import { Readable } from 'node:stream';

try {
  process.loadEnvFile('.env');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
await import('./build.mjs');
const { serve } = await import('../dist/server/index.js');
const host = '127.0.0.1';
const port = Number(process.env.HIBI_PORT || 4173);
const authority = host + ':' + port;
const origin = 'http://' + authority;

createServer(async (incoming, outgoing) => {
  try {
    if (incoming.headers.host !== authority) {
      outgoing.writeHead(403).end();
      return;
    }
    const options = { method: incoming.method, headers: incoming.headers };
    if (incoming.method !== 'GET' && incoming.method !== 'HEAD') {
      options.body = Readable.toWeb(incoming);
      options.duplex = 'half';
    }
    const request = new Request(new URL(incoming.url, origin), options);
    if (new URL(request.url).origin !== origin) {
      outgoing.writeHead(403).end();
      return;
    }
    const response = await serve(request, process.env);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(outgoing);
    else outgoing.end();
  } catch {
    outgoing.writeHead(500).end('Internal server error');
  }
}).listen(port, host, () => console.log('Hibi Japanese local preview: ' + origin));
