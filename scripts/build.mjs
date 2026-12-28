// Builds www/index.html, www/app.css and www/app.js from src/: the page shell, then every file in src/css and src/js in name order.
// The app has no imports between files: they share one page scope, so the file order is the load order.
// Usage: node scripts/build.mjs            (writes the three files)
//        node scripts/build.mjs --min      (also minifies CSS and JS; used for the APK)
//        node scripts/build.mjs --public   (the public Flowfit. Without it: Flowfit Dev, with developer tools and the People page)
//        node scripts/build.mjs --release  (stops if src/config.json has no server address)
//        node scripts/build.mjs --check    (fails if they are out of date)
import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(join(root,p),'utf8');
const part=dir=>readdirSync(join(root,dir)).filter(f=>/\.(css|js)$/.test(f)).sort().map(f=>read(join(dir,f))).join('');

import {fastCss} from './css-fast.mjs';
const min=process.argv.includes('--min');
let css=fastCss(part('src/css')),js=part('src/js');
if(min){
  const {transformSync}=await import('esbuild');
  css=transformSync(css,{loader:'css',minify:true}).code;
  // names used across files stay (they share one page scope); only names inside functions get short
  js=transformSync(js,{loader:'js',minifyWhitespace:true,minifySyntax:true,minifyIdentifiers:true}).code;
}
const pub=process.argv.includes('--public'),api=String(process.env.FLOWFIT_API??JSON.parse(read('src/config.json')).api??'').trim().replace(/\/+$/,'');
if(api&&!/^https:\/\/[\w.-]+$/.test(api)&&!/^http:\/\/127\.0\.0\.1:\d+$/.test(api)){console.error('The address in src/config.json should look like https://flowfit.name.workers.dev');process.exit(1)}
if(process.argv.includes('--release')&&!api){console.error('src/config.json has no server address yet');process.exit(1)}
/* the medal films in this build, and the second each one stops at in the app (after that comes the ending for sharing) */
const vd=join(root,'www/img/medals/v'),ends=existsSync(join(vd,'stops.json'))?JSON.parse(readFileSync(join(vd,'stops.json'),'utf8')):{},films={};
if(existsSync(vd))for(const f of readdirSync(vd).sort())if(f.endsWith('.mp4'))films[f.slice(0,-4)]=ends[f.slice(0,-4)]||99;
js=`const MEDAL_FILMS=${JSON.stringify(films)};\nconst DEV=${!pub},API_URL=${JSON.stringify(api)};\n`+js;
/* the first frame of the opening animation is written into the page, so it shows before any code runs */
const mark=vm.runInNewContext(read('src/js/01e-logo.js')+';launchMark()',{}).replace(/\s*\n\s*/g,'').replaceAll('lf1','lf0');
const files={'www/app.css':css,'www/app.js':js,'www/index.html':read('src/index.html').replace('<!-- @mark -->',()=>mark)};

const check=process.argv.includes('--check');
for(const [name,out] of Object.entries(files)){
  const target=join(root,name);
  if(!check){writeFileSync(target,out);console.log(`${name} built (${(out.length/1024).toFixed(0)} KB)`);continue}
  if((existsSync(target)?readFileSync(target,'utf8'):'')!==out){console.error(`${name} is out of date: run  npm run build`);process.exit(1)}
}
if(check)console.log('www is up to date');
