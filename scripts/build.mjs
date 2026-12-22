// Builds www/index.html from src/: the page shell, then every file in src/css and src/js in name order.
// The app has no imports between files: they share one page scope, so the file order is the load order.
// Usage: node scripts/build.mjs            (writes www/index.html)
//        node scripts/build.mjs --min      (also minifies CSS and JS; used for the APK)
//        node scripts/build.mjs --public   (the public Flowfit. Without it: Flowfit Dev, with developer tools and the People page)
//        node scripts/build.mjs --release  (stops if src/config.json has no server address)
//        node scripts/build.mjs --check    (fails if www/index.html is out of date)
import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(join(root,p),'utf8');
const part=dir=>readdirSync(join(root,dir)).filter(f=>/\.(css|js)$/.test(f)).sort().map(f=>read(join(dir,f))).join('');

import {fastCss} from './css-fast.mjs';
const min=process.argv.includes('--min');
let css=fastCss(part('src/css')),js=part('src/js');
if(min){
  const {transformSync}=await import('esbuild');
  css=transformSync(css,{loader:'css',minify:true}).code;
  // whitespace and syntax only: names stay, because every file shares one page scope
  js=transformSync(js,{loader:'js',minifyWhitespace:true,minifySyntax:true}).code;
}
const pub=process.argv.includes('--public'),api=String(process.env.FLOWFIT_API??JSON.parse(read('src/config.json')).api??'').trim().replace(/\/+$/,'');
if(api&&!/^https:\/\/[\w.-]+$/.test(api)&&!/^http:\/\/127\.0\.0\.1:\d+$/.test(api)){console.error('The address in src/config.json should look like https://flowfit.name.workers.dev');process.exit(1)}
if(process.argv.includes('--release')&&!api){console.error('src/config.json has no server address yet');process.exit(1)}
js=`const DEV=${!pub},API_URL=${JSON.stringify(api)};\n`+js;
const out=read('src/index.html')
  .replace('<!-- @css -->\n',()=>css)
  .replace('<!-- @js -->\n',()=>js);

const target=join(root,'www/index.html');
if(process.argv.includes('--check')){
  const cur=existsSync(target)?readFileSync(target,'utf8'):'';
  if(cur!==out){console.error('www/index.html is out of date: run  npm run build');process.exit(1)}
  console.log('www/index.html is up to date');
}else{
  writeFileSync(target,out);
  console.log(`www/index.html built (${(out.length/1024).toFixed(0)} KB)`);
}
