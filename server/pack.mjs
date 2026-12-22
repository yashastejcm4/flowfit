/* one file to paste into Cloudflare's editor: node pack.mjs > ../flowfit-server.js */
import { build } from 'esbuild'; const r = await build({ entryPoints: [new URL('src/worker.js', import.meta.url).pathname], bundle: true, format: 'esm', write: false, loader: { '.html': 'text' }, charset: 'utf8', legalComments: 'none' }); process.stdout.write(r.outputFiles[0].text);
