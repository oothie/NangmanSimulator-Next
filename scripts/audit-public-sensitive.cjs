#!/usr/bin/env node
/* Audit the full public Git tree AND built deployable assets.
 * Report only filenames/line numbers; never echo possible private values. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const scanRoots=[{scope:'repository',dir:root},{scope:'deployment',dir:path.join(root,'dist-public')}];
const hidden=new Set(['.git','node_modules','dist-public','release-reports','.cache']);
const textExt=/\.(?:html?|js|cjs|mjs|ts|json|jsonl|txt|md|css|svg|xml|yml|yaml|py|sh|csv|b64)$/i;
const credentialMarkers=[
 ['private-key',/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g],
 ['github-token',/\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{28,}\b|\bgithub_pat_[A-Za-z0-9_]{40,}\b/g],
 ['provider-token',/\b(?:sk-(?:proj-)?[A-Za-z0-9_-]{28,}|xox[baprs]-[A-Za-z0-9-]{20,}|AIza[0-9A-Za-z_-]{30,})\b/g],
 ['bearer-secret',/\bBearer\s+(?!EXAMPLE|TOKEN|REDACTED|YOUR_)[A-Za-z0-9._~+/-]{26,}/gi],
 ['hardcoded-credential',/\b(?:apiKey|api_key|accessToken|access_token|authToken|auth_token|sessionToken|session_token|password|passwd|client_secret)\s*[:=]\s*['"](?!(?:placeholder|example|your|redacted|none)\b)[A-Za-z0-9_+=./:-]{22,}['"]/gi],
 ['inline-cookie',/["'](?:Cookie|Set-Cookie|Authorization)["']\s*:\s*["'](?:session|sid|token|Bearer|PHPSESSID)[^"']{15,}["']/gi]
];
const accountSeedMarkers=[
 ['saved-rng-fingerprint',/\b(?:guishishop|encounterSeed|equipmentSeed|tigerSeed|BornTalent\.S)\s*(?:[:=]|={2,3})\s*\d{6,}\b/g],
 ['observed-account-seed',/\b(?:luckySeed|washSeed|shopSeed|dropSeed|roleSeed)\s*(?:[:=]|={2,3})\s*\d{8,}\b/gi]
];
const nameBlock=/(?:^|[\/_.-])(?:latest[_-]?save|actual[_-]?save|real[_-]?save|personal[_-]?save|private[_-]?save|account[_-]?dump|account[_-]?export|session[_-]?export|secret[_-]?backup)(?:[\/_.-]|$)|(?:^|\/)\d+\s*(?:섭|서버).*\.(?:json|zip|har|csv)$/i;
const extBlock=/\.(?:har|pcap|pcapng|sqlite|sqlite3|db|pem|p12|pfx|key|bak|backup|apk|aab|zip|7z)$/i;
const findings=[],counts={repository:0,deployment:0},textBytes={repository:0,deployment:0},largeTextFiles={repository:0,deployment:0};
const label=(src,pos)=>src.slice(0,pos).split('\n').length;
function add(scope,file,why,line){findings.push({scope,path:file,reason:why,line:line||null})}
function scan(scope,base){
 if(!fs.existsSync(base)){add(scope,'.','missing scan root');return}
 function walk(dir){
  for(const ent of fs.readdirSync(dir,{withFileTypes:true})){
   if(ent.isDirectory()){
    if(scope==='repository'&&hidden.has(ent.name))continue;
    walk(path.join(dir,ent.name));continue;
   }
   if(!ent.isFile())continue;
   const full=path.join(dir,ent.name),rel=path.relative(base,full).replaceAll('\\','/');
   counts[scope]++;
   // A source module implementing browser-local storage is not a saved artifact.
   const safeModule=rel==='shared/private-save-cache.js'||rel==='shared/private-wash-search.js';
   if((nameBlock.test(rel)&&!safeModule)||/\.(?:env|env\.local|credentials\.json)$/i.test(ent.name))
    add(scope,rel,'private-or-export filename');
   if(extBlock.test(rel))add(scope,rel,'unsafe artifact extension');
   if(!textExt.test(rel))continue;
   const stat=fs.statSync(full);
   // All text assets, including large game data tables, must be scanned.
   textBytes[scope]+=stat.size;if(stat.size>5*1024*1024)largeTextFiles[scope]++;
   const src=fs.readFileSync(full,'utf8');
   // In a JSON/HTML/JS file, the following set of serialized root properties
   // is strong evidence of a pasted account snapshot, not an engine schema.
   const roots=['RandShop','Rnds','MainRole','CenterID','GoldSum']
    .filter(x=>new RegExp('["\\x27]'+x+'["\\x27]\\s*:').test(src));
   if(roots.includes('Rnds')&&roots.includes('MainRole')&&roots.length>=3)
    add(scope,rel,'serialized-account-save-root');
   if(/["']log["']\s*:\s*\{[\s\S]{0,250}["']entries["']\s*:\s*\[/i.test(src)&&
      /["'](?:request|cookies|headers)["']\s*:/.test(src))
    add(scope,rel,'embedded-HAR-capture');
   if(/\b(?:HAR_CAPTURE_B64|SAVE_JSON_B64|PERSONAL_SAVE_JSON|PRIVATE_SESSION_JSON)\s*=\s*['"][A-Za-z0-9+/=]{200,}['"]/i.test(src))
    add(scope,rel,'inline-private-base64');
   // The deployed calculators need RNG algorithms and key names, not
   // literal per-account stream values or dated save-derived validation text.
   // Repository tests may use explicit synthetic state; do not publish them.
   if(scope==='deployment'){
    const deployedMarkers=[
     ['literal-account-rng',/\bseed_[a-z0-9_]+["']?\s*[:=]\s*["']?\d{6,}\b/gi],
     ['dated-save-reference',/\b(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])(?:\(\d+\))?\.json\b/g],
     ['dated-observation',/(?:20\d\d[-./]\d{1,2}[-./]\d{1,2})[^\r\n]{0,50}(?:save|세이브|실측|verified hunt|account|hunt receipt)|(?:save|세이브|실측|verified hunt|account|hunt receipt)[^\r\n]{0,50}(?:20\d\d[-./]\d{1,2}[-./]\d{1,2})/gi],
     ['encoded-saved-state',/\b(?:cached|example|sample|demo|fixture|initial|default|embedded|backup|test)[_\w]*(?:save|session|account)[_\w]*\s*[:=]\s*['"][A-Za-z0-9+/=]{200,}['"]/gi],
     ['jwt-shaped-secret',/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b/g]
    ];
    for(const [type,re] of deployedMarkers){let m,n=0;while((m=re.exec(src))!==null&&n++<10)add(scope,rel,type,label(src,m.index));}
   }
   for(const [type,re] of credentialMarkers){
    re.lastIndex=0;let m,n=0;
    while((m=re.exec(src))!==null&&n++<10)add(scope,rel,type,label(src,m.index));
   }
   for(const [type,re] of accountSeedMarkers){
    re.lastIndex=0;let m,n=0;
    while((m=re.exec(src))!==null&&n++<10)add(scope,rel,type,label(src,m.index));
   }
  }
 }
 walk(base);
}
for(const x of scanRoots)scan(x.scope,x.dir);
const unique=[...new Map(findings.map(f=>[JSON.stringify(f),f])).values()];
const summary={files:counts,textBytes,largeTextFiles,findings:unique.length,issues:unique.slice(0,100)};
console.log('PUBLIC_PRIVACY_AUDIT '+JSON.stringify(summary));
if(unique.length){console.error('BLOCKED: potential private artifact(s) found. Review source paths only; never print secret values.');process.exitCode=1}
else console.log('PASS: repository and deployment checked for save dumps, captures, credentials and saved account RNG fingerprints');
