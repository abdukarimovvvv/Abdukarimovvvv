import { readFile, readdir, access } from 'node:fs/promises';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const root=new URL('../',import.meta.url),dir=new URL('profile/cards/',root);
const files=(await readdir(dir)).filter(f=>f.endsWith('.svg'));
assert.equal(files.length,32,'Expected complete light and dark card sets');
for(const file of files){
 const svg=await readFile(new URL(file,dir),'utf8');
 assert(!/<script\b|<foreignObject\b|https?:\/\//i.test(svg.replace('http://www.w3.org/2000/svg','')),'SVG must be self-contained');
 assert(svg.includes('prefers-reduced-motion'),'Missing reduced-motion support');
 assert(svg.includes('data:font/woff2;base64,'),'Font must be embedded');
 await sharp(Buffer.from(svg)).resize({width:320}).png().toBuffer();
}
const readme=await readFile(new URL('README.md',root),'utf8');
for(const [,path] of readme.matchAll(/(?:src|srcset)="\.\/([^"\s]+)"/g))await access(new URL(path,root));
assert.equal((readme.match(/<picture>/g)||[]).length,16);
console.log(`Verified ${files.length} self-contained SVGs: raster decode, embedded fonts, reduced motion and README image paths.`);
