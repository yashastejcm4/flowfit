// Draws assets/splash-icon.png, the first frame of the opening animation, for Android's launch screen, from the app's own drawing.
// Run by hand after the logo changes: node scripts/splash-icon.mjs
// Android shows this picture 288 dp wide, and the page shows its logo 132 px wide, so the logo is 132/288 of the picture.
import {readFileSync} from 'node:fs';import vm from 'node:vm';import sharp from 'sharp';
const SIZE=1152,L=Math.round(SIZE*132/288),at=new URL('../',import.meta.url);
const svg=vm.runInNewContext(readFileSync(new URL('src/js/01e-logo.js',at),'utf8')+`;launchMark(${L})`,{}).replaceAll('var(--accent)','#dcf25b').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');
const logo=await sharp(Buffer.from(svg)).png().toBuffer(),p=Math.round((SIZE-L)/2);
await sharp({create:{width:SIZE,height:SIZE,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite([{input:logo,left:p,top:p}]).png().toFile(new URL('assets/splash-icon.png',at).pathname);
console.log('assets/splash-icon.png',SIZE,'px, logo',L,'px');
