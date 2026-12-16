import { readFile, mkdir, writeFile } from 'node:fs/promises';
const config = JSON.parse(await readFile(new URL('./config.json', import.meta.url)));
const token = process.env.GITHUB_TOKEN;
if (!token) { console.log('No GITHUB_TOKEN: keeping cached data. Render will label missing data.'); process.exit(0); }
const query = `query($login:String!,$cursor:String) { user(login:$login) { name followers { totalCount } contributionsCollection { totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } } } repositories(first:100,after:$cursor,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false) { totalCount pageInfo { hasNextPage endCursor } nodes { name stargazerCount languages(first:10,orderBy:{field:SIZE,direction:DESC}) { edges { size node { name color } } } } } } }`;
let user, cursor = null, repos = [];
do {
  const res = await fetch('https://api.github.com/graphql', { method:'POST', headers:{ Authorization:`Bearer ${token}`, 'Content-Type':'application/json' }, body:JSON.stringify({query,variables:{login:config.username,cursor}}) });
  if (!res.ok) throw new Error(`GitHub returned ${res.status}`);
  const body = await res.json();
  if (body.errors || !body.data?.user) throw new Error(JSON.stringify(body.errors || 'User unavailable'));
  user = body.data.user;
  repos.push(...user.repositories.nodes);
  cursor = user.repositories.pageInfo.hasNextPage ? user.repositories.pageInfo.endCursor : null;
} while (cursor);
const languages = {};
for (const repo of repos) for (const {size,node} of repo.languages.edges) {
  languages[node.name] ??= {name:node.name,color:node.color,bytes:0};
  languages[node.name].bytes += size;
}
const collection = user.contributionsCollection;
const data = { updated:new Date().toISOString().slice(0,10), commits:collection.totalCommitContributions, prs:collection.totalPullRequestContributions, issues:collection.totalIssueContributions, stars:repos.reduce((n,r)=>n+r.stargazerCount,0), repos:repos.length, followers:user.followers.totalCount, calendar:collection.contributionCalendar, languages:Object.values(languages).sort((a,b)=>b.bytes-a.bytes) };
await mkdir(new URL('./data/', import.meta.url),{recursive:true});
await writeFile(new URL('./data/github.json', import.meta.url),JSON.stringify(data,null,2)+'\n');
console.log(`Fetched ${repos.length} public, non-fork repositories; calendar updated ${data.updated}.`);
