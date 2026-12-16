import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import subsetFont from 'subset-font';
import * as icons from 'simple-icons';
const root = new URL('../', import.meta.url);
const config = JSON.parse(await readFile(new URL('profile/config.json', root)));
let data;
try { data = JSON.parse(await readFile(new URL('profile/data/github.json',root))); }
catch(error) { if(error.code !== 'ENOENT') throw error; }
const fonts = await Promise.all(['latin','cyrillic'].map(part=>readFile(new URL(`node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-${part}-400-normal.woff`, root))));
const avatar = await sharp(new URL('profile/avatar.jpg',root).pathname).resize(40,40,{fit:'cover',position:'attention'}).removeAlpha().raw().toBuffer();
const palettes = {
  dark:{bg:'#140A0B',border:'#2E1A1C',fg:'#FBF3EC',muted:'#A98F8B',grid:['#24100F','#5A0D12','#9A1218','#E1141A','#FF5A5E'],accent:'#FF5A5E'},
  light:{bg:'#FBF3EC',border:'#EAD3CC',fg:'#1E0B0C',muted:'#7A5E5A',grid:['#F1E2DD','#F7C6BF','#F08A80','#E1141A','#9A0B10'],accent:'#E1141A'}
};
const esc = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
let p, strings=[];
const text=(x,y,s,size=20,color=p.fg,extra='')=>{ strings.push(String(s)); return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${extra}>${esc(s)}</text>`; };
const rect=(x,y,w,h,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(3,w/5)}" fill="${fill}" ${extra}/>`;
const anim=(i=0)=>`class="build" style="animation-delay:${-(12-(i%80)*.018).toFixed(3)}s"`;
const dot=(x,y,level,i,size=12)=>rect(x,y,size,size,p.grid[level],level?anim(i):'');
const label=(n,title,sub)=>text(34,42,n,14,p.accent)+text(80,42,title,18)+ (sub?text(1246,42,sub,13,p.muted,'text-anchor="end"'):'');
const toolKeys={'JavaScript':'siJavascript','TypeScript':'siTypescript','C++':'siCplusplus','Next.js':'siNextdotjs','NestJS':'siNestjs','FastAPI':'siFastapi','PostgreSQL':'siPostgresql','Vue.js':'siVuedotjs','Bash':'siGnubash','GitHub':'siGithub','YouTube':'siYoutube'};
function icon(name,x,y,size=30) { const i=icons[toolKeys[name]||'si'+name]; return i?`<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24"><path fill="${p.accent}" d="${i.path}"/></svg>`:rect(x,y,size,size,p.accent); }
const digits={O:['01110','10001','10001','10001','10001','10001','01110'],Y:['10001','10001','01010','00100','00100','00100','00100'],B:['11110','10001','10001','11110','10001','10001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],K:['10001','10010','10100','11000','10100','10010','10001']};
function header(){
 let b=label('01','HELLO, WORLD','@'+config.username);
 for(let y=0;y<40;y++)for(let x=0;x<40;x++){
  const k=(y*40+x)*3, brightness=(avatar[k]*.2126+avatar[k+1]*.7152+avatar[k+2]*.0722)/255;
  const level=brightness>.94?0:Math.max(1,Math.min(4,Math.round((1-brightness)*4)));
  b+=dot(40+x*7.4,78+y*7.4,level,x+y,6.1);
 }
 const name=config.name.toUpperCase();
 for(let n=0;n<name.length;n++)for(let y=0;y<7;y++)for(let x=0;x<5;x++){
  const lit=digits[name[n]]?.[y][x]==='1';
  b+=dot(405+(n*6+x)*24,112+y*24,lit?3+(x+y)%2:0,n*8+x+y,18);
 }
 b+=text(405,318,config.role,22)+text(405,352,config.location+' / building with AI',17,p.muted);
 return b;
}
function about(){
 let b=label('02','ABOUT / git log --graph');
 b+=`<path d="M52 91V249" stroke="${p.border}" stroke-width="3" class="build"/>`;
 config.about.forEach((s,i)=>{
  const y=98+i*51,hash=createHash('sha1').update(s).digest('hex').slice(0,7);
  b+=`<g ${anim(i*12)}>`+rect(45,y-12,14,14,p.accent)+text(82,y,hash,17,p.accent)+text(189,y,s,19)+(i===0?text(1190,y,'HEAD',13,p.muted,'text-anchor="end"'):'')+'</g>';
 });return b;
}
function stack(){
 let b=label('03','STACK / tools of the trade');
 config.stack.forEach((tool,i)=>{
  const x=34+(i%8)*153,y=72+Math.floor(i/8)*126;
  b+=`<g ${anim(i*4)}>`+rect(x,y,140,110,p.grid[0])+icon(tool,x+55,y+17)+text(x+70,y+85,tool,15,p.fg,'text-anchor="middle"')+'</g>';
 });return b;
}
function stats(){
 let b=text(30,40,'04 / GITHUB STATS',17)+text(30,68,'Commits / PRs / issues: last 12 months',12,p.muted);
 if(!data)return b+text(30,125,'Data unavailable',20,p.muted);
 const entries=[['COMMITS',data.commits],['PRs',data.prs],['ISSUES',data.issues],['STARS',data.stars],['REPOS',data.repos]];
 entries.forEach(([name,n],i)=>{
  const x=35+i*118, count=n?Math.max(1,Math.round(Math.log10(n+1)*3)):0;
  for(let k=0;k<Math.min(10,count);k++)for(let col=0;col<4;col++)b+=dot(x+col*16,273-k*16,1+Math.min(3,Math.floor(k/2)),i*8+k+col,12);
  b+=text(x+30,273-Math.min(10,count)*16,(i<3&&data.calendar.totalContributions===0?'—':n.toLocaleString('en-US')),21,p.fg,'text-anchor="middle"')+text(x+30,314,name,12,p.muted,'text-anchor="middle"');
 });
 return b+text(30,347,(data.calendar.totalContributions===0?'Activity unavailable · public repos only':`Public, owned, non-fork repos · ${data.updated}`),11,p.muted);
}
function languageShares(languages){
 const groups=languages.slice(0,5).map(x=>({...x}));
 if(languages.length>5)groups.push({name:'Other',color:'#A98F8B',bytes:languages.slice(5).reduce((n,x)=>n+x.bytes,0)});
 const total=groups.reduce((n,x)=>n+x.bytes,0);
 const shares=groups.map(g=>({...g,exact:total?g.bytes/total*100:0,count:total?Math.floor(g.bytes/total*100):0}));
 let remaining=100-shares.reduce((n,x)=>n+x.count,0);
 for(const g of [...shares].sort((a,b)=>(b.exact-b.count)-(a.exact-a.count)))if(remaining-->0)g.count++;
 return shares;
}
function languages(){
 let b=text(30,40,'05 / LANGUAGE MIX',17)+text(30,68,'100 squares = 100% of public code',12,p.muted);
 if(!data?.languages.length)return b+text(30,125,'Data unavailable',20,p.muted);
 const shares=languageShares(data.languages),cells=shares.flatMap(s=>Array(s.count).fill(s));
 cells.forEach((s,i)=>{b+=rect(30+(i%10)*24,93+Math.floor(i/10)*24,18,18,s.color||p.accent,anim(i*.7));});
 shares.forEach((s,i)=>{b+=rect(310,100+i*37,12,12,s.color||p.accent)+text(337,112+i*37,s.name,15)+text(593,112+i*37,s.count+'%',15,p.muted,'text-anchor="end"');});
 return b+text(310,347,'By bytes · owned, non-fork repos',11,p.muted);
}
function streak(){
 let b=label('06','CONTRIBUTIONS / last 12 months',data?.updated);
 if(!data)return b+text(34,100,'Data unavailable',20,p.muted);
 const weeks=data.calendar.weeks,days=weeks.flatMap(w=>w.contributionDays);
 let longest=0,current=0,end=-1,run=0;
 days.forEach((d,i)=>{run=d.contributionCount?run+1:0;if(run>longest){longest=run;end=i;}});
 let i=days.length-1;
 if(days[i]?.contributionCount===0)i--;
 for(;i>=0&&days[i].contributionCount>0;i--)current++;
 const best=new Set(days.slice(end-longest+1,end+1).map(d=>d.date));
 const levels={NONE:0,FIRST_QUARTILE:1,SECOND_QUARTILE:2,THIRD_QUARTILE:3,FOURTH_QUARTILE:4};
 let lastMonth='';
 weeks.forEach((week,col)=>week.contributionDays.forEach((d,row)=>{
  const date=new Date(d.date+'T00:00:00Z'),x=57+col*16,y=98+date.getUTCDay()*19;
  if(row===0){const month=date.toLocaleString('en',{month:'short',timeZone:'UTC'});if(month!==lastMonth){b+=text(x,83,month,11,p.muted);lastMonth=month;}}
  b+=`<g><title>${d.date}: ${d.contributionCount} contributions</title>`+rect(x,y,12,14,p.grid[levels[d.contributionLevel]],anim(col+row)+(best.has(d.date)?` stroke="${p.accent}" stroke-width="1"`:''))+'</g>';
 }));
 ['M','W','F'].forEach((d,i)=>{b+=text(30,128+i*38,d,10,p.muted);});
 if(data.calendar.totalContributions===0){b+=text(970,125,'NO PUBLIC',20,p.accent)+text(970,155,'ACTIVITY DATA',20,p.accent)+text(970,194,'Privacy respected.',13,p.muted)+text(57,266,'GitHub has not returned public contribution data for this period.',13,p.muted);}
 else b+=text(970,111,data.calendar.totalContributions.toLocaleString('en-US'),34,p.accent)+text(970,137,'contributions',13,p.muted)+text(970,175,current+' days',24)+text(970,198,'current streak',13,p.muted)+text(970,236,longest+' days',24)+text(970,259,'longest streak',13,p.muted);
 if(longest)b+=text(57,266,`Longest: ${days[end-longest+1].date} — ${days[end].date}`,12,p.muted);
 return b;
}
function project(pr,i){
 let b=text(30,37,'0'+(i+1)+' / PROJECT',12,p.accent)+text(30,82,pr.name,25)+text(30,121,pr.description,16,p.muted);
 b+=rect(30,157,12,12,p.accent)+text(51,169,pr.language,14);
 pr.tags.forEach((tag,k)=>{b+=rect(210+k*135,148,123,32,p.grid[0])+text(271+k*135,169,tag,12,p.muted,'text-anchor="middle"');});
 return `<g ${anim(i*10)}>${b}</g>`;
}
async function save(name,width,height,build){
 strings=[];
 const body=build();
 const fontText=[...new Set(strings.join(''))].join('');
 const embedded=await Promise.all(fonts.map(f=>subsetFont(f,fontText,{targetFormat:'woff2'})));
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title"><title id="title">${esc(name+' / '+config.name)}</title><style>${embedded.map(f=>`@font-face{font-family:JB;src:url(data:font/woff2;base64,${f.toString('base64')}) format('woff2')}`).join('')}text{font-family:JB,monospace;font-weight:400}.build{transform-box:fill-box;transform-origin:center;animation:build 12s ease-in-out infinite}@keyframes build{0%,4%{opacity:.08;transform:scale(.6)}18%,88%{opacity:1;transform:scale(1)}98%,100%{opacity:.08;transform:scale(.6)}}@media(prefers-reduced-motion:reduce){.build{animation:none;opacity:1;transform:none}}</style><rect x="1" y="1" width="${width-2}" height="${height-2}" rx="16" fill="${p.bg}" stroke="${p.border}"/>${body}</svg>`;
 await writeFile(new URL(`profile/cards/${name}-${mode}.svg`,root),svg);
}
let mode;
await mkdir(new URL('profile/cards/',root),{recursive:true});
for(mode of ['dark','light']){
 p=palettes[mode];
 await save('header',1280,410,header);
 await save('about',1280,300,about);
 await save('stack',1280,337,stack);
 await save('stats',630,370,stats);
 await save('languages',630,370,languages);
 await save('streak',1280,292,streak);
 await save('projects',1280,73,()=>label('07','PROJECTS / selected repositories'));
 for(const [i,pr] of config.projects.entries())await save('project-'+i,630,209,()=>project(pr,i));
 for(const [i,link] of config.links.entries())await save('link-'+i,300,75,()=>icon(link.icon,26,23,26)+text(72,49,link.label,19));
 await save('footer',1280,135,()=>text(34,42,'$ git push origin main',18)+Array.from({length:42},(_,i)=>dot(34+i*18,64,1+i%4,i*1.6,12)).join('')+text(34,112,'Everything up-to-date. See you in the next commit.',16,p.muted));
}
const picture=(name,alt,width='100%')=>`<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/${name}-dark.svg">\n  <source media="(prefers-color-scheme: light)" srcset="./profile/cards/${name}-light.svg">\n  <img src="./profile/cards/${name}-dark.svg" alt="${esc(alt)}" width="${width}">\n</picture>`;
const readme=[
 '<!-- Generated by profile/render.mjs. Edit profile/config.json to update your profile. -->',
 picture('header',`${config.name} · ${config.role} · ${config.location}`),
 picture('about',config.about.join(' · ')),picture('stack',config.stack.join(', ')),
 picture('stats','GitHub statistics: commits, pull requests, issues, stars and public repositories','49%')+'\n'+picture('languages','Language distribution across public repositories','49%'),
 picture('streak','Contribution calendar, current and longest streak'),picture('projects','Selected projects'),
 ...[0,2].map(n=>config.projects.slice(n,n+2).map((pr,j)=>`<a href="https://github.com/${config.username}/${encodeURIComponent(pr.name)}">\n${picture('project-'+(n+j),pr.name+' — '+pr.description,'49%')}\n</a>`).join('\n')),
 config.links.map((link,i)=>`<a href="${esc(link.url)}">\n${picture('link-'+i,link.label,'24%')}\n</a>`).join('\n'),
 picture('footer','git push origin main · Everything up-to-date'),
 '<sub>Built from contribution squares. Public GitHub data updates daily. Motion follows your system preferences.</sub>'
].join('\n\n')+'\n';
await writeFile(new URL('README.md',root),readme);
await writeFile(new URL('profile/preview.html',root),`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>OYBEK / Profile preview</title><style>*{box-sizing:border-box}body{margin:0;font:14px monospace;background:#0d1117;color:#e6edf3}main{max-width:970px;margin:auto;padding:30px 24px}h1{font-size:20px}section{display:flex;flex-wrap:wrap;gap:12px;padding:24px;border:1px solid #30363d;border-radius:12px;margin:20px 0}.light{background:#fff;color:#1f2328}img{width:100%;height:auto}.half{width:calc(50% - 6px)}.link{width:calc(25% - 9px)}@media(max-width:600px){main{padding:10px}section{padding:12px;gap:6px}.half{width:calc(50% - 3px)}.link{width:calc(25% - 5px)}}</style><main><h1>OYBEK / GitHub README preview</h1>${['dark','light'].map(theme=>`<h2>${theme}</h2><section class="${theme}">${['header','about','stack','stats','languages','streak','projects',...config.projects.map((_,i)=>'project-'+i),...config.links.map((_,i)=>'link-'+i),'footer'].map(name=>`<img alt="${name}" class="${/^(stats|languages|project-)/.test(name)?'half':name.startsWith('link-')?'link':''}" src="cards/${name}-${theme}.svg">`).join('')}</section>`).join('')}</main>`);
console.log(`Rendered 32 SVG cards and README (${data?'live GitHub data':'data unavailable'}).`);
