/* Expanded-only cost refinement and independent event-window search.
 * All input is the current native state/current-run candidates. No saved seeds,
 * sample paths or character-specific targets. Heuristic search, not a proof.
 */
(function(root){'use strict';
const PITY=[0,700,800,850,900],COST=[1,1,2,3,5],POP=[0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4];
const copy=x=>JSON.parse(JSON.stringify(x));
const pop=x=>POP[x]||0;
const random=x=>((((Math.imul(x|0,0xdeece66d)+Math.floor(0x330e*0x5deece66d/65536))>>>0)>>>1)%2047483645)+1;
function all(a,b){for(let i=0;i<b.length;i++)if(!a.includes(b[i]))return false;return true;}
function hold(a,m){
 const out=[];for(let i=0;i<a.length;i++)if(m>>i&1)out.push(a[i]);return out;
}
const keyIds=ids=>{let a=0;for(const id of ids)a=a*512+id;return a;};
const stateKey=(s,quant=1)=>s.z+'|'+keyIds(s.ids)+'|'+s.luck+'|'+Math.floor(s.lucky/quant);
const finite=x=>Number.isSafeInteger(x)&&x>=0;
function accelerator(model,base,pools,limit=24000){
 const stream=model.naturalStream(limit),start=model.normalize(base),{grades,families}=model,raw=stream.ids,seeds=stream.seeds;
 const ord=new Int32Array(limit+1),at=new Int32Array(limit+1),allow=Array.from({length:5},(_,z)=>{const b=new Uint8Array(512);for(const id of pools[z]||[])b[id]=1;return b;});
 for(let r=1;r<=limit;r++){ord[r]=ord[r-1]+allow[4][raw[r]];if(allow[4][raw[r]])at[ord[r]]=r;}
 const role=Number(base.role_id)+Number(base.salt),purples=stream.purple;
 const lookup=new Map();
 function next(luck,z){
  let t;for(let i=0;i<1000;i++){luck=random(luck+purples.length+role);t=purples[luck%purples.length];if(allow[z][t])return [t,luck];}
  return null;
 }
 function pos(s){return ord[s.r];}
 function natural(s,mask,z){const ids=hold(s.ids,mask),n=ids.length,need=z-n;if(z<s.z||z>4||need<=0)return null;
  let r=s.r,luck=s.luck,lucky=s.lucky,pity=lucky>=PITY[z],gold=false;
  for(let d=0;ids.length<z&&d<1000;d++){
   let t;if(pity){const q=next(luck<0?seeds[r]:luck,z);if(!q)return null;t=q[0];luck=q[1];}
   else{if(++r>limit)return null;t=raw[r];}
   if(!allow[z][t]||ids.includes(t)||gold&&grades[t]===4)continue;
   ids.push(t);if(grades[t]===4){gold=true;pity=false;}
  }
  if(ids.length!==z)return null;
  return {r,z,luck,lucky:gold?0:lucky+need,ids,mask:(1<<n)-1,c:s.c+COST[z]+(n?2*n-1:0),w:s.w+1,ex:s.ex};
 }
 function exchange(s,i){
  const t=s.ids[i];if(!s.ids.some((u,j)=>j!==i&&families[u]===families[t]&&(j<i||grades[u]===4))||grades[t]!==4)return null;
  const ids=s.ids.filter((_,j)=>i!==j);let luck=s.luck<0?seeds[s.r]:s.luck,mask=0;
  for(let j=0,k=0;j<s.ids.length;j++)if(j!==i){if(s.mask>>j&1)mask|=1<<k;k++;}
  for(let j=0;j<1000;j++){const q=next(luck,s.z);if(!q)return null;luck=q[1];if(ids.includes(q[0]))continue;ids.push(q[0]);return {...s,ids,luck,mask,lucky:0,ex:s.ex+1};}
  return null;
 }
 function preview(s,n=8){let luck=s.luck<0?seeds[s.r]:s.luck;const k=luck+':'+s.z+':'+n;if(lookup.has(k))return lookup.get(k);const out=[];
  for(let i=0;i<n;i++){const q=next(luck,4);if(!q)break;out.push(q[0]);luck=q[1];}if(lookup.size>150000)lookup.clear();lookup.set(k,out);return out;
 }
 return {start:{...start,r:0,luck:start.luck??-1,parent:null},grades,families,allow,ord,at,raw,seeds,limit,pos,wash:natural,exchange,preview,next,
  same:(a,b)=>a.z===b.z&&a.r===b.rc-start.rc&&seeds[a.r]===b.seed&&(a.luck<0?null:a.luck)===b.luck&&a.lucky===b.lucky&&a.c===b.c&&a.w===b.w&&a.ex===b.ex&&a.mask===b.mask&&a.ids.join()===b.ids.join()};
}
function routeOps(route,a,talents){
 // Expand only routes created in this invocation. Remap named and numeric ids.
 const resolve=(action,fields)=>{for(const k of fields){const t=action[k];if(t==null)continue;if(talents[Number(t)])return Number(t);const p=Object.keys(talents).filter(i=>talents[i]?.name===t);if(p.length===1)return Number(p[0]);}return null;};
 let s=a.start,z=s.z,mask=s.mask;const rows=[];
 const put=(op,t)=>{if(!t)throw Error('invalid route');rows.push({s,op});s=t;z=s.z;mask=s.mask;};
 for(const x of route.actions||[]){
  while(s.w<x.wash_no)put({z,mask},a.wash(s,mask,z));
  if(s.w!==x.wash_no||s.c!==x.pills_after)return null;
  if(x.kind==='open_slot'){z=Number(String(x.note).match(/15[1-4]/)?.[0])-150;if(!finite(z)||z<s.z||z>4)return null;}
  else if(['lock','unlock','keep'].includes(x.kind)){const i=s.ids.indexOf(resolve(x,['talent_id','talent']));if(i<0)return null;mask=x.kind==='unlock'?mask&~(1<<i):mask|1<<i;}
  else if(x.kind==='exchange'){const id=resolve(x,['from_id','from']),i=x.from_index??s.ids.indexOf(id);if(s.ids[i]!==id)return null;const t=a.exchange({...s,z,mask},i);if(!t||t.ids.at(-1)!==resolve(x,['to_id','to','talent']))return null;put({ex:i},t);}
  else if(!['wash_to','wash_until','skip'].includes(x.kind))return null;
 }
 if(s.c!==route.pills||s.w!==route.washes||s.ex!==route.exchanges||s.ids.join()!==route.final_slots.map(t=>Number(t.id)).join())return null;
 rows.push({s,op:null});return rows;
}
function materialize(node,goals){
 const path=[];for(let s=node;s?.parent;s=s.parent)path.push(s);path.reverse();let prev=path[0]?.parent||node,actions=[];
 const rec=(s,kind,more={})=>{if(kind==='wash_to'&&actions.at(-1)?.kind==='wash_to')actions.pop();actions.push({kind,wash_no:s.w,pills_after:s.c,...more});};
 for(const child of path){const o=child.op;
  if(o.ex!=null){rec(child,'exchange',{from_id:prev.ids[o.ex],to_id:child.ids.at(-1),from_index:o.ex});}
  else{if(o.z>prev.z)rec(prev,'open_slot',{note:'자질 '+(150+o.z)});
   for(const want of [0,1])for(let i=0;i<prev.ids.length;i++)if(((prev.mask^o.mask)>>i&1)&&((o.mask>>i&1)===want))rec(prev,want?'lock':'unlock',{talent_id:prev.ids[i]});
   rec(child,'wash_to');
  }prev=child;
 }
 return {desiredIds:goals,pills:node.c,washes:node.w,exchanges:node.ex,actions,final_slots:node.ids.map((id,i)=>({id,locked:!!(node.mask>>i&1)})),native_verified:true};
}
// Ties in cost and wash count prefer fewer explicit player actions.
// Count adjacent washes as one command, exactly as materialize does.
function attach(s,parent,op){
 const changes=op.ex!=null?1:pop(parent.mask^op.mask)+(op.z>parent.z?1:0);
 const newBatch=op.ex==null&&(changes>0||!parent.op||parent.op.ex!=null);
 s.commands=(parent.commands||0)+changes+(newBatch?1:0);
 s.parent=parent;s.op=op;return s;
}
const byEffort=(x,y)=>x.c-y.c||x.w-y.w||(x.commands||0)-(y.commands||0);
function linkReference(rows,a){let s=a.start;for(let i=0;i<rows.length-1;i++){const o=rows[i].op,n=o.ex!=null?a.exchange(s,o.ex):a.wash(s,o.mask,o.z);if(!n)return null;rows[i].s=s;s=attach(n,s,o);}rows.at(-1).s=s;return rows;}
function searchAnchor({a,rows,L,R,deadline,cap,width,extra,goals,accept,stats}){
 const first=rows[L].s,last=rows[R].s,end=rows.at(-1).s,p0=a.pos(first),p1=a.pos(last),maxZ=last.z;
 if(p1<=p0||rows.slice(L,R).some(x=>x.op.ex!=null))return;
 // Every goal actually retained throughout the interval is mandatory.
 const mandatory=first.ids.filter(id=>goals.includes(id)&&rows.slice(L,R).every(row=>row.s.ids.includes(id)&&row.op.mask>>row.s.ids.indexOf(id)&1));
 const cut=cap-(end.c-last.c),m=mandatory.length;
 const rem=new Int32Array(p1+1);
 for(let p=p1-1;p>=p0;p--){let best=1e8;
  for(let z=Math.max(1,first.z,m+1);z<=maxZ;z++){let u=p,seen=[];
   while(u<p1&&seen.length<z-m){const id=a.raw[a.at[++u]];if(!a.allow[z][id]||mandatory.includes(id)||seen.includes(id))continue;seen.push(id);}
   if(u>p)best=Math.min(best,rem[u]+COST[z]+(m?2*m-1:0));}
  rem[p]=best;
 }
 const buckets=Array.from({length:p1-p0+1},()=>[]),splices=new Map();
 buckets[0].push(first);
 for(let k=L+1;k<=R;k++)if(a.pos(rows[k].s)>p1-80)splices.set(a.pos(rows[k].s),k);
 function suffix(x,k){if(x.r!==rows[k].s.r||x.luck!==rows[k].s.luck||x.c+end.c-rows[k].s.c>cap+40)return;
  let s=x;
  for(let i=k;i<rows.length-1;i++){
   const row=rows[i],o=row.op;let t,op;
   if(o.ex!=null){const idx=s.ids.indexOf(row.s.ids[o.ex]);if(idx<0)return;op={ex:idx};t=a.exchange(s,idx);}
   else{const h=hold(row.s.ids,o.mask);let mask=0,j=0;for(let l=0;l<s.ids.length&&j<h.length;l++)if(s.ids[l]===h[j]){mask|=1<<l;j++;}if(j!==h.length)return;
    op={mask,z:Math.max(s.z,o.z)};t=a.wash(s,mask,op.z);}
   if(!t||t.c>cap)return;s=attach(t,s,op);
  }
  if(all(s.ids,goals)&&s.c<=cap){stats.splices++;const ok=accept(s);if(ok)cap=s.c-1;}
 }
 for(let p=p0;p<=p1&&Date.now()<deadline;p++){
  const b=buckets[p-p0];if(!b.length)continue;b.sort((x,y)=>x.c-y.c);
  const seen=new Set(),projected=new Set();let n=0;
  for(const s of b){if(n>=width||Date.now()>=deadline)break;if(s.c+rem[p]>cut+64)continue;const k=stateKey(s);if(seen.has(k))continue;seen.add(k);n++;stats.anchorStates++;
   if(splices.has(p))suffix(s,splices.get(p));if(p===p1||s.c>=cut+32)continue;
   for(let mask=0;mask<1<<s.ids.length;mask++){const h=hold(s.ids,mask);if(h.length>m+extra||!all(h,mandatory))continue;
    for(let z=Math.max(1,s.z,h.length+1);z<=maxZ;z++){const sig=stateKey({...s,z,ids:h});if(projected.has(sig))continue;projected.add(sig);
     const t=a.wash(s,mask,z);stats.paid++;if(!t||t.r<=s.r)continue;const pp=a.pos(t);if(pp>p1||t.c+rem[pp]>cut+64)continue;buckets[pp-p0].push(attach(t,s,{mask,z}));
    }
   }
  }buckets[p-p0]=null;
 }
}
// Optimize the free opening schedule before the first retained talent.
// For a no-lock prefix there are few distinct transitions at a given draw
// position: try every legal increasing slot count, not a fixed opening.
// Only a strict saving after replay of the entire original suffix is accepted.
function searchOpeningConvergence({a,rows,deadline,cap,goals,accept,stats}){
 const first=rows[0].s,end=rows.at(-1).s;
 if(first.z>=4||rows[0].op?.mask!==0)return;
 let R=0;while(R<rows.length-1&&rows[R].op?.ex==null&&rows[R].op?.mask===0)R++;
 if(R<3)return;
 const p0=a.pos(first),p1=a.pos(rows[R].s),maxZ=rows[R].s.z;
 if(p1<=p0||maxZ<=first.z)return;
 const ref=new Map();for(let i=1;i<=R;i++)ref.set(a.pos(rows[i].s),i);
 const buckets=Array.from({length:p1-p0+1},()=>[]);buckets[0].push(first);
 function splice(x,k){
  const r=rows[k].s;
  if(x.r!==r.r||x.luck!==r.luck||x.c+end.c-r.c>cap||x.z>r.z)return;
  let s=x;
  for(let i=k;i<rows.length-1;i++){
   if(Date.now()>=deadline)return;
   const row=rows[i],o=row.op;let t,op;
   if(o.ex!=null){
    const idx=s.ids.indexOf(row.s.ids[o.ex]);if(idx<0)return;
    op={ex:idx};t=a.exchange(s,idx);
   }else{
    const h=hold(row.s.ids,o.mask);let mask=0,j=0;
    for(let l=0;l<s.ids.length&&j<h.length;l++)if(s.ids[l]===h[j]){mask|=1<<l;j++;}
    if(j!==h.length)return;
    op={mask,z:Math.max(s.z,o.z)};t=a.wash(s,mask,op.z);
   }
   if(!t||t.c>cap)return;
   s=attach(t,s,op);
  }
  if(all(s.ids,goals)&&s.c<=cap&&accept(s)){stats.openingSplices=(stats.openingSplices||0)+1;cap=s.c-1;}
 }
 for(let p=p0;p<=p1&&Date.now()<deadline;p++){
  const b=buckets[p-p0];if(!b.length)continue;b.sort((x,y)=>x.c-y.c||x.w-y.w);
  const seen=new Set(),projected=new Set();
  for(const s of b){
   if(Date.now()>=deadline)break;
   const sig=stateKey(s);if(seen.has(sig))continue;seen.add(sig);
   stats.openingStates=(stats.openingStates||0)+1;
   const k=ref.get(p);
   if(k!=null&&s.c+end.c-rows[k].s.c<=cap)splice(s,k);
   if(p===p1||s.c>=cap)continue;
   for(let z=Math.max(1,s.z);z<=maxZ;z++){
    // The next no-lock wash is independent of the prior slot contents.
    const key=z+'|'+s.r+'|'+s.luck+'|'+s.lucky;
    if(projected.has(key))continue;projected.add(key);
    const t=a.wash(s,0,z);stats.paid++;
    if(!t||a.pos(t)<=p||a.pos(t)>p1||t.c>cap)continue;
    buckets[a.pos(t)-p0].push(attach(t,s,{mask:0,z}));
   }
  }
  buckets[p-p0]=null;
 }
}

// Cost estimates are only ranking heuristics. Generate candidate windows from
// the current natural stream and normal pity thresholds, including the option
// to keep a naturally upcoming target so that the duplicate is skipped.
function plans(a,goals,cap){
 const gold=[],usable=[],low=goals.filter(id=>a.grades[id]!==4);
 const carriers=new Set();for(let id=1;id<512;id++)if(a.allow[4][id]&&a.grades[id]!==4)carriers.add(a.families[id]);
 const similar=new Set();for(let id=1;id<512;id++)if(a.allow[4][id]&&a.grades[id]===4)for(let j=id+1;j<512;j++)if(a.allow[4][j]&&a.grades[j]===4&&a.families[j]===a.families[id])similar.add(a.families[id]);
 const end=Math.min(a.ord[a.limit],Math.ceil(cap*1.2)+300,6500),lowEvents=[];
 for(let p=1;p<=end;p++){const id=a.raw[a.at[p]];if(a.grades[id]===4){const e={p,id,kind:'natural'};gold.push(e);if(goals.includes(id)||carriers.has(a.families[id])||similar.has(a.families[id]))usable.push(e);}
  if(low.includes(id))lowEvents.push({p,id,kind:'lower'});
 }
 const out=[],seen=new Set();
 function add(es,skip=null){es=es.slice().sort((x,y)=>x.p-y.p);if(es.length!==goals.length||es.some((e,i)=>i&&e.p===es[i-1].p))return;
  let est=es[0].p*.98;for(let i=1;i<es.length;i++)est+=(es[i].p-es[i-1].p)*[0,1.95,3.9,9.9][i];
  const sig=es.map(e=>e.kind+e.p).join('/')+(skip?.id||'');if(seen.has(sig)||est>cap+550)return;seen.add(sig);out.push({events:es,skip,est,end:es.at(-1).p+4});
 }
 // All contiguous candidates and one skipped natural event between milestones.
 if(!low.length){
  for(let i=0;i<usable.length-3;i++){add(usable.slice(i,i+4));for(let j=i+1;j<=i+3&&i+4<usable.length;j++)add(usable.slice(i,i+5).filter((_,k)=>k!==j-i));}
  for(let i=-1;i<gold.length-1;i++){
   const from=i<0?0:gold[i].p,after=gold[i+1].p,est=from+890-(i<0?a.start.lucky:0);
   if(after>est+20){const tail=usable.filter(e=>e.p>est);if(tail.length>=3)add([{p:est,kind:'pity'},...tail.slice(0,3)]);}
   if(i>=0&&i+2<gold.length&&goals.includes(gold[i+1].id)&&gold[i+1].p<est&&gold[i+2].p>est+30){
    const tail=usable.filter(e=>e.p>est);
    if(tail.length>=2)add([gold[i],{p:est,kind:'pity'},...tail.slice(0,2)],gold[i+1]);
   }
  }
 }else if(low.length===1){
  for(let i=0;i<usable.length-2;i++){const gs=usable.slice(i,i+3);let candidates=lowEvents.filter(e=>e.p<gs[2].p);if(candidates.length)add([...gs,candidates.at(-1)]);}
 }
 return out.sort((x,y)=>x.est-y.est).slice(0,10);
}
function searchPlan({a,goals,plan,deadline,cap,width,accept,stats,initial=a.start}){
 const gset=new Set(goals),end=plan.end,events=plan.events;
 const count=s=>s.ids.reduce((g,id)=>g+Number(gset.has(id)),0),purples=s=>s.ids.reduce((g,id)=>g+Number(a.grades[id]===4),0);
 const mustAt=p=>events.reduce((n,e)=>n+Number(p>=e.p+(e.kind==='pity'?90:45)),0);
 const p0=a.pos(initial);if(p0>end)return;
 const buckets=Array.from({length:end-p0+1},()=>[]),remaining=new Int32Array(end+1);
 // A loose optimistic budget for candidate ranking. Costs may vary because
 // duplicate draws and slot opening alter the number of natural positions.
 for(let p=end-1;p>=p0;p--){let m=events.filter(e=>e.p<=p-(e.kind==='pity'?55:20)).length;m=Math.min(3,m);let best=1e8;
  for(let z=Math.max(1,initial.z,m+1);z<=4;z++){let u=p,seen=[];while(u<end&&seen.length<z-m){const id=a.raw[a.at[++u]];if(!a.allow[z][id]||seen.includes(id)||m&&gset.has(id))continue;seen.push(id);}if(u>p)best=Math.min(best,COST[z]+(m?2*m-1:0)+remaining[u]);}remaining[p]=best;
 }
 const near=new Uint8Array(end+1);
 for(const e of events){const left=e.kind==='pity'?180:90,right=e.kind==='pity'?110:90;near.fill(1,Math.max(0,e.p-left),Math.min(end+1,e.p+right));}
 // All observed purple positions are potential collision opportunities.
 for(let p=p0;p<=end;p++)if(a.grades[a.raw[a.at[p]]]===4)near.fill(1,Math.max(0,p-32),Math.min(end+1,p+75));
 function rate(s,p){const n=count(s),need=mustAt(p),sk=plan.skip;let rank=s.c+Math.max(0,need-n)*150;
  if(near[p]){rank-=Math.min(n,need+1)*18;rank-=Math.min(1,purples(s)-n)*7;const seq=a.preview(s,7),seen=new Set(s.ids);for(let i=0;i<seq.length;i++)if(gset.has(seq[i])&&!seen.has(seq[i])){rank-=13-i;seen.add(seq[i]);}}
  if(sk&&p>events[0].p-70&&p<=sk.p+40){if(s.ids.includes(sk.id))rank-=90;else if(p>=sk.p-20)rank+=90;}
  return rank;
 }
 const offer=(t,s,op)=>{if(!t||t.c>cap||a.pos(t)>end||t.w>5000)return;const p=a.pos(t),need=mustAt(p);if(count(t)+Math.max(0,purples(t)-count(t))<need||t.c+remaining[p]>cap+160)return;t.rank=rate(t,p);buckets[p-p0].push(attach(t,s,op));};
 initial.rank=rate(initial,p0);buckets[0].push(initial);
 for(let p=p0;p<=end&&Date.now()<deadline;p++){
  const b=buckets[p-p0];if(!b.length)continue;b.sort((x,y)=>x.rank-y.rank||x.c-y.c);
  const seen=new Map(),locked=new Map(),groups=new Map();let n=0;
  function expand(s,depth=0){
   if(s.c>cap||depth>14||Date.now()>=deadline)return;if(count(s)===goals.length){if(accept(s))cap=s.c-1;return;}
   const quant=events.some(e=>e.kind==='pity'&&Math.abs(e.p-p)<220)?1:8,k=stateKey(s,quant);if((seen.get(k)??Infinity)<=s.c)return;seen.set(k,s.c);stats.freshStates++;
   if(near[p]||purples(s))for(let i=0;i<s.ids.length;i++){const t=a.exchange(s,i);if(t){stats.free++;expand(attach(t,s,{ex:i}),depth+1);}}
   if(p===end)return;
   const need=mustAt(p);
   for(let mask=0;mask<1<<s.ids.length;mask++){
    const h=hold(s.ids,mask),g=h.filter(id=>gset.has(id)).length,pg=h.filter(id=>a.grades[id]===4).length;
    if(h.length>3||Math.max(g,pg)<need)continue;
    if(plan.skip&&p>=plan.skip.p-35&&p<=plan.skip.p&&!h.includes(plan.skip.id))continue;
    // Long empty stretches need phase variation but rarely benefit from
    // costly retention of multiple unrelated low-grade talents.
    if(!near[p]&&h.length-g-(pg-g)>1)continue;
    for(let z=Math.max(1,s.z,h.length+1);z<=4;z++){
     const k=stateKey({...s,z,ids:h},quant);if((locked.get(k)??Infinity)<=s.c)continue;locked.set(k,s.c);
     const t=a.wash(s,mask,z);stats.paid++;if(t&&t.r===s.r)expand(attach(t,s,{mask,z}),depth+1);else offer(t,s,{mask,z});
    }
   }
  }
  for(const s of b){if(n>=width||Date.now()>=deadline)break;const key=s.luck+'|'+s.ids.filter(i=>gset.has(i)).sort().join(',')+'|'+s.z;
   const g=groups.get(key)||0;if(g>=Math.max(40,Math.floor(width/3)))continue;groups.set(key,g+1);
   const k=stateKey(s,events.some(e=>e.kind==='pity'&&Math.abs(e.p-p)<220)?1:8);if((seen.get(k)??Infinity)<=s.c)continue;n++;expand(s);
  }buckets[p-p0]=null;
 }
}
/* Derive a short relay program from the current luck stream and subsequent
 * natural purple encounters, then actually discover the paid lock/carrier
 * operations. The symbolic program is only a heuristic proposal. */
function pityPrograms(a,goals,plan,cap,wide=false,deadline=Infinity){
 if(plan.events[0].kind!=='pity'||plan.events.some((e,i)=>i&&e.kind!=='natural'))return [];
 const carriers=new Set();for(let id=1;id<512;id++)if(a.allow[4][id]&&a.grades[id]!==4)carriers.add(a.families[id]);
 const G=new Set(goals),events=plan.events,out=[];
 // Several suffix orders ask about the same natural position/family.
 // Retain the exact distance, including the forward penalty and tie rules.
 const distances=a.pityDistances||(a.pityDistances=new Map());
 function opportunity(p,f){
  const key=p+'|'+f;
  if(distances.has(key))return distances.get(key);
  let near=65;
  for(let d=0;d<=55;d++){
   for(const q of [p-d,p+d])if(q>=1&&q<a.ord[a.limit]&&a.families[a.raw[a.at[q]]]===f&&a.grades[a.raw[a.at[q]]]!==4)near=Math.min(near,d+(q>p?4:0));
   if(near<d)break;
  }
  if(distances.size<16000)distances.set(key,near);
  return near;
 }
 function walk(i,H,luck,steps,score,z,trigger){
  if(wide&&Date.now()>=deadline)return;
  if(i===events.length){if(all(H,goals))out.push({steps,z,trigger,score});return;}
  const e=events[i],p=i?e.p:trigger;
  let t=e.id,u=luck;if(!i){const q=a.next(luck,z);if(!q)return;t=q[0];u=q[1];}
  if(H.includes(t))return;
  let fam=[],seq=[t],cost=0;
  for(let k=0;k<(wide?12:9);k++){
   if(G.has(t)&&!H.includes(t)){
    let unique=[...new Set(fam)];if(unique.length<=(wide?5:3)-H.length&&(!i?unique.length<z:true)){
     const next={p,ids:seq.slice(),families:unique,held:H.slice(),luck:u,kind:e.kind};
     const penalty=unique.reduce((n,f)=>n+opportunity(p,f)*(i===0?1.4:1),0);
     walk(i+1,[...H,t],u,[...steps,next],score+cost+penalty,z,trigger);
    }
   }
   // A new purple can be exchanged if a held purple is in the same family,
   // or if at least one slot remains for a lower carrier.
   const f=a.families[t],collision=H.some(id=>a.families[id]===f);
   if(!collision&&(!carriers.has(f)||H.length+1>=4))break;
   if(!collision)fam.push(f);
   let q=a.next(u,i?4:z);for(let j=0;q&&H.includes(q[0])&&j<20;j++)q=a.next(q[1],i?4:z);if(!q)break;t=q[0];u=q[1];seq.push(t);cost+=2;
  }
 }
 const e=events[0];for(let z=Math.max(wide?2:3,a.start.z);z<=4;z++)for(let p=Math.max(1,e.p-(wide?220:75));p<=e.p+(wide?115:65);p++){
  if(p>=a.ord[a.limit]||(wide&&Date.now()>=deadline))break;const r=a.at[p];walk(0,[],a.seeds[r],[],Math.abs(e.p-p)*.12+(z-3)*5,z,p);
 }
 return out.sort((x,y)=>x.score-y.score).slice(0,wide?1000:32);
}
// Broaden the first guarantee window beyond the ordinary near-pity proposals.
// A candidate below the minimum number of natural draws since the last
// unavoidable reset cannot initialize a fresh reward cursor.
function widerPityPrograms(a,goals,cap,deadline){
 const ps=plans(a,goals,cap+300),out=[],seen=new Set();
 const monotone=a.allow.slice(1).every(pool=>pool.every((v,id)=>!v||a.allow[4][id]));
 const lastByZ=[];
 function previousGold(z,p){
  let row=lastByZ[z];
  if(!row)row=lastByZ[z]=[0];
  // Extend only as far as the latest requested trigger.
  for(let q=row.length;q<=p;q++){
   const n=q-1,id=a.raw[a.at[n]];
   row.push(n>0&&a.grades[id]===4&&a.allow[z][id]&&(z<=3||a.allow[3][id])?n:row[q-1]);
  }
  return row[p];
 }
 for(const plan of ps){
  if(Date.now()>=deadline)break;
  for(const pr of pityPrograms(a,goals,plan,cap,true,deadline)){
   const z=pr.z,p=pr.trigger,key=[z,p,...pr.steps.map(s=>s.ids.join('.'))].join('/');
   if(seen.has(key))continue;seen.add(key);
   const last=previousGold(z,p);
   const gap=p-last-PITY[z]+(last===0?a.start.lucky:0);
   // If the pools are unusual, retain the candidate and let prefix replay
   // decide rather than assuming a reset.
   if(monotone&&gap<0)continue;
   const estimate=pr.steps.reduce((c,s,i,l)=>c+(s.p-(i?l[i-1].p:0))*[1,2,4,10][s.held.length]+4*s.ids.length,0);
   out.push({...pr,rank:estimate+Math.max(0,gap)*2+20*pr.steps[0].families.length});
  }
 }
 return out.sort((a,b)=>a.rank-b.rank||a.score-b.score);
}
// Within one position and one reward cursor, encode the ordered retained
// slots, aptitude and pity counter exactly (four IDs of nine bits each).
function subsetKey(s,z,mask,quant){
   const lucky=quant===1?s.lucky:s.lucky>=0&&s.lucky<=2147483647?
    (s.lucky>>(quant===8?3:10)):Math.floor(s.lucky/quant);
   let key=z;
   for(let i=0;i<s.ids.length;i++)if(mask>>i&1){
    const id=s.ids[i];if(!(id>0&&id<512))return z+'|'+hold(s.ids,mask).join(',')+'|'+lucky;
    key=key*512+id;
   }
   return lucky>=0&&lucky<1024?key*1024+lucky:z+'|'+hold(s.ids,mask).join(',')+'|'+lucky;
  }
function triggerPrefix(a,program,deadline,cap,stats,width=1500){
 if(Date.now()>=deadline)return [];
 const {z,trigger:p1}=program,step=program.steps[0],req=step.families;
 // Prefix depends on the first reward sequence, not later goal order.
 // Keep completed results only, in this invocation's state model.
 const roots=a.pityRootsCache||(a.pityRootsCache=new Map());
 const tag=JSON.stringify([z,p1,step.ids,req,step.luck,width]);
 if(roots.has(tag)){
  const hit=roots.get(tag);roots.delete(tag);roots.set(tag,hit);
  stats.pityCacheHits=(stats.pityCacheHits||0)+1;
  return hit.slice();
 }
 const set=new Set(req),buckets=Array.from({length:p1+1},()=>[]);buckets[0].push(a.start);
 let best=[],lastGold=0;for(let p=1;p<p1;p++)if(a.grades[a.raw[a.at[p]]]===4)lastGold=p;
 // No purple is retained in this prefix. A natural purple available
 // for every remaining aptitude must reset the counter before it can
 // reach the next forced reward. Counters safely below that bound
 // are equivalent. Keep exact counters near the requested trigger.
 const monotone=a.allow.slice(1).every(pool=>pool.every((v,id)=>!v||a.allow[4][id]));
 const distance=new Int32Array(p1+1);
 if(monotone){
  let next=p1+1;
  for(let p=p1-1;p>=0;p--){
   const id=a.raw[a.at[p+1]];
   if(p+1<p1&&a.grades[id]===4&&a.allow[z][id]&&(z===3||a.allow[3][id]))next=p+1;
   distance[p]=next<=lastGold?next-p:0;
  }
 }
 function prefixKey(s,zz,mask,p){
  if(distance[p]&&p<=lastGold&&s.lucky+distance[p]<PITY[Math.max(Math.min(3,z),zz)]){
   const k=subsetKey(s,zz,mask,1024);
   return typeof k==='number'?-k:'safe:'+k;
  }
  return subsetKey(s,zz,mask,1);
 }
 for(let p=0;p<=p1&&Date.now()<deadline;p++){
  const b=buckets[p];if(!b.length)continue;b.sort(byEffort);const seen=new Set(),proj=new Set();let n=0;
  for(const s of b){if(n>=width||Date.now()>=deadline)break;if(s.c>p+180||s.luck>=0)continue;
   if(p>lastGold+15&&s.lucky+p1-p<PITY[z])continue;
   // Only uninitialized reward cursors can reach this loop.
   const key=prefixKey(s,s.z,15,p);if(seen.has(key))continue;seen.add(key);n++;stats.anchorStates++;
   let purple=0,unrelated=0;
   for(let i=0;i<s.ids.length;i++){
    const id=s.ids[i];if(a.grades[id]===4)purple|=1<<i;
    if(!set.has(a.families[id]))unrelated|=1<<i;
   }
   for(let mask=0;mask<1<<s.ids.length;mask++){
    const count=pop(mask);
    if((mask&purple)||pop(mask&unrelated)>1||p<p1-80&&count>1||count>=z)continue;
    for(let zz=Math.max(1,s.z,count+1,Math.min(3,z));zz<=z;zz++){
     const k=prefixKey(s,zz,mask,p);if(proj.has(k))continue;proj.add(k);
     if(p===p1){if(zz!==z||s.lucky<PITY[z]||!req.every(f=>s.ids.some((id,i)=>(mask>>i&1)&&a.families[id]===f)))continue;let t=a.wash(s,mask,z);stats.paid++;
      if(!t||!t.ids.includes(step.ids[0]))continue;t=attach(t,s,{mask,z});
      for(let i=1;i<step.ids.length;i++){const idx=t.ids.indexOf(step.ids[i-1]),y=a.exchange(t,idx);if(!y||!y.ids.includes(step.ids[i])){t=null;break;}t=attach(y,t,{ex:idx});stats.free++;}
      if(t&&t.luck===step.luck){best.push(t);best.sort(byEffort);if(best.length>12)best.pop();}continue;
     }
     if(s.lucky>=PITY[zz])continue;const t=a.wash(s,mask,zz);stats.paid++;if(!t||t.luck>=0||a.pos(t)>p1||t.c+Math.max(0,p1-a.pos(t))>p1+180)continue;
     buckets[a.pos(t)].push(attach(t,s,{mask,z:zz}));
    }
   }
  }buckets[p]=null;
 }
 if(Date.now()<deadline){
  const nodes=new Set();
  check:for(const x of best)for(let p=x;p&&!nodes.has(p);p=p.parent){
   nodes.add(p);if(nodes.size>18000)break check;
  }
  if(nodes.size<=18000){if(roots.size>=6)roots.delete(roots.keys().next().value);roots.set(tag,best.slice());}
 }
 return best;
}
function advanceProgram(a,sources,step,deadline,cap,stats,width=1200){
 if(!sources.length)return [];
 const p0=Math.min(...sources.map(a.pos)),end=step.p+(step.kind==='pity'?110:step.trigger!=null?95:45),H=step.held,need=step.families,req=new Set(need),buckets=Array.from({length:end-p0+1},()=>[]),out=[];
 // Retained goals depend only on the exchange index, not on the current
 // roll. Compute both the retained and active sets once per stage.
 const fixed=step.ids.map((id,k)=>{
  if(!k)return H;
  const removed=step.exchangeIds?step.exchangeIds.slice(0,k):step.swapHeld!=null?[step.swapHeld]:[];
  return H.filter(t=>!removed.includes(t));
 });
 const active=step.ids.map((id,k)=>[...fixed[k],id]);
 const needFamily=step.ids.map(id=>!H.some(t=>a.families[t]===a.families[id]));
 const scoreOut=s=>s.c-(step.outputWeight||0)*a.pos(s);const initialLuck=sources[0].luck;for(const s of sources){if(a.pos(s)>end)continue;buckets[a.pos(s)-p0].push({s,k:-1});}
 // Use a separate interning table for each position and each cursor.
 // Four 9-bit talent IDs, slot count and 10-bit pity counter fit safely
 // in an integer. Fall back to the full tuple outside the compact range.
 // Before a natural purple, each non-guaranteed wash increments the
 // counter by at most the positions it consumed. A purple resets it.
 // Slots cannot shrink. If even the last allowed acquisition position
 // precedes the threshold, prior counters are equivalent until reset.
 const resets=step.kind==='natural'&&a.grades[step.ids[0]]===4&&!H.includes(step.ids[0])&&a.allow&&
  a.allow.slice(1).every(pool=>pool.every((v,id)=>!v||a.allow[4][id]));
 // A purple outside the mandatory set cannot be carried across an
 // ordinary wash. If available at every remaining slot count it must
 // reset the counter, even when another purple occurs in that wash.
 const bounds=[];
 if(resets)for(let z=1;z<=4;z++){
  const dist=bounds[z]=new Int32Array(end-p0+1);
  let next=step.p+5;
  for(let p=step.p+4;p>=p0;p--){
   const id=a.raw[a.at[p+1]];
   if(a.grades[id]===4&&!H.includes(id)){
    let open=true;for(let n=z;n<=4;n++)if(!a.allow[n][id])open=false;
    if(open)next=p+1;
   }
   dist[p-p0]=PITY[z]-(next-p);
  }
 }
 const compare=(x,y)=>scoreOut(x)-scoreOut(y)||byEffort(x,y);
 const limit=step.outputWidth?step.outputWidth*5:100;
 function remember(s){
  if(out.length===limit&&compare(s,out[limit-1])>=0)return;
  let l=0,r=out.length;
  while(l<r){const i=(l+r)>>>1;if(compare(s,out[i])<0)r=i;else l=i+1;}
  out.splice(l,0,s);if(out.length>limit)out.pop();
 }
 const maxCost=Math.min(cap,Math.min(...sources.map(s=>s.c+(step.p-a.pos(s))*[1,2,4,10][H.length]+(step.trigger!=null?450:step.kind==='pity'?550:180))));
 // A natural opening with no held targets allows at most one optional
 // lock before this boundary. The exchange and family choices cannot affect
 // those transitions. Save only completed frontiers on this run's model.
 const cut=step.p-70;
 const cache=a.openings;
 const tag=cache&&resets&&!H.length&&sources.length===1&&sources[0]===a.start&&cut>p0&&
  [step.p,step.ids[0],end,maxCost,width,!!step.precisePity].join('/');
 const priorRows=tag&&cache.get(tag);
 let start=p0;
 if(priorRows){
  start=cut;buckets[0]=null;
  for(const [ix,rows] of priorRows)buckets[ix]=rows.slice();
  stats.openingHits=(stats.openingHits||0)+1;
 }
 for(let p=start;p<=end&&Date.now()<deadline;p++){
  if(p===cut&&tag&&!priorRows&&cache.size<3){
   const snapshot=[];let total=0;
   for(let ix=cut-p0;ix<buckets.length;ix++){
    const rows=buckets[ix];if(!rows.length)continue;
    total+=rows.length;if(total>4096)break;
    snapshot.push([ix,rows.slice()]);
   }
   if(total&&total<=4096){
    // Parent chains are shared. Bound their retained size as well as
    // the number of rows, even for a long run with little convergence.
    const nodes=new Set();
    scan:for(const [,rows] of snapshot)for(const row of rows){
     for(let s=row.s;s&&!nodes.has(s);s=s.parent){
      nodes.add(s);if(nodes.size>24000)break scan;
     }
    }
    if(nodes.size<=24000)cache.set(tag,snapshot);
   }
  }
  const b=buckets[p-p0];if(!b.length)continue;b.sort((x,y)=>byEffort(x.s,y.s)||y.k-x.k);const seen=new Map(),projected=new Map();let n=0;
  // When this guaranteed reward must be kept, even a one-draw change
  // before the last reset can move the opening of the next slot. Preserve
  // the exact pity counter for a full reward cycle and a duplicate margin.
  const precise=step.precisePity&&p>=step.p-PITY[4]-100;
  const quant=precise||p>=step.p-80?1:8;
  function stateKey(s,z,mask,k){
   if(resets&&k<0&&s.lucky<bounds[z||1][p-p0]){
    const key=subsetKey(s,z,mask,1024);
    return typeof key==='number'?-key:'safe:'+key;
   }
   return subsetKey(s,z,mask,quant);
  }
  function table(cache,s,k){
   let byStep=cache.get(s.luck);if(!byStep){byStep=[];cache.set(s.luck,byStep);}
   return byStep[k+1]||(byStep[k+1]=new Map());
  }
  const tooFar=(step.p>p?step.p-p:0)*[.94,1.8,3.7,9.5][H.length];
  function expand(s,k,prior,priorKey){
   const entered=k;
   if(s.c>maxCost||!all(s.ids,k<0?H:fixed[k]))return;
   if(k<0&&s.ids.includes(step.ids[0])&&(step.kind==='pity'?s.luck===step.forcedLuck:p>=step.p&&s.luck===initialLuck))k=0;
   if(k>=0&&k===step.ids.length-1){if(s.luck===step.luck&&(!step.finalHeld||all(s.ids,step.finalHeld))){remember(s);}return;}
   if(k<0&&p>step.p+(step.kind==='pity'?95:5)||p>=end)return;
   if(k<0&&s.c+tooFar>maxCost+40)return;
   // Reuse the bucket lookup unless a new encounter advanced the cursor.
   if(prior&&entered===k)prior.set(priorKey,s.c);
   else{
    const cache=table(seen,s,k),key=stateKey(s,s.z,15,k);
    if((cache.get(key)??Infinity)<=s.c)return;
    cache.set(key,s.c);
   }
   stats.freshStates++;
   let keep=H;if(k>=0){const id=step.ids[k],i=s.ids.indexOf(step.exchangeIds?.[k]??(k===0&&step.swapHeld!=null?step.swapHeld:id));if(i<0)return;keep=active[k];const y=step.trigger!=null&&k===0&&p!==step.trigger?null:a.exchange(s,i);if(y&&y.ids.at(-1)===step.ids[k+1]){stats.free++;expand(attach(y,s,{ex:i}),k+1);}}
   // Precompute all mask constraints once for this state, keeping the
   // original ascending order of retained subsets for deterministic ties.
   let must=0,optional=0,unrelated=0,carrier=0;
   for(const id of keep){const i=s.ids.indexOf(id);if(i<0)return;must|=1<<i;}
   const family=k>=0?a.families[step.ids[k]]:null;
   const needsCarrier=k>=0&&needFamily[k];
   const index=needsCarrier?s.ids.indexOf(step.ids[k]):-1;
   for(let i=0;i<s.ids.length;i++){
    const bit=1<<i,id=s.ids[i],f=a.families[id];
    if(i<index&&f===family)carrier|=bit;
    if(must&bit)continue;
    if(a.grades[id]!==4){optional|=bit;if(!req.has(f))unrelated|=bit;}
   }
   if(needsCarrier&&!carrier)return;
   const locks=table(projected,s,k);
   // Ascending submasks of optional slots preserve tie order.
   for(let sub=0;sub>=0;sub=sub===optional?-1:(sub-optional)&optional){
    const mask=must|sub;
    if(pop(mask)>=4||pop(mask&unrelated)>1||
     (p<step.p-70&&pop(mask&optional)>1)||(needsCarrier&&!(mask&carrier)))continue;
    for(let z=s.z>pop(mask)?s.z:pop(mask)+1;z<=4;z++){
     const ky=stateKey(s,z,mask,k);if((locks.get(ky)??Infinity)<=s.c)continue;locks.set(ky,s.c);
     const t=a.wash(s,mask,z);stats.paid++;if(!t||t.c>maxCost||t.luck!==s.luck&&!(k<0&&step.kind==='pity'&&t.luck===step.forcedLuck)||a.pos(t)>end||a.pos(t)<p)continue;
     const pp=a.pos(t);
     // With three retained slots a guaranteed purple can fill the only
     // vacancy without consuming the natural stream. It still advances
     // the reward cursor and resets pity. Process that exact transition
     // at this position rather than silently discarding it.
     if(pp===p){
      if(k<0&&step.kind==='pity'&&s.lucky>=PITY[z]&&t.lucky===0&&t.luck===step.forcedLuck&&t.ids.includes(step.ids[0]))
       expand(attach(t,s,{mask,z}),k);
      continue;
     }
     buckets[pp-p0].push({s:attach(t,s,{mask,z}),k});
    }
   }
  }
  let inspected=0;for(const t of b){if(n>=width||(!(inspected++&31)&&Date.now()>=deadline))break;const prior=table(seen,t.s,t.k),key=stateKey(t.s,t.s.z,15,t.k);
   if((prior.get(key)??Infinity)<=t.s.c)continue;
   n++;expand(t.s,t.k,prior,key);}buckets[p-p0]=null;
 }
 const group=new Map();for(const s of out){const k=a.pos(s)+'|'+s.z+'|'+s.ids.filter(id=>H.includes(id)||step.ids.at(-1)===id||step.finalHeld?.includes(id)).join();if(!group.has(k))group.set(k,s);}
 return [...group.values()].sort(compare).slice(0,step.outputWidth||12);
}

// At one natural position every exchange variant queries the same
// lower-grade families. Scan each neighborhood once, in the original
// nearest-first order, breaking equal distances toward earlier draws.
// The cache belongs to one plan and is never shared between saves.
function familyDistance(a,radius,latePenalty,missing){
 const byPosition=new Map();
 return (p,f)=>{
  let row=byPosition.get(p);
  if(!row){
   row=new Map();byPosition.set(p,row);
   for(let d=0;d<=radius;d++)for(const q of [p-d,p+d]){
    if(q<=0||q>=a.ord[a.limit])continue;
    const id=a.raw[a.at[q]],family=a.families[id];
    if(a.grades[id]!==4&&!row.has(family))row.set(family,d+(q>p?latePenalty:0));
   }
  }
  return row.get(f)??missing;
 };
}

// A naturally upcoming target may be intentionally retained to suppress its
// duplicate draw. Derive initialization, intervening exchange and pity programs
// from natural positions without using a previously observed route.
function skippedPityPrograms(a,goals,plan,release=false){
 if(!plan.skip||plan.events[1]?.kind!=='pity')return [];
 const G=new Set(goals),carriers=new Set(),out=[];
 for(let id=1;id<512;id++)if(a.allow[4][id]&&a.grades[id]!==4)carriers.add(a.families[id]);
 const [reset,pity,...tail]=plan.events,require=plan.skip.id;
 const firsts=[];for(let p=Math.max(1,reset.p-500);p<=reset.p;p++)if(a.grades[a.raw[a.at[p]]]===4)firsts.push({p,id:a.raw[a.at[p]],kind:'natural'});
 const opportunity=familyDistance(a,70,3,70);
 function next(luck,H){for(let i=0;i<20;i++){const q=a.next(luck,4);if(!q)return null;luck=q[1];if(!H.includes(q[0]))return q;}return null;}
 function variants(event,H,luck,accept,trigger){
  let t=event.id,u=luck,forcedLuck=null;
  if(event.kind==='pity'){const q=next(u,H);if(!q)return;t=q[0];u=q[1];forcedLuck=u;}
  if(H.includes(t))return;
  let ids=[t],families=[],score=0;
  for(let k=0;k<10;k++){
   const unique=[...new Set(families)],row={p:event.p,kind:event.kind,ids:ids.slice(),families:unique,held:H.slice(),luck:u,forcedLuck,trigger};
   accept(row,score+unique.reduce((sum,f)=>sum+opportunity(event.p,f),0));
   const f=a.families[t],collision=H.some(id=>a.families[id]===f);
   if(!collision&&(!carriers.has(f)||H.length+1>=4))break;
   if(!collision)families.push(f);
   const q=next(u,H);if(!q)break;t=q[0];u=q[1];ids.push(t);score+=3;
  }
 }
 for(const first of firsts){
  // Need a seed initialized by an actual collision on this natural purple.
  if(first.p===reset.p)continue;
  for(let trigger=first.p;trigger<=first.p+45;trigger++){
   variants(first,[],a.seeds[a.at[trigger]],(f,c1)=>{
    // The opening exchange can be discarded after advancing the reward
    // sequence. In that case obtain the duplicate blocker at the reset
    // instead, so it need not occupy a slot throughout the first interval.
    if(f.ids.length<2||(!release&&f.ids.at(-1)!==require))return;
    variants(reset,release?[]:[require],f.luck,(r,c2)=>{
     if(release&&r.ids.at(-1)!==require)return;
     if(!release)r={...r,drop:true};
     variants(pity,[require],r.luck,(p,c3)=>{
      const second=p.ids.at(-1);if(!G.has(second)||second===require)return;
      variants(tail[0],[require,second],p.luck,(t,c4)=>{
       const third=t.ids.at(-1);if(!G.has(third)||[require,second].includes(third))return;
       variants(tail[1],[require,second,third],t.luck,(last,c5)=>{
        const fourth=last.ids.at(-1);if(!G.has(fourth)||[require,second,third].includes(fourth))return;
        const score=c1+c2+c3+c4+c5+(trigger-first.p)*.9+(reset.p-first.p)*.06;
        const steps=release?[{...f,drop:true},r,{...p,precisePity:true},t,last]
         .map(step=>({...step,outputWidth:144})):[f,r,p,t,last];
        out.push({score,steps});
       });
      });
     });
    });
   },trigger);
  }
 }
 return out.sort((a,b)=>a.score-b.score).slice(0,12);
}

// Natural-event programs with a first collision initialized from a current
// natural draw, and optional low-grade milestone. No previous route required.
function naturalPrograms(a,goals,plan){
 if(plan.events.some(e=>e.kind==='pity'))return [];
 const G=new Set(goals),out=[],seen=new Set(),carriers=new Set();
 for(let id=1;id<512;id++)if(a.allow[4][id]&&a.grades[id]!==4)carriers.add(a.families[id]);
 const firstEvent=plan.events[0];if(firstEvent.kind!=='natural')return [];
 const firsts=[];
 for(let p=Math.max(1,firstEvent.p-150);p<=firstEvent.p;p++){
  const id=a.raw[a.at[p]];
  if(a.grades[id]===4)firsts.push({p,id,kind:'natural'});
 }
 const opportunity=familyDistance(a,60,4,60);
 function variants(e,H,luck,trigger,accept){
  let t=e.id,u=luck,seq=[t],families=[];
  if(H.includes(t))return;
  for(let k=0;k<10;k++){
   const unique=[...new Set(families)],score=k*3+unique.reduce((n,f)=>n+opportunity(e.p,f),0);
   if(G.has(t)&&!H.includes(t)&&unique.length<=3-H.length)
    accept({p:e.p,kind:e.kind,ids:seq.slice(),families:unique,held:H.slice(),luck:u,trigger},score);
   if(e.kind!=='natural')break;
   const f=a.families[t],collision=H.some(id=>a.families[id]===f);
   if(!collision&&(!carriers.has(f)||H.length+1>=4))break;
   if(!collision)families.push(f);
   let q=a.next(u,4);
   for(let j=0;q&&H.includes(q[0])&&j<20;j++)q=a.next(q[1],4);
   if(!q)break;t=q[0];u=q[1];seq.push(t);
  }
 }
 for(const first of firsts){
  function walk(i,H,luck,steps,score){
   if(i===plan.events.length){
    if(all(H,goals)){const key=steps.map(s=>s.p+':'+s.ids.join('.')+':'+s.trigger).join('/');if(!seen.has(key)){seen.add(key);out.push({score,steps});}}
    return;
   }
   variants(plan.events[i],H,luck,undefined,(step,c)=>walk(i+1,[...H,step.ids.at(-1)],step.luck,[...steps,step],score+c));
  }
  for(let trigger=first.p;trigger<=first.p+45;trigger++){
   variants(first,[],a.seeds[a.at[trigger]],trigger,(step,c)=>{
    if(step.ids.length<2)return;
    let score=c+(trigger-first.p)*.35+(firstEvent.p-first.p)*.07+plan.est*.002;
    walk(1,[step.ids.at(-1)],step.luck,[step],score);
   });
  }
 }
 return out.sort((a,b)=>a.score-b.score).slice(0,20);
}



// Build a luck cursor through discardable early natural collisions. Retain a
// temporary purple only when a missing goal is in the same conflict family.
// This proposes a relay program; no program counts as a candidate until every
// paid and unpaid action has been found and replayed in the original engine.
function relayPrograms(a,goals,plan,deadline=Infinity){
 if(plan.events.some(e=>e.kind!=='natural'))return [];
 const G=new Set(goals),out=[],carriers=new Set(),gold=[];
 for(let id=1;id<512;id++)if(a.allow[4][id]&&a.grades[id]!==4)carriers.add(a.families[id]);
 const first=plan.events[0];
 for(let p=1;p<first.p;p++){const id=a.raw[a.at[p]];if(a.grades[id]===4)gold.push({p,id,kind:'natural'});}
 const opp=familyDistance(a,55,4,80);
 function variants(e,H,luck,trigger,max){
  let t=e.id,u=luck,seq=[t],families=[],v=[];
  if(H.includes(t))return v;
  for(let k=0;k<=max;k++){
   const unique=[...new Set(families)];
   if(unique.length<=3-H.length)v.push({step:{p:e.p,kind:e.kind,ids:seq.slice(),families:unique,held:H.slice(),luck:u,trigger},score:k*4+unique.reduce((n,f)=>n+opp(e.p,f),0)});
   const f=a.families[t],collision=H.some(id=>a.families[id]===f);
   if(!collision&&(!carriers.has(f)||H.length+1>=4))break;
   if(!collision)families.push(f);
   let q=a.next(u,4);for(let j=0;q&&H.includes(q[0])&&j<20;j++)q=a.next(q[1],4);
   if(!q)break;t=q[0];u=q[1];seq.push(t);
  }
  return v;
 }
 function walk(i,H,luck,steps,score){
  if(Date.now()>=deadline)return;
  if(i===plan.events.length){if(all(H,goals))out.push({score,steps});return;}
  const e=plan.events[i];
  // A new purple in an old purple's family enables replacement of the
  // earlier held purple; the naturally drawn goal stays in its slot.
  if(i===plan.events.length-1&&G.has(e.id)&&!H.includes(e.id)){
   for(const old of H.filter(id=>!G.has(id)&&a.families[id]===a.families[e.id])){
    const kept=H.filter(id=>id!==old),q0=a.next(luck,4);let q=q0;
    for(let j=0;q&&[...kept,e.id].includes(q[0])&&j<20;j++)q=a.next(q[1],4);
    if(q&&all([...kept,e.id,q[0]],goals))out.push({score:score+2,steps:[...steps,{p:e.p,kind:e.kind,ids:[e.id,q[0]],families:[],held:H.slice(),luck:q[1],swapHeld:old}]});
   }
  }
  for(const {step,score:c} of variants(e,H,luck,undefined,8)){
   const t=step.ids.at(-1);
   if(G.has(t)||i<plan.events.length-1&&goals.some(id=>!H.includes(id)&&a.families[id]===a.families[t]))
    walk(i+1,[...H,t],step.luck,[...steps,step],score+c+(G.has(t)?0:10));
  }
 }
 const candidates=[];
 // Keep at most two discardable collisions before the first planned goal.
 for(let i=0;i<gold.length&&Date.now()<deadline;i++){
  const e=gold[i];
  for(let p=e.p;p<=e.p+36&&Date.now()<deadline;p++){
   if(!a.at[p])continue;
   for(const f of variants(e,[],a.seeds[a.at[p]],p,3)){
    if(f.step.ids.length===1)continue;
    const c=f.score+(p-e.p)*.35+15;
    candidates.push({luck:f.step.luck,steps:[f.step],score:c});
    for(let j=i+1;j<gold.length;j++)for(const v of variants(gold[j],[],f.step.luck,undefined,3)){
     if(v.step.ids.length===1)continue;candidates.push({luck:v.step.luck,steps:[f.step,v.step],score:c+v.score+12});
    }
   }
  }
 }
 const seen=new Map();for(const c of candidates){const k=c.luck+'|'+c.steps.map(s=>s.p+':'+s.ids.length).join('/');if(!seen.has(k)||seen.get(k).score>c.score)seen.set(k,c);}
 for(const c of [...seen.values()].sort((x,y)=>x.score-y.score).slice(0,12000)){if(Date.now()>=deadline)break;walk(0,[],c.luck,c.steps,c.score+plan.est*.025);}
 return out.sort((x,y)=>x.score-y.score).slice(0,180);
}

function rankRelayProgram(program){
 const steps=program.steps,early=steps.slice(0,-4);
 return program.score-(steps.at(-1)?.swapHeld!=null?60:0)+early.reduce((sum,s)=>sum+18*Math.max(0,s.ids.length-2)+1.1*Math.max(0,(s.trigger??s.p)-s.p),0);
}


// Two new goals may be produced at one natural encounter: the incoming
// purple is replaced by a goal in the family of a held temporary purple,
// then that earlier purple is replaced by another goal. The temporary
// source itself may come from an earlier guaranteed reward. Enumerate this
// structure from the natural stream, not from a stored path.
function compoundPrograms(a,goals,cap,deadline,lead=false){
 if(goals.some(id=>a.grades[id]!==4))return [];
 const G=new Set(goals),gold=[],gaps=[],out=[],carriers=new Set();
 const last=Math.min(a.ord[a.limit],Math.ceil(cap*1.2)+300,6500);
 for(let id=1;id<512;id++)if(a.allow[4][id]&&a.grades[id]!==4)carriers.add(a.families[id]);
 for(let p=1;p<=last;p++){const id=a.raw[a.at[p]];if(a.grades[id]===4)gold.push({p,id,kind:'natural'});}
 // A pity window exists only in a sufficiently long natural-purple gap.
 // Approximate positions are proposals; the real paid path must align.
 for(let j=0;j+1<gold.length;j++){
  const e=gold[j],next=gold[j+1];if(next.p-e.p<860)continue;
  gaps.push({p:e.p+875,kind:'pity',gapStart:e.p,gapEnd:next.p});
 }
 const nearest=familyDistance(a,80,3,80);
 function take(luck,z,held){let q=a.next(luck,z);for(let j=0;q&&held.includes(q[0])&&j<32;j++)q=a.next(q[1],z);return q;}
 function variants(e,H,luck,z,trigger,max=5){
  let t=e.id,u=luck,seq=[t],fam=[],out=[];
  if(H.includes(t))return out;
  for(let k=0;k<=max;k++){
   const unique=[...new Set(fam)];
   if(unique.length<=z-1-H.length)out.push({step:{p:e.p,kind:e.kind,ids:seq.slice(),families:unique,held:H.slice(),luck:u,trigger},score:k*3+unique.reduce((n,f)=>n+nearest(e.p,f),0)});
   const f=a.families[t],collision=H.some(id=>a.families[id]===f);
   if(!collision&&(!carriers.has(f)||H.length+1>=z))break;
   if(!collision)fam.push(f);
   const q=take(u,z,H);if(!q)break;t=q[0];u=q[1];seq.push(t);
  }return out;
 }
 // Enumerate bounded goal acquisition windows; favor low estimated cost.
 const windows=[];
 for(let i=0;i+2<gold.length;i++)for(let k=0;k<gaps.length;k++){
  const g=gaps[k];if(g.p>=gold[i].p||gold[i].p-g.p>1000)continue;
  for(let j=i+1;j<=Math.min(i+2,gold.length-2);j++)for(let l=j+1;l<=Math.min(j+2,gold.length-1);l++){
   const estimate=.98*g.p+1.95*(gold[i].p-g.p)+3.9*(gold[j].p-gold[i].p)+9.9*(gold[l].p-gold[j].p);
   if(estimate<=cap+550)windows.push({g,k,es:[gold[i],gold[j],gold[l]],estimate});
  }
 }
 windows.sort((x,y)=>x.estimate-y.estimate);
 for(const w of windows.slice(0,10)){
  if(Date.now()>=deadline)break;
  const early=gold.filter(e=>lead?e.p===w.g.gapStart:e.p<w.g.gapStart);
  // Each initial collision may initialize the cursor at any nearby natural
  // position and in either three or four slots. The cursor is private input.
  for(const e of early){
   const forced=gaps.filter(g=>g.p>e.p&&g.p<=w.g.p);
   if(!forced.length||forced.length>3)continue;
   for(let trigger=e.p;trigger<=e.p+35&&Date.now()<deadline;trigger++)for(let z=Math.max(3,a.start.z);z<=4;z++){
    if(!a.at[trigger])continue;
    for(const init of variants(e,[],a.seeds[a.at[trigger]],z,trigger,4)){
     if(init.step.ids.length<2)continue;
     function completePair(held,luck,steps,score){
      const [,next,last]=w.es;
      for(const y of variants(next,held,luck,4,undefined,5)){
       const id=y.step.ids.at(-1);if(!G.has(id)||held.includes(id))continue;
       const h=[...held,id];
       for(const l of variants(last,h,y.step.luck,4,undefined,2)){
        const n=l.step.ids.at(-1);if(!all([...h,n],goals))continue;
        out.push({score:score+y.score+l.score+w.estimate*.02,steps:[...steps,y.step,l.step]});
       }
      }
     }
     if(lead){
      // Discard the opening exchange and earn the first goal from the
      // next guarantee. Its counter restarts at the exchange position.
      const g={...w.g,p:w.g.p+trigger-e.p};
      const q=take(init.step.luck,4,[]);
      if(!q||g.p>=w.g.gapEnd)continue;
      for(const v of variants({...g,id:q[0]},[],q[1],4,undefined,6)){
       const first=v.step.ids.at(-1);if(!G.has(first))continue;
       const reward={...v.step,forcedLuck:q[1],precisePity:true};
       for(const y of variants(w.es[0],[first],reward.luck,4,undefined,8)){
        const second=y.step.ids.at(-1);if(!G.has(second)||first===second)continue;
        const score=init.score+v.score+y.score+2*(trigger-e.p)+30*(init.step.ids.length-2);
        completePair([first,second],y.step.luck,[init.step,reward,y.step],score);
       }
      }
      continue;
     }
     function finish(H,luck,steps,score){
      const [compound]=w.es,old=H[0];
      for(const v of variants(compound,H,luck,4,undefined,5)){
       const t=v.step.ids.at(-1);
       if(!G.has(t)||a.families[t]!==a.families[old])continue;
       const q=take(v.step.luck,4,[t]);if(!q||!G.has(q[0])||q[0]===t)continue;
       const first={...v.step,ids:[...v.step.ids,q[0]],exchangeIds:[...v.step.ids.slice(0,-1),old],finalHeld:[t,q[0]],luck:q[1]};
       completePair([t,q[0]],q[1],[...steps,first],score+v.score);
      }
     }
     function pit(i,luck,steps,score){
      if(Date.now()>=deadline)return;
      const g=forced[i];
      for(let z2=z;z2<=4;z2++){
       const q=take(luck,z2,[]);if(!q)continue;
       const step={p:g.p,kind:'pity',ids:[q[0]],families:[],held:[],forcedLuck:q[1],luck:q[1]};
       if(i===forced.length-1){if(!G.has(q[0])&&goals.some(id=>a.families[id]===a.families[q[0]]))finish([q[0]],q[1],[...steps,step],score+7);}
       else pit(i+1,q[1],[...steps,step],score+5);
      }
     }
     pit(0,init.step.luck,[init.step],init.score+(trigger-e.p)*.8);
    }
   }
  }
 }
 const seen=new Set();return out.sort((x,y)=>x.score-y.score).filter(p=>{const k=p.steps.map(s=>s.p+':'+s.ids.join('.')+':'+(s.trigger??'')).join('/');if(seen.has(k))return false;seen.add(k);return true;}).slice(0,40);
}


// A second exchange may already be possible at the previous collision.
// Move it only if the same locks can be replayed by talent ID and the
// complete route still reaches the goals with fewer explicit commands.
// Moving an exchange can expose a second merge in another wash batch.
// Each accepted pass strictly shortens the route within one shared budget.
function compactExchanges(a,node,goals,until){
 for(let pass=0;pass<6&&Date.now()<until;pass++){
  const next=compactOnce(a,node,goals,until);
  if(next===node)break;
  node=next;
 }
 return node;
}
function compactOnce(a,node,goals,until){
 const path=[];for(let t=node;t?.parent;t=t.parent)path.push(t);
 path.reverse();
 let last=-1,best=node,attempts=0;
 for(let i=0;i<path.length&&attempts<12&&Date.now()<until;i++){
  const child=path[i];if(child.op.ex==null)continue;
  const j=last;last=i;
  if(j<0||i<=j+1||i-j>96)continue;
  const old=child.parent.ids[child.op.ex],replacement=child.ids.at(-1);
  const first=path[j],idx=first.ids.indexOf(old);
  if(idx<0||old===replacement)continue;
  const e=a.exchange(first,idx);
  if(!e||e.ids.at(-1)!==replacement)continue;
  attempts++;
  let s=attach(e,first,{ex:idx});
  for(let k=j+1;k<path.length;k++){
   if(k===i)continue;
   if((k&63)===0&&Date.now()>=until)return best;
   const {op,parent}=path[k];
   let next,action;
   if(op.ex!=null){
    const ex=s.ids.indexOf(parent.ids[op.ex]);if(ex<0){s=null;break;}
    next=a.exchange(s,ex);action={ex};
   }else{
    let mask=0;
    for(const id of hold(parent.ids,op.mask)){
     const slot=s.ids.indexOf(k<i&&id===old?replacement:id);
     if(slot<0||mask>>slot&1){mask=-1;break;}
     mask|=1<<slot;
    }
    if(mask<0){s=null;break;}
    next=a.wash(s,mask,op.z);action={mask,z:op.z};
   }
   if(!next){s=null;break;}
   s=attach(next,s,action);
  }
  if(s&&s.c===node.c&&s.w===node.w&&s.commands<best.commands&&all(s.ids,goals))best=s;
 }
 return best;
}

// First guaranteed purple only. Ordinary draws skipped by duplicate filtering
// advance the natural stream but not the pity counter. Keep both coordinates.
function firstGuaranteeRoots(a,goals,deadline,cap,stats,opts={}){
 const start=a.start,first=Math.max(1,start.z),wanted=new Set(goals);
 if(start.luck>=0||start.ex||start.ids.some(id=>a.grades[id]===4))return [];
 // A purple eligible at every remaining slot count cannot be bypassed
 // by an ordinary lock. Count an optimistic number of eligible vacancies.
 let vacancies=0;
 for(let r=1;r<=a.limit&&start.lucky+vacancies<PITY[first];r++){
  const id=a.raw[r];let possible=false,always=true;
  for(let z=first;z<=4;z++){possible ||= !!a.allow[z][id];always &&= !!a.allow[z][id];}
  if(a.grades[id]===4&&always){stats.firstNatural=true;return [];}
  if(possible)vacancies++;
 }
 const buckets=new Map(),roots=new Map();
 function put(s){
  let b=buckets.get(s.lucky);if(!b)buckets.set(s.lucky,b=new Map());
  const k=s.z+'|'+s.r+'|'+s.ids.join(),old=b.get(k);
  if(!old||byEffort(s,old)<0)b.set(k,s);
 }
 function reward(t,s){
  const id=t.ids.find(id=>a.grades[id]===4);
  if(!id||t.luck<0||t.lucky!==0)return;
  const k=s.r+'|'+t.z+'|'+t.ids.join(),old=roots.get(k);
  if(!old||byEffort(t,old)<0)roots.set(k,t);
 }
 // Seed the result set before the wider beam. Even slower devices
 // can compare an unlocked prefix, a single lock, and late openings.
 for(let z=first;z<=4&&Date.now()<deadline;z++){
  let s=start;
  for(let j=0;j<=PITY[z]&&s.c<cap;j++){
   if(PITY[z]-s.lucky<=12){
    for(let zz=z;zz<=4;zz++)for(let m=0;m<1<<s.ids.length;m++){
     if(pop(m)>=zz)continue;
     let u=s;
     for(let k=0;k<85&&u.c<cap;k++){
      const mask=k?0:m,t=a.wash(u,mask,zz);stats.firstPaid++;
      if(!t||t.c>cap)break;
      if(u.lucky>=PITY[zz]){reward(attach(t,u,{mask,z:zz}),u);break;}
      if(!t.lucky||t.luck>=0)break;
      u=attach(t,u,{mask,z:zz});
     }
    }
   }
   const t=a.wash(s,0,z);stats.firstPaid++;
   if(!t||t.c>cap||!t.lucky||t.luck>=0)break;
   s=attach(t,s,{mask:0,z});
  }
 }
 put(start);
 const last=Math.max(start.lucky,PITY[4]+3);
 for(let l=start.lucky;!opts.seedOnly&&l<=last&&Date.now()<deadline;l++){
  const b=buckets.get(l);if(!b)continue;buckets.delete(l);
  const rows=[...b.values()].sort(byEffort),perZ=[0,0,0,0,0],perStream=new Map(),seen=new Set();
  for(const s of rows){
   const group=s.z+'|'+s.r,n=perStream.get(group)||0;
   if(n>=3||perZ[s.z]>=28)continue;
   perStream.set(group,n+1);perZ[s.z]++;
   for(let z=Math.max(1,s.z);z<=4;z++){
    const forced=l>=PITY[z];
    for(let mask=0;mask<1<<s.ids.length;mask++){
     if(pop(mask)>=z)continue;
     if(!forced&&pop(mask)>1&&PITY[z]-l>16&&!s.ids.some((id,i)=>wanted.has(id)&&(mask>>i&1)))continue;
     const key=s.r+'|'+z+'|'+hold(s.ids,mask).join();if(seen.has(key))continue;seen.add(key);
     const y=a.wash(s,mask,z);stats.firstPaid++;
     if(!y||y.c>cap)continue;
     if(forced){reward(attach(y,s,{mask,z}),s);continue;}
     if(y.luck>=0||!y.lucky||y.ids.some(id=>a.grades[id]===4))continue;
     put(attach(y,s,{mask,z}));
    }
   }
   if(Date.now()>=deadline)break;
  }
 }
 const out=[...roots.values()].sort(byEffort);
 stats.firstPositions=new Set(out.map(t=>t.parent.r)).size;
 stats.firstTables=new Set(out.map(t=>t.luck)).size;
 stats.firstRoots=out.length;
 return out;
}
// Keep diversity in the natural draw cursor, not just the cheapest prefixes.
// For each pity count and slot count retain a small portfolio at each raw
// cursor. This covers deliberately deleted normal draws far from the pity
// threshold as well as local locks immediately before the reward.
function wideFirstGuaranteeRoots(a,goals,deadline,cap,stats,opts={}){
 const s0=a.start,first=Math.max(1,s0.z);
 if(s0.luck>=0||s0.ex||s0.ids.some(id=>a.grades[id]===4))return [];
 const width=opts.width||80,shapes=opts.shapes||2;
 const buckets=Array.from({length:5},()=>[]),roots=new Map();
 function put(s,par,op){
  let b=buckets[s.z][s.lucky];if(!b)b=buckets[s.z][s.lucky]=new Map();
  let arr=b.get(s.r);if(!arr)b.set(s.r,arr=[]);
  const ids=keyIds(s.ids),ix=arr.findIndex(x=>keyIds(x.ids)===ids);
  if(ix>=0&&byEffort(arr[ix],s)<=0)return;
  if(ix<0&&arr.length>=shapes&&byEffort(arr[arr.length-1],s)<=0)return;
  if(par)attach(s,par,op);
  if(ix>=0)arr.splice(ix,1);
  arr.push(s);arr.sort(byEffort);if(arr.length>shapes)arr.pop();
 }
 function reward(t,s,op){
  if(t.luck<0||t.lucky!==0||!t.ids.some(id=>a.grades[id]===4))return;
  const k=s.r+'|'+t.z+'|'+keyIds(t.ids),old=roots.get(k);
  if(!old||byEffort(t,old)<0)roots.set(k,attach(t,s,op));
 }
 put(s0);
 function select(b){
  if(b.size<=width)return b.values();
  const rows=[...b.values()].sort((x,y)=>x[0].r-y[0].r),chosen=new Set();
  // Half the beam spans the raw cursor range; half favors low cost.
  for(let i=0;i<Math.ceil(width/2);i++)chosen.add(rows[Math.round(i*(rows.length-1)/Math.max(1,Math.ceil(width/2)-1))]);
  rows.sort((x,y)=>byEffort(x[0],y[0]));
  for(const row of rows){chosen.add(row);if(chosen.size>=width)break;}
  return chosen;
 }
 // Expand in increasing pity-counter order so all ordinary transitions
 // into a row have completed before pruning. A forced draw ends the prefix.
 const L=Math.max(s0.lucky,PITY[4]+3);
 for(let l=s0.lucky;l<=L&&Date.now()<deadline;l++){
  for(let z0=s0.z;z0<=4;z0++){
   const b=buckets[z0][l];if(!b)continue;buckets[z0][l]=null;
   const seen=new Set();
   for(const arr of select(b)){
    for(const s of arr){
     stats.widePrefixStates++;
     for(let z=Math.max(first,s.z);z<=4;z++){
      const forced=l>=PITY[z];
      for(let mask=0;mask<1<<s.ids.length;mask++){
       if(pop(mask)>=z)continue;
       // Before the threshold, a multi-lock is useful particularly for
       // extra deletions, changing the counter residue or a later carrier.
       const k=s.r+'|'+z+'|'+keyIds(hold(s.ids,mask));if(seen.has(k))continue;
       seen.add(k);
       const t=a.wash(s,mask,z);stats.widePrefixPaid++;
       if(!t||t.c>cap||t.c>Math.ceil(PITY[z]*1.25)+900)continue;
       if(forced)reward(t,s,{mask,z});
       else if(t.lucky&&t.luck<0&&!t.ids.some(id=>a.grades[id]===4))put(t,s,{mask,z});
      }
     }
    }
    if(Date.now()>=deadline)break;
   }
  }
 }
 const out=[...roots.values()].sort(byEffort);
 stats.widePositions=new Set(out.map(t=>t.parent.r)).size;
 stats.wideTables=new Set(out.map(t=>t.luck)).size;
 stats.wideRoots=out.length;
 return out;
}
// Cheap direct continuations from each distinct first-pity reward. Do not
// evict an attainable four-target route merely because a wider beam ranks
// some alternate opening or exchange cursor higher.
function directFirstGuarantee(a,roots,goals,deadline,cap,stats,accept,minOpen=0){
 if(goals.length<2)return;
 const wanted=new Set(goals),seen=new Set();
 let best=null;
 for(const root of roots){
  if(Date.now()>=deadline||root.c>cap)break;
  const matched=root.ids.filter(id=>wanted.has(id));
  if(!matched.length)continue;
  const key=root.z+'|'+root.r+'|'+root.luck+'|'+matched.join();
  if(seen.has(key))continue;seen.add(key);
  let s=root;
  const ops=[];
  while(s.c<=cap&&s.w<5000&&!all(s.ids,goals)){
   if(!(ops.length&31)&&Date.now()>=deadline)break;
   const mask=s.ids.reduce((v,id,i)=>v|(wanted.has(id)?1<<i:0),0);
   const z=Math.max(s.z,pop(mask)+1,minOpen);
   if(z>4)break;
   const t=a.wash(s,mask,z);stats.directFirstPaid++;
   if(!t||t.c>cap)break;
   ops.push({mask,z});s=t;
  }
  if(s.c>cap||!all(s.ids,goals))continue;
  if(!best||byEffort(s,best.s)<0)best={root,ops,s};
 }
 if(best){
  let end=best.root;
  for(const op of best.ops)end=attach(a.wash(end,op.mask,op.z),end,op);
  accept(end);
 }
}
// Extend actual first-pity paths, including a discarded reward and free
// exchanges. The same-run native verifier is the only publication gate.
function followFirstGuarantee(a,roots,goals,deadline,cap,stats,accept,opts={}){
 const wanted=new Set(goals),count=s=>s.ids.filter(id=>wanted.has(id)).length;
 const groups=new Map(),seen=new Map();
 function offer(s,next,depth=0){
  if(s.c>cap||depth>8||Date.now()>=deadline)return;
  const key=s.r+'|'+s.z+'|'+s.luck+'|'+s.lucky+'|'+s.ids.join();
  const old=seen.get(key);if(old!=null&&old<=s.c)return;seen.set(key,s.c);
  if(all(s.ids,goals)){if(accept(s))cap=s.c-1;return;}
  for(let i=0;i<s.ids.length;i++){
   const y=a.exchange(s,i);if(y)offer(attach(y,s,{ex:i}),next,depth+1);
  }
  const mask=s.ids.reduce((m,t,i)=>wanted.has(t)?m|1<<i:m,0);
  for(const m of mask?[mask,0]:[0]){
   const h=hold(s.ids,m),k=s.r+'|'+s.z+'|'+s.luck+'|'+s.lucky+'|'+h.join();
   const prev=next.get(k);if(prev&&byEffort(prev.s,s)<=0)continue;
   const future=a.preview(s,6),score=s.c-300*h.length-future.reduce((v,t,i)=>v+(wanted.has(t)&&!h.includes(t)?36-i*5:0),0);
   next.set(k,{s,m,score});
  }
 }
 // Check every direct hit before slower continuations.
 for(const s of roots)if(all(s.ids,goals)&&s.c<=cap&&accept(s)){cap=s.c-1;break;}
 for(const s of roots){if(s.c>cap||Date.now()>=deadline)break;offer(s,groups);}
 let pool=groups;
 for(let round=0;round<12&&pool.size&&Date.now()<deadline;round++){
  const rows=[...pool.values()].sort((x,y)=>x.score-y.score),next=new Map(),quota=new Map();let used=0;
  for(const {s,m} of rows){
   if(Date.now()>=deadline||used>=(opts.width||150))break;
   const key=s.luck+'|'+hold(s.ids,m).join(),q=quota.get(key)||0;if(q>=(opts.perCursor||3))continue;
   quota.set(key,q+1);used++;
   for(let z=Math.max(s.z,pop(m)+1);z<=4;z++){
    let t=s,mask=m;
    for(let j=0;j<=PITY[4]&&t.w<5000;j++){
     if(!(j&31)&&Date.now()>=deadline)break;
     const y=a.wash(t,mask,z);stats.followPaid++;if(!y||y.c>cap)break;
     t=attach(y,t,{mask,z});mask=t.mask;
     if(!t.lucky||count(t)>pop(m)){offer(t,next);break;}
    }
   }
  }
  pool=next;
 }
}

// Explore actual paid transitions from a first guaranteed purple. A normal
// talent of the incoming purple's family can be kept just before the draw,
// enabling a verified exchange. Also keep a temporary purple when useful.
function carrierFirstGuarantee(a,roots,goals,deadline,cap,stats,accept,opts={}){
 let stopped=false;
 const wanted=new Set(goals),count=s=>s.ids.filter(id=>wanted.has(id)).length,width=opts.width||180;
 const near=opts.near||28,seen=new Map(),groups=new Map(),flex=opts.flex||0,fast=!!opts.fast;
 // Keep fixed-mask intervals compact during search. This is an exact
 // representation of the same paid steps; expand before native replay.
 function trail(parent,t,mask,z,n){
  if(!fast||!n)return t;
  return attach(t,parent,{mask,z,repeat:n});
 }
 function expandTrail(t){
  if(!fast)return t;
  const stack=[];let s=t;
  while(s.parent){stack.push(s.op);s=s.parent;}
  for(let i=stack.length-1;i>=0;i--){
   const o=stack[i];
   if(o.ex!=null){s=attach(a.exchange(s,o.ex),s,{ex:o.ex});continue;}
   let mask=o.mask;
   for(let j=0;j<(o.repeat||1);j++){
    s=attach(a.wash(s,mask,o.z),s,{mask,z:o.z});mask=s.mask;
   }
  }
  return s;
 }
 const futureGold=Array.from({length:5},()=>new Int32Array(a.limit+2));
 const targetFuture=opts.lookahead?new Map(goals.map(id=>[id,new Int32Array(a.limit+2)])):null;
 if(targetFuture)for(const [id,arr] of targetFuture){let n=0;for(let r=a.limit;r>=1;r--){if(a.raw[r]===id&&a.allow[4][id])n=r;arr[r]=n;}}

 for(let z=1;z<=4;z++){let n=0;for(let r=a.limit;r>=1;r--){if(a.allow[z][a.raw[r]]&&a.grades[a.raw[r]]===4)n=r;futureGold[z][r]=n;}}
 function nextNatural(s,z,h){
  let r=futureGold[z][s.r+1];
  while(r&&h.includes(a.raw[r]))r=futureGold[z][r+1];
  return r;
 }
 function offer(s,next,depth=0){
  if(stopped||!s||s.c>cap||s.w>5000||depth>14||Date.now()>=deadline)return;
  const state=s.z+'|'+s.r+'|'+s.luck+'|'+s.lucky+'|'+keyIds(s.ids),prev=seen.get(state);
  if(prev!=null&&prev<=s.c)return;seen.set(state,s.c);
  if(all(s.ids,goals)){const full=expandTrail(s);if(accept(full)){cap=s.c-1;if(opts.stopOnAccept)stopped=true;}return;}
  for(let i=0;i<s.ids.length;i++){
   const t=a.exchange(s,i);if(t){stats.carrierFree++;offer(attach(t,s,{ex:i}),next,depth+1);}
  }
  const mask=s.ids.reduce((m,t,i)=>wanted.has(t)?m|1<<i:m,0),masks=new Set([mask]);
  if(mask)masks.add(0);
  if(opts.relayMask){
   const relevant=new Set(s.ids.filter(id=>a.grades[id]===4).map(id=>a.families[id]));
   for(const id of a.preview(s,6))relevant.add(a.families[id]);
   const p=nextNatural(s,Math.max(1,s.z),[]);
   if(p)relevant.add(a.families[a.raw[p]]);
   for(let m=1;m<1<<s.ids.length;m++){
    if(pop(m)>=4)continue;
    const h=hold(s.ids,m);
    if(h.every(id=>wanted.has(id)||a.grades[id]===4||relevant.has(a.families[id])))masks.add(m);
   }
  }
  if(flex) for(let m=mask;m;m=(m-1)&mask)masks.add(m);
  // Preserve an off-target purple that can collide with a later natural
  // purple, but still leave a free slot for the new encounter.
  if(pop(mask)<3)for(let i=0;i<s.ids.length;i++)if(!(mask>>i&1)&&a.grades[s.ids[i]]===4)masks.add(mask|1<<i);
  for(const m of masks){
   const h=hold(s.ids,m),z=s.z,k=z+'|'+s.r+'|'+s.luck+'|'+s.lucky+'|'+keyIds(h);
   if(h.length>=4)continue;
   const old=next.get(k);if(old&&byEffort(old.s,s)<=0)continue;
   // Estimate one more acquisition, then favor distinct actual cursors.
   const g=h.filter(id=>wanted.has(id)).length,p=a.preview(s,8),n=nextNatural(s,Math.max(1,z),h);
   let score=s.c-(opts.goalWeight||1050)*g-(opts.relayMask?h.filter(id=>a.grades[id]===4&&!wanted.has(id)).length*80:0)+Math.min(n?n-s.r:1000,Math.max(0,PITY[Math.max(1,z)]-s.lucky))*0.3*(1+g);
   for(let i=0;i<p.length;i++)if(wanted.has(p[i])&&!h.includes(p[i]))score-=Math.max(0,95-i*10);
   if(targetFuture){
    const q=a.preview(s,16);let tail=0;
    for(const id of goals)if(!h.includes(id)){
     const i=q.indexOf(id),n=targetFuture.get(id)[s.r+1];
     const forced=i<0?850:Math.min(850,45+i*90);
     const natural=n?Math.min(850,(n-s.r)*.22):850;
     tail+=Math.min(forced,natural);
    }
    score+=tail*opts.lookahead;
   }
   next.set(k,{s,m,score});
  }
 }
 function scan(row,z,next){
  const mandatory=hold(row.s.ids,row.m),heldGoals=mandatory.filter(id=>wanted.has(id)).length;let s=row.s,mask=row.m;
  const branched=new Set();let ignoredRewards=0;
  function hit(t){return !t.lucky||count(t)>heldGoals;}
  function branch(s,extra,open=z,steps=near+5){
   const h=hold(s.ids,extra),key=s.r+'|'+s.lucky+'|'+open+'|'+keyIds(h);
   if(stopped||branched.has(key)||pop(extra)>=open)return;branched.add(key);
   let u=s,m=extra;
   // A kept carrier can bridge to the coming natural or forced reward.
   // Try only within the local event window, with the paid state intact.
   for(let j=0;j<steps;j++){
    const t=a.wash(u,m,open);stats.carrierPaid++;
    if(!t||t.c>cap)return;
    u=fast?t:attach(t,u,{mask:m,z:open});m=u.mask;
    if(hit(u)){stats.carrierBranches++;offer(trail(s,u,extra,open,j+1),next);return;}
   }
  }
  for(let j=0;j<=(PITY[4]+2)*(opts.skipEvents?opts.skipEvents+1:1)&&s.w<5000;j++){
   if(stopped||(!(j&15)&&Date.now()>=deadline))return;
   const h=hold(s.ids,mask),n=nextNatural(s,z,h);
   const families=new Set();
   if(n&&n-s.r<=near)families.add(a.families[a.raw[n]]);
   if(s.lucky>=PITY[z]-near){
    const q=a.next(s.luck<0?a.seeds[s.r]:s.luck,z);
    if(q)families.add(a.families[q[0]]);
   }
   if(families.size&&pop(mask)<z-1){
    let carriers=0;
    for(let i=0;i<s.ids.length;i++)if(!(mask>>i&1)&&families.has(a.families[s.ids[i]]))carriers|=1<<i;
    for(let r=carriers;r;r=(r-1)&carriers)if(pop(mask|r)<z)branch(trail(row.s,s,row.m,z,j),mask|r);
   }
   // A short alignment branch near an actual reward can change the
   // first accepted purple, companion lower talent, or next pity residue.
   if(flex && ((n&&n-s.r<=flex)||s.lucky>=PITY[z]-flex)){
    const gm=s.ids.reduce((m,id,i)=>m|(wanted.has(id)&&(mask>>i&1)?1<<i:0),0);
    for(let open=z;open<=4;open++){
     for(let m=0;m<1<<s.ids.length;m++){
      if((m&gm)!==gm||pop(m)>=open||(open===z&&m===mask))continue;
      if(!opts.relayMask&&pop(m)>pop(gm)+1)continue;
      branch(trail(row.s,s,row.m,z,j),m,open,flex+3);
     }
    }
   }
   // Compare a delayed slot opening inside the paid interval, not merely
   // at a reward boundary. All steps remain actual accelerator transitions.
   if(opts.openGap&&j>0&&z<4&&j%opts.openGap===0){
    for(let open=z+1;open<=4;open++)if(pop(mask)<open)
     branch(trail(row.s,s,row.m,z,j),mask,open,PITY[4]+2);
   }
   const t=a.wash(s,mask,z);stats.carrierPaid++;
   if(!t||t.c>cap)return;
   s=fast?t:attach(t,s,{mask,z});mask=s.mask;
   if(hit(s)){
     offer(trail(row.s,s,row.m,z,j+1),next);
     // Do not spend an entire beam round on every discarded purple.
     // The fixed-mask continuation remains a legal paid path.
     if(!opts.skipEvents||count(s)>heldGoals||++ignoredRewards>opts.skipEvents)return;
    }
  }
 }
 for(const s of roots){if(stopped||Date.now()>=deadline||s.c>cap)break;offer(s,groups);}
 let pool=groups;
 for(let round=0;round<(opts.rounds||10)&&pool.size&&!stopped&&Date.now()<deadline;round++){
  const rows=[...pool.values()].sort((a,b)=>a.score-b.score),next=new Map(),quota=new Map(),selected=[];
  // Retain a broad set of exchange cursors. A lower-cost first purple is
  // not necessarily a lower-cost way to the full requested combination.
  for(const row of rows){
   if(selected.length>=width)break;
   const key=row.s.luck+'|'+keyIds(hold(row.s.ids,row.m))+(opts.cursorBin?'|'+Math.floor(row.s.r/opts.cursorBin):''),q=quota.get(key)||0;
   if(q>=(opts.quota||3))continue;quota.set(key,q+1);selected.push(row);
  }

  for(const row of selected){
   if(stopped||Date.now()>=deadline)break;
   for(let z=Math.max(1,row.s.z,pop(row.m)+1);z<=4;z++)scan(row,z,next);
  }
  stats.carrierRounds++;
  pool=next;
 }
}

// Some slot layouts see a natural purple before their first guaranteed
// reward even when a different layout has a genuine first-pity route.
// Explore this as an independent ordinary continuation, not as 도맥법.
function hasEarlyNatural(a){
 if(a.start.luck>=0)return false;
 for(let z=Math.max(1,a.start.z);z<=4;z++){
  let s=a.start;
  for(let j=0;j<=PITY[z]+2;j++){
   const t=a.wash(s,0,z);if(!t)break;s=t;
   if(s.lucky===0){if(s.luck<0)return true;break;}
  }
 }
 return false;
}

// Rebuild only the ordinary prefix of a verified first-pity route. The
// target table is determined by the current route's actual pre-pity
// cursor, not by a saved seed or a character-specific recipe.
// All candidates are replayed by the same native verification gate.
function refineFirstGuaranteePrefix(a,route,goals,talents,deadline,stats,accept){
 const ops=routeOps(route,a,talents);if(!ops)return;
 const rows=linkReference(ops,a);if(!rows)return;
 const i=rows.findIndex((x,j)=>j>0&&x.s.luck>=0&&rows[j-1].s.luck<0);
 if(i<1||rows[i-1].op.ex!=null||rows[i].s.lucky!==0)return;
 const before=rows[i-1].s,after=rows[i].s,Z=after.z,T=before.r;
 if(before.lucky<PITY[Z])return;
 const lower=a.start.c+Math.max(0,PITY[Z]-a.start.lucky)+COST[Z],maxCut=after.c-1;
 if(maxCut<lower)return;
 stats.prefixRefinePaid=stats.prefixRefineStates=stats.prefixRefineMatches=0;
 let improved=false;
 function join(t){
  if(t.r!==after.r||t.luck!==after.luck||t.z!==Z)return;
  stats.prefixRefineMatches++;
  if(t.c>=after.c)return;
  let u=t;
  for(let j=i;j<rows.length-1;j++){
   if((j&63)===0&&Date.now()>=deadline)return;
   const row=rows[j],o=row.op;let t,op;
   if(o.ex!=null){const k=u.ids.indexOf(row.s.ids[o.ex]);if(k<0)return;op={ex:k};t=a.exchange(u,k);}
   else{let mask=0;for(const id of hold(row.s.ids,o.mask)){const k=u.ids.indexOf(id);if(k<0)return;mask|=1<<k;}
    op={mask,z:Math.max(u.z,o.z)};t=a.wash(u,mask,op.z);}
   if(!t||t.c>=route.pills)return;u=attach(t,u,op);
  }
  if(u.c<route.pills&&all(u.ids,goals)&&accept(u))improved=true;
 }
 // A small surplus-cost bound dramatically reduces the number of ordinary
 // prefixes. Widen only when needed and never discard an incumbent route.
 const cuts=[...new Set([Math.min(maxCut,lower+12),Math.min(maxCut,lower+24),maxCut])];
 for(const cut of cuts){
  if(Date.now()>=deadline||improved)break;
  const buckets=Array.from({length:PITY[Z]+4},()=>new Map());
  const key=s=>s.z+'|'+s.r+'|'+keyIds(s.ids);
  function push(t,p,op){
   if(!t||t.luck>=0||(!t.lucky&&t.r!==0)||t.z>Z||t.r>T||t.lucky>PITY[Z]+3)return;
   const need=Math.max(0,PITY[Z]-t.lucky);
   // Minimum cost per accepted ordinary draw is one; with four slots
   // already open each wash adds at least one extra pill per four draws.
   const extra=t.z===4?Math.ceil(need/4):0;
   if(t.c+need+extra+COST[Z]>cut||need>T-t.r)return;
   const b=buckets[t.lucky],k=key(t),old=b.get(k);
   if(old&&old.c<=t.c)return;b.set(k,p?attach(t,p,op):t);
  }
  push(a.start);
  for(let l=a.start.lucky;l<buckets.length&&Date.now()<deadline&&!improved;l++){
   const b=buckets[l],projected=new Set();
   // At fixed raw position, counter, new slot count and held talent
   // order the ordinary transition is independent of unheld contents.
   // Cheapest source first makes this dominance test safe.
   for(const s of [...b.values()].sort(byEffort)){
    if(Date.now()>=deadline||stats.prefixRefineStates>=2600000||improved)break;
    stats.prefixRefineStates++;
    for(let z=Math.max(1,s.z);z<=Z;z++){
     const forced=l>=PITY[z];
     if(forced&&(z!==Z||s.r!==T)||!forced&&s.r>=T)continue;
     for(let mask=0;mask<1<<s.ids.length;mask++){
      const n=pop(mask);if(n>=z)continue;
      const price=COST[z]+(n?2*n-1:0);
      if(s.c+price>cut)continue;
      if(!forced&&s.c+price+Math.max(0,PITY[Z]-l-(z-n))+COST[Z]>cut)continue;
      const sig=s.r+'|'+z+'|'+keyIds(hold(s.ids,mask));if(projected.has(sig))continue;projected.add(sig);
      const t=a.wash(s,mask,z);stats.prefixRefinePaid++;if(!t)continue;
      if(forced){if(t.c<=cut&&t.lucky===0)join(attach(t,s,{mask,z}));}
      else push(t,s,{mask,z});
     }
    }
   }
   b.clear();if(stats.prefixRefineStates>=2600000)break;
  }
 }
}


// Optimize an ordinary paid interval in a same-run native-verified route.
// The relaxed raw/counter DP permits arbitrary held identities; it is
// a lower bound for an interval without natural purple or free exchanges.
// The physical forward beam still uses real transitions, and the entire
// suffix is independently replayed before a candidate can be published.
function refineOrdinaryIntervals(a,route,goals,talents,deadline,stats,accept){
 const ops=routeOps(route,a,talents);if(!ops)return;
 const rows=linkReference(ops,a);if(!rows)return;
 const cap=route.pills-1,end=rows.at(-1).s,INF=65535;
 let improved=false;
 stats.relaxedCells=stats.intervalPaid=stats.intervalStates=stats.intervalJoins=stats.intervalWindows=0;
 // Actual reward/reset boundaries. No exchanges or purple draws inside
 // each selected ordinary interval. Include reference mask changes as
 // additional starts and ends.
 let bounds=[0],win=[];
 for(let i=1;i<rows.length;i++){const p=rows[i-1],s=rows[i].s;if(p.op.ex!=null||s.luck!==p.s.luck||s.lucky<=p.s.lucky||i===rows.length-1){bounds.push(i-1);bounds.push(i);}}
 bounds=[...new Set(bounds)].sort((x,y)=>x-y);
 for(let j=0;j<bounds.length-1;j++){
  const L=bounds[j],R=bounds[j+1],f=rows[L].s,t=rows[R].s;
  if(t.r-f.r<3||t.lucky<=f.lucky||t.luck!==f.luck||R-L<2)continue;
  const d=t.lucky-f.lucky,price=t.c-f.c;
  if(price-d<32)continue;
  win.push({L,R,d,price,gap:price-d});
  // Short alignment windows around actual lock changes, not just the full
  // interval. The larger interval also permits replacing the long lock.
  let p=L;
  for(let i=L+1;i<R;i++)if(rows[i].op?.mask!==rows[i-1].op?.mask||rows[i].op?.z!==rows[i-1].op?.z){
   const last=rows[p].s,s=rows[i].s,dl=s.lucky-last.lucky,pc=s.c-last.c;
   if(s.r-last.r>=3&&dl>0&&pc-dl>=32)win.push({L:p,R:i,d:dl,price:pc,gap:pc-dl});
   p=i;
  }
 }
 win.sort((x,y)=>y.gap-x.gap||y.price-x.price);

 function splice(s,R){
  const e=rows[R].s;if(s.r!==e.r||s.luck!==e.luck||s.lucky!==e.lucky||s.c+end.c-e.c>cap)return false;
  let u=s;
  for(let i=R;i<rows.length-1;i++){
   const q=rows[i],o=q.op;let t,op;
   if(o.ex!=null){const k=u.ids.indexOf(q.s.ids[o.ex]);if(k<0)return false;op={ex:k};t=a.exchange(u,k);}
   else{let mask=0;for(const id of hold(q.s.ids,o.mask)){const k=u.ids.indexOf(id);if(k<0)return false;mask|=1<<k;}op={mask,z:Math.max(u.z,o.z)};t=a.wash(u,mask,op.z);}
   if(!t||t.c>cap)return false;u=attach(t,u,op);
  }
  if(all(u.ids,goals)){stats.intervalJoins++;const ok=accept(u);if(ok)improved=true;return ok;}return false;
 }
 function search(W,until){
  const {L,R,d,price}=W,s0=rows[L].s,s1=rows[R].s,A=s0.r,B=s1.r,N=B-A+1,sz=Math.max(1,s0.z),Z=s1.z,Q=d+1;
  if(Z<sz||N*Q*(Z-sz+1)>10000000||price<=0)return;
  const must=R===rows.length-1?goals:rows[R].op.ex!=null?[rows[R].s.ids[rows[R].op.ex]]:hold(s1.ids,rows[R].op.mask);
  const keep=must.filter(id=>a.grades[id]===4&&s0.ids.includes(id));
  if(must.some(id=>a.grades[id]===4&&!s0.ids.includes(id)))return;
  const M=Z-sz+1,arr=Array.from({length:M},()=>new Uint16Array(N*Q).fill(INF));
  const ends=Array.from({length:M},()=>new Int32Array(N*4).fill(-1));
  // Relaxed transition endpoints: at most z distinct eligible talents
  // may be visited while accepting z-h. Permit any held identities.
  // For no-purple intervals this is a superset of physical transitions.
  for(let z=sz;z<=Z;z++){const ar=ends[z-sz];for(let r=A;r<B;r++){let q=0,seen=[];for(let p=r+1;p<=B&&q<z;p++){
   const id=a.raw[p];if(!a.allow[z][id]||seen.includes(id))continue;
   seen.push(id);ar[(r-A)*4+q++]=p-A;
  }}}
  for(let z=sz;z<=Z;z++)arr[z-sz][(N-1)*Q]=0;
  for(let r=N-2;r>=0;r--){
   if((r&31)===0&&Date.now()>=until)return;
   for(let z=Z;z>=sz;z--){
    const ar=arr[z-sz],off=r*Q;
    for(let q=1;q<=d;q++){
     let v=INF;
     for(let open=z;open<=Z;open++){
      const dest=arr[open-sz],e=ends[open-sz];
      for(let h=keep.length;h<open;h++){
       const n=open-h;if(n>q)continue;
       const cost=COST[open]+(h?2*h-1:0);
       for(let k=n-1;k<open;k++){
        const p=e[r*4+k];if(p<0)break;
        const v2=dest[p*Q+q-n];if(v2!==INF&&cost+v2<v)v=cost+v2;
       }
      }
     }
     ar[off+q]=v;
    }
   }
   stats.relaxedCells+=Q*M;
  }
  const lower=arr[0][d];
  if(lower===INF||lower>=price)return;
  stats.intervalWindows++;
 
  const maxCost=s1.c-(route.pills-cap);
  if(maxCost<s0.c+lower)return;
  const widths=360;
  let found=false;
  const cuts=[...new Set([Math.min(maxCost,s0.c+lower+Math.max(5,Math.floor((price-lower)*.35))),Math.min(maxCost,s0.c+lower+Math.max(15,Math.floor((price-lower)*.7))),maxCost])];

  for(const cut of cuts){
   if(Date.now()>=until||found)break;
   const buckets=new Array(N);
   const bound=s=>{const n=s1.lucky-s.lucky;if(n<0||n>d||s.r<A||s.r>B||s.z>Z)return INF;
    return arr[Math.max(sz,s.z)-sz][(s.r-A)*Q+n];};
   const key=s=>s.z+'|'+s.lucky+'|'+keyIds(s.ids);
   const push=(t,p,op)=>{
    if(!t||t.luck!==s0.luck||t.r>B||t.lucky<s0.lucky||t.lucky>s1.lucky||keep.some(id=>!t.ids.includes(id)))return;
    const lo=bound(t);if(lo===INF||t.c+lo>cut)return;
    let b=buckets[t.r-A];if(!b)b=buckets[t.r-A]=new Map();
    const k=key(t),old=b.get(k);if(old&&old.c<=t.c)return;
    b.set(k,p?attach(t,p,op):t);
   };
   push(s0);
   let completed=0,maxBucket=0;
   for(let r=A;r<=B&&Date.now()<until&&!found&&stats.intervalStates<800000;r++){
    const b=buckets[r-A];if(!b)continue;
    maxBucket=Math.max(maxBucket,b.size);
    // More diversity across accepted counter and actual held shapes.
    const score=t=>t.c+bound(t)+(r===B?0:must.filter(x=>!t.ids.includes(x)).length*.03);
    const list=[...b.values()].sort((x,y)=>score(x)-score(y)||x.c-y.c),sel=[],quota=new Map();
    for(const t of list){
     if(sel.length>=widths)break;
     const k=t.z+'|'+t.lucky+'|'+keyIds(t.ids.filter(x=>must.includes(x))),n=quota.get(k)||0;
     if(n>=Math.max(3,Math.ceil(widths/10)))continue;quota.set(k,n+1);sel.push(t);
    }
    const seen=new Map();
    for(const t of sel){
     if(Date.now()>=until||stats.intervalStates>=800000)break;stats.intervalStates++;
     if(r===B){if(t.lucky===s1.lucky&&must.every(x=>t.ids.includes(x))){if(splice(t,R)){found=true;break;}}continue;}
     for(let z=Math.max(1,t.z);z<=Z;z++){
      if(t.lucky>=PITY[z])continue;
      for(let mask=0;mask<1<<t.ids.length;mask++){
       const h=hold(t.ids,mask),n=h.length;if(n>=z||keep.some(id=>!h.includes(id)))continue;
       const k=z+'|'+t.lucky+'|'+keyIds(h),old=seen.get(k);
       if(old!=null&&old<=t.c)continue;seen.set(k,t.c);
       const v=a.wash(t,mask,z);stats.intervalPaid++;
       if(v&&v.lucky===t.lucky+z-n)push(v,t,{mask,z});
      }
     }
    }
    completed=r-A;buckets[r-A]=null;
   }

  }
 }
 for(const W of win){if(Date.now()>=deadline||improved||stats.intervalStates>=800000)break;search(W,deadline);}

}

// Allow natural purples and different pity residue inside an unchanged
// reward-table corridor. The loose endpoint bound admits arbitrary held
// identities and extra discarded purple draws. Every emitted path is
// physically replayed through the same verified suffix.
function refineSameTableCorridors(a,route,goals,talents,deadline,stats,accept,opts={}){
 const ops=routeOps(route,a,talents);if(!ops)return;
 const rows=linkReference(ops,a);if(!rows)return;
 const cap=route.pills-1,end=rows.at(-1).s,INF=65535;
 let improved=false;
 stats.relaxedCells=stats.intervalPaid=stats.intervalStates=stats.intervalJoins=stats.intervalWindows=0;
 let points=new Set([0,rows.length-1]),major=new Set([0,rows.length-1]),win=[];
 for(let i=1;i<rows.length;i++){
  const p=rows[i-1],q=rows[i];
  if(p.op.ex!=null||q.op?.ex!=null||q.s.luck!==p.s.luck){points.add(i-1);points.add(i);major.add(i-1);major.add(i);}
  if(q.s.lucky<=p.s.lucky||q.op?.z!==p.op.z||q.op?.mask!==p.op.mask){points.add(i-1);points.add(i);}
 }
 const ps=[...points].sort((a,b)=>a-b),maj=[...major].sort((a,b)=>a-b);
 const windows=new Map();
 function add(L,R){
  const f=rows[L].s,t=rows[R].s;if(t.r-f.r<4||t.luck!==f.luck||R-L<2||t.c-f.c<4)return;
  if(rows.slice(L,R).some(q=>q.op.ex!=null))return;
  const cost=t.c-f.c,dr=t.r-f.r;
  const key=L+'|'+R;if(!windows.has(key))windows.set(key,{L,R,price:cost,dr,gap:cost-dr/4});
 }
 for(let j=0;j<maj.length-1;j++)add(maj[j],maj[j+1]);
 for(let i=0;i<ps.length-1;i++)for(const stride of [1,3,6,12])if(i+stride<ps.length)add(ps[i],ps[i+stride]);
 const shortRank=w=>{
  if(w.dr>256)return 3;
  const beginsWithNewTable=w.L>0&&rows[w.L].s.luck!==rows[w.L-1].s.luck&&rows[w.L].s.luck>=0;
  const endsWithExchange=rows[w.R].op?.ex!=null||rows[w.R+1]?.op?.ex!=null;
  return beginsWithNewTable&&endsWithExchange?0:endsWithExchange?1:2;
 };
 win=[...windows.values()].sort((x,y)=>opts.shortFirst?(shortRank(x)-shortRank(y)||y.gap-x.gap):opts.prefixFirst?((x.L===0?0:1)-(y.L===0?0:1)||(x.L===0&&y.L===0?y.R-x.R:y.gap-x.gap)):y.gap-x.gap);

 function splice(s,R){
  const e=rows[R].s;if(s.r!==e.r||s.luck!==e.luck||s.c+end.c-e.c>cap)return false;
  let u=s;
  const first=rows[R].op;if(first&&first.ex==null&&((u.lucky>=PITY[first.z])!==(e.lucky>=PITY[first.z])))return false;
  for(let i=R;i<rows.length-1;i++){
   const q=rows[i],o=q.op;let t,op;
   if(o.ex!=null){const k=u.ids.indexOf(q.s.ids[o.ex]);if(k<0)return false;op={ex:k};t=a.exchange(u,k);}
   else{let mask=0;for(const id of hold(q.s.ids,o.mask)){const k=u.ids.indexOf(id);if(k<0)return false;mask|=1<<k;}op={mask,z:Math.max(u.z,o.z)};t=a.wash(u,mask,op.z);}
   if(!t||t.c>cap)return false;u=attach(t,u,op);
  }
  if(all(u.ids,goals)){stats.intervalJoins++;const ok=accept(u);if(ok)improved=true;return ok;}return false;
 }
 function search(W,until){
  const {L,R,price}=W,s0=rows[L].s,s1=rows[R].s,A=s0.r,B=s1.r,N=B-A+1,sz=Math.max(1,s0.z),Z=s1.z;
  if(Z<sz||N>10000)return;
  const must=R===rows.length-1?goals:rows[R].op.ex!=null?[rows[R].s.ids[rows[R].op.ex]]:hold(s1.ids,rows[R].op.mask);
  const last=new Map(must.map(x=>[x,-1]));
  for(let r=A+1;r<=B;r++)if(last.has(a.raw[r]))last.set(a.raw[r],r);
  const keep=must.filter(x=>s0.ids.includes(x)&&last.get(x)<0&&a.grades[x]===4);
  if(must.some(x=>!s0.ids.includes(x)&&last.get(x)<0))return;
  const M=Z-sz+1,arr=Array.from({length:M},()=>new Uint16Array(N).fill(INF));
  const minEnds=Array.from({length:M},()=>new Int32Array(N*4).fill(-1));
  const maxEnds=Array.from({length:M},()=>new Int32Array(N).fill(-1));
  for(let z=sz;z<=Z;z++)for(let r=A;r<B;r++){
   if((r&31)===0&&Date.now()>=until)return;
   let all=[],ordinary=[];
   for(let p=r+1;p<=B;p++){
    const id=a.raw[p];if(!a.allow[z][id])continue;
    if(all.length<z&&!all.includes(id)){all.push(id);minEnds[z-sz][(r-A)*4+all.length-1]=p-A;}
    if(a.grades[id]!==4&&!ordinary.includes(id))ordinary.push(id);
    if(ordinary.length===z){maxEnds[z-sz][r-A]=p-A;break;}
   }
   if(maxEnds[z-sz][r-A]<0)maxEnds[z-sz][r-A]=N-1;
  }
  for(let z=sz;z<=Z;z++)arr[z-sz][N-1]=0;
  for(let r=N-2;r>=0;r--){
   if((r&31)===0&&Date.now()>=until)return;
   for(let z=Z;z>=sz;z--){
    let v=INF;
    for(let open=z;open<=Z;open++){
     const dest=arr[open-sz],mins=minEnds[open-sz],max=maxEnds[open-sz][r];
     for(let h=keep.length;h<open;h++){
      const n=open-h,cost=COST[open]+(h?2*h-1:0),min=mins[r*4+n-1];if(min<0)continue;
      for(let p=min;p<=max;p++){const id=a.raw[p+A];if(!a.allow[open][id])continue;const val=dest[p];if(val!==INF&&cost+val<v)v=cost+val;}
     }
    }arr[z-sz][r]=v;
   }stats.relaxedCells+=M;
  }
  const lower=arr[0][0],maxCost=s1.c-(route.pills-cap);if(lower===INF||s0.c+lower>maxCost)return;
  stats.intervalWindows++;
  const width=opts.width||240,maxStates=opts.maxStates||450000;let found=false;
  const cut=maxCost,buckets=new Array(N),rankW=opts.rankW??45;
  const bound=t=>t.r>=A&&t.r<=B&&t.z<=Z?arr[Math.max(sz,t.z)-sz][t.r-A]:INF;
  function key(t){return t.z+'|'+t.lucky+'|'+keyIds(t.ids);}
  function push(t,p,op){
   if(!t||t.r>B||t.luck!==s0.luck||t.c+bound(t)>cut||keep.some(id=>!t.ids.includes(id)))return;
   if(must.some(id=>!t.ids.includes(id)&&last.get(id)<=t.r))return;
   const b=buckets[t.r-A]||(buckets[t.r-A]=new Map()),k=key(t),old=b.get(k);if(old&&old.c<=t.c)return;
   b.set(k,p?attach(t,p,op):t);
  }
  push(s0);
  let reached=0,peak=0;
  for(let r=A;r<=B&&Date.now()<until&&!found&&stats.intervalStates<maxStates;r++){
   const b=buckets[r-A];if(!b)continue;peak=Math.max(peak,b.size);
   const rank=t=>t.c+bound(t)+must.filter(x=>!t.ids.includes(x)).length*rankW;
   const list=[...b.values()].sort((x,y)=>rank(x)-rank(y)||x.c-y.c),sel=[],quota=new Map();
   for(const t of list){
    if(sel.length>=width)break;
    const k=t.z+'|'+Math.floor(t.lucky/(opts.bin||8))+'|'+keyIds(t.ids.filter(x=>must.includes(x))),n=quota.get(k)||0;
    if(n>=Math.max(4,Math.ceil(width/12)))continue;quota.set(k,n+1);sel.push(t);
   }
   const seen=new Map();
   for(const t of sel){
    if(Date.now()>=until||stats.intervalStates>=maxStates)break;stats.intervalStates++;
    if(r===B){if(must.every(x=>t.ids.includes(x))&&splice(t,R)){found=true;break;}continue;}
    for(let open=Math.max(1,t.z);open<=Z;open++){
     if(t.lucky>=PITY[open])continue;
     for(let mask=0;mask<1<<t.ids.length;mask++){
      const h=hold(t.ids,mask);if(h.length>=open||keep.some(id=>!h.includes(id)))continue;
      const k=open+'|'+t.lucky+'|'+keyIds(h),old=seen.get(k);if(old!=null&&old<=t.c)continue;seen.set(k,t.c);
      const v=a.wash(t,mask,open);stats.intervalPaid++;if(v&&v.r>r)push(v,t,{mask,z:open});
     }
    }
   }
   reached=r-A;buckets[r-A]=null;
  }
  
 }
 for(const W of win){if(Date.now()>=deadline||improved||stats.intervalStates>=(opts.maxStates||450000))break;search(W,deadline);}

}

// Joint reward-table and raw-cursor refinement. Enumerate the actual
// intermediate table states between two current-route reward boundaries,
// including those skipped by a duplicate or previous slot filter. Permit
// both paid pity draws and free collision exchanges; verify the entire
// rejoined route using the native engine. This beam is not a minimum proof.
function refineTableBridges(a,route,goals,talents,deadline,stats,accept,opts={}){
 const ops=routeOps(route,a,talents);if(!ops)return;
 const rows=linkReference(ops,a);if(!rows)return;
 const INF=65535,cap=route.pills-1;
 const ik=keyIds;
 const gb=(s,G)=>G.reduce((k,x,i)=>k|(s.ids.includes(x)?1<<i:0),0);
 const end=rows.at(-1).s;
 let improved=false;
 stats.bridgePaid=stats.bridgeFree=stats.bridgeStates=stats.bridgeWindows=stats.bridgeJoins=0;
 const majors=new Set([0,rows.length-1]),points=new Set(majors);
 for(let i=1;i<rows.length;i++){
  const p=rows[i-1],q=rows[i];
  if(q.s.luck!==p.s.luck){majors.add(i);majors.add(i-1);points.add(i);points.add(i-1);}
  if(q.s.lucky===0||p.op.ex!=null||q.op?.ex!=null||p.op.z!==q.op?.z||ik(hold(p.s.ids,p.op.mask||0))!==ik(hold(q.s.ids,q.op?.mask||0))){points.add(i);points.add(i-1);}
 }
 const P=[...points].sort((x,y)=>x-y),M=[...majors].sort((x,y)=>x-y),ww=new Map();
 function add(L,R){const f=rows[L].s,t=rows[R].s;if(t.r-f.r<4||t.c-f.c<5||f.luck===t.luck||f.luck<0)return;
  if(t.r-f.r>4500)return;ww.set(L+'|'+R,{L,R,dr:t.r-f.r,price:t.c-f.c,final:R===rows.length-1});
 }
 for(let i=0;i<M.length;i++)for(const stride of [1,2,3,5,8])if(i+stride<M.length)add(M[i],M[i+stride]);
 for(let i=0;i<P.length;i++)for(const stride of [2,4,7,11,16])if(i+stride<P.length)add(P[i],P[i+stride]);
 for(const L of M)add(L,rows.length-1);
 let wins=[...ww.values()].sort((x,y)=>opts.order==='final'?(Number(y.final)-Number(x.final)||x.dr-y.dr):opts.order==='short'||!opts.order?(x.dr-y.dr):((x.dr<=100?0:x.dr<=400?1:x.dr<=1500?2:3)-(y.dr<=100?0:y.dr<=400?1:y.dr<=1500?2:3)||y.price-x.price));

 function splice(s,R){const e=rows[R].s;if(s.r!==e.r||s.luck!==e.luck||s.z>e.z||s.c+end.c-e.c>cap)return false;
  let u=s;
  for(let i=R;i<rows.length-1;i++){
   const q=rows[i],o=q.op;let v,op;
   if(o.ex!=null){const k=u.ids.indexOf(q.s.ids[o.ex]);if(k<0)return false;op={ex:k};v=a.exchange(u,k);}
   else{let mask=0;for(const id of hold(q.s.ids,o.mask)){const k=u.ids.indexOf(id);if(k<0)return false;mask|=1<<k;}op={mask,z:Math.max(u.z,o.z)};v=a.wash(u,mask,op.z);}
   if(!v||v.c>cap)return false;u=attach(v,u,op);
  }
  if(goals.every(x=>u.ids.includes(x))){stats.bridgeJoins++;if(accept(u)){improved=true;return true;}}return false;
 }
 function run(W,until){
  const {L,R}=W,f=rows[L].s,e=rows[R].s,A=f.r,B=e.r,N=B-A+1,Z=e.z,sz=Math.max(1,f.z),cut=e.c-(route.pills-cap);
  // Build a table-order dictionary including states skipped by reference draws.
  const idx=new Map([[f.luck,0]]),tt=[];let luck=f.luck;
  for(let i=1;i<=128&&luck!==e.luck;i++){const v=a.next(luck,4);if(!v||idx.has(v[1]))return false;tt.push(v[0]);luck=v[1];idx.set(luck,i);}
  if(luck!==e.luck)return false;
  
  // Final windows may reach the goals by advancing beyond the old table.
  if(W.final)for(let i=0;i<(opts.extra??5);i++){const v=a.next(luck,4);if(!v||idx.has(v[1]))break;tt.push(v[0]);luck=v[1];idx.set(luck,idx.size);}
  const must=W.final?goals:rows[R].op.ex!=null?[rows[R].s.ids[rows[R].op.ex]]:hold(e.ids,rows[R].op.mask);
  const last=new Map(must.map(x=>[x,-1]));for(let r=A+1;r<=B;r++)if(last.has(a.raw[r]))last.set(a.raw[r],r);
  const future=new Map();tt.forEach((x,i)=>future.set(x,i+1));
  const keep=must.filter(x=>f.ids.includes(x)&&last.get(x)<0&&!future.has(x));
  // Relaxed remaining raw movement bound, allowing abstract lock IDs and table draws.
  const D=Array.from({length:Z+1},()=>new Uint16Array(N).fill(INF));for(let z=sz;z<=Z;z++)D[z][N-1]=0;
  const mins=Array.from({length:Z+1},()=>new Int32Array(N*4).fill(-1)),maxs=Array.from({length:Z+1},()=>new Int32Array(N).fill(-1));
  for(let z=sz;z<=Z;z++)for(let r=A;r<B;r++){
   if((r&63)===0&&Date.now()>=until)return false;
   let ids=[],ordinary=[];for(let p=r+1;p<=B;p++){const id=a.raw[p];if(!a.allow[z][id])continue;
    if(ids.length<z&&!ids.includes(id)){ids.push(id);mins[z][(r-A)*4+ids.length-1]=p-A;}
    if(a.grades[id]!==4&&!ordinary.includes(id))ordinary.push(id);if(ordinary.length===z){maxs[z][r-A]=p-A;break;}}
   if(maxs[z][r-A]<0)maxs[z][r-A]=N-1;
  }
  for(let r=N-2;r>=0;r--){if((r&63)===0&&Date.now()>=until)return false;for(let z=Z;z>=sz;z--){
   let v=INF;
   for(let open=z;open<=Z;open++)for(let h=keep.length;h<open;h++){const n=open-h,cost=COST[open]+(h?2*h-1:0);
    // Pity supplies one purple, reducing required raw draws by one.
    const lo=n===1?r+1:mins[open][r*4+n-2],hi=maxs[open][r];if(lo<0)continue;
    for(let p=lo;p<=hi;p++){if(!a.allow[open][a.raw[p+A]])continue;const val=D[open][p];if(cost+val<v)v=cost+val;}
   }D[z][r]=v;
  }}
  const width=opts.width||256,bin=opts.bin||8,per=opts.quota||Math.max(4,Math.ceil(width/24)),buckets=new Array(N);
  const key=s=>s.z+'|'+s.luck+'|'+s.lucky+'|'+ik(s.ids);
  const bound=s=>W.final?0:D[Math.max(sz,s.z)][s.r-A];
  const eligible=s=>s&&s.r<=B&&s.r>=A&&s.z<=Z&&idx.has(s.luck)&&s.c+bound(s)<=cut&&keep.every(x=>s.ids.includes(x))&&must.every(x=>s.ids.includes(x)||last.get(x)>s.r||(future.get(x)||0)>idx.get(s.luck));
  const push=(t,p,op)=>{if(!eligible(t))return null;const b=buckets[t.r-A]||(buckets[t.r-A]=new Map()),k=key(t),old=b.get(k);if(old&&old.c<=t.c)return null;const q=p?attach(t,p,op):t;b.set(k,q);return q;};
  const expected=new Int16Array(N),cur=new Int16Array(N);let j=L;
  for(let r=A;r<=B;r++){while(j<R&&rows[j+1].s.r<=r)j++;expected[r-A]=idx.get(rows[j].s.luck)||0;cur[r-A]=rows[j].s.lucky;}
  const rel=(n,x)=>n-idx.get(x.luck);
  const rank=(s,p)=>s.c+bound(s)+(opts.miss??32)*must.filter(x=>!s.ids.includes(x)).length+(opts.goal??10)*goals.filter(x=>!s.ids.includes(x)).length+(opts.table??20)*Math.max(0,rel(expected[p],s))-(opts.ahead??4)*Math.max(0,-rel(expected[p],s))+(opts.pity??0.015)*Math.abs(s.lucky-cur[p]);
  push(f);

  for(let r=A;r<=B&&Date.now()<until&&stats.bridgeStates<(opts.maxStates||950000);r++){
   const b=buckets[r-A];if(!b)continue;
   const p=r-A,list=[...b.values()].sort((x,y)=>rank(x,p)-rank(y,p)||x.c-y.c),q=[],quota=new Map(),seen=new Map(),projected=new Map();
   // Stratify by actual table cursor and required goals, not just raw cursor.
   for(const s of list){if(q.length>=width)break;const k=s.z+'|'+idx.get(s.luck)+'|'+Math.floor(s.lucky/bin)+'|'+gb(s,must);let n=quota.get(k)||0;if(n>=per)continue;quota.set(k,n+1);q.push(s);}
   for(let i=0;i<q.length&&i<width*4&&Date.now()<until&&stats.bridgeStates<(opts.maxStates||950000);i++){
    const s=q[i],k=key(s),old=seen.get(k);if(old!=null&&old<=s.c)continue;seen.set(k,s.c);stats.bridgeStates++;
    if(goals.every(x=>s.ids.includes(x))&&accept(s)){improved=true;return true;}
    if(r===B&&s.luck===e.luck&&must.every(x=>s.ids.includes(x))&&splice(s,R))return true;
    for(let j=0;j<s.ids.length;j++){const t=a.exchange(s,j);stats.bridgeFree++;const v=push(t,s,{ex:j});if(v)q.push(v);}
    if(r===B&&s.lucky<PITY[s.z]||s.c>=cut)continue;
    for(let z=Math.max(1,s.z);z<=Z;z++)for(let mask=0;mask<1<<s.ids.length;mask++){
     const h=hold(s.ids,mask);if(h.length>=z||keep.some(x=>!h.includes(x)))continue;
     const k=z+'|'+s.luck+'|'+s.lucky+'|'+ik(h),old=projected.get(k);if(old!=null&&old<=s.c)continue;projected.set(k,s.c);
     const t=a.wash(s,mask,z);stats.bridgePaid++;const v=push(t,s,{mask,z});if(v&&v.r===r)q.push(v);
    }
   }
   buckets[p]=null;
  }
  
  return false;
 }
 for(const W of wins){if(Date.now()>=deadline||improved||stats.bridgeStates>=(opts.maxStates||950000))break;stats.bridgeWindows++;run(W,Math.min(deadline,Date.now()+(opts.windowMs||6500)));}
}

// Direct opening cohorts keep each legal initial slot count independent.
// A natural purple at a larger slot count must not prevent a genuine first
// pity at a smaller slot count from competing. These are normal unlocked
// washes, not saved paths or forced reward-table overrides.
function openingTableCohorts(a,goals,deadline,cap,stats,accept,opts={}){
 if(a.start.luck>=0)return;
 let best=null;
 const valid=(x)=>{if(x.c>cap)return false;const ok=accept(x);if(ok){cap=x.c-1;best=x.c;}return ok;};
 for(let z=Math.max(opts.startZ||1,a.start.z);z<=4&&Date.now()<deadline;z++){
  let s=a.start,root=null;
  for(let j=0;j<=PITY[4]*3+3&&s.c<=Math.min(cap,4000);j++){
   if((j&31)===0&&Date.now()>=deadline)break;
   // Continue past any ordinary natural purple; only an actual table
   // initialization is a root.
   const t=a.wash(s,0,z);stats.openingTablePaid=(stats.openingTablePaid||0)+1;
   if(!t||t.c>cap)break;s=attach(t,s,{mask:0,z});
   if(s.luck>=0){root=s;break;}
  }
  if(!root)continue;
  stats.openingTableRoots=(stats.openingTableRoots||0)+1;
  const until=Math.min(deadline,Date.now()+(opts.shardMs||10000));
  directFirstGuarantee(a,[root],goals,Math.min(until,Date.now()+700),cap,stats,valid,4);
  carrierFirstGuarantee(a,[root],goals,until,cap,stats,valid,
   opts.carrierOptions||{width:1600,goalWeight:1250,near:14,quota:12,fast:true,relayMask:true,lookahead:1.1,openGap:32,flex:3,skipEvents:2,cursorBin:90,rounds:16,stopOnAccept:true});
  if(best!=null&&opts.stopOnHit!==false)break;
 }
 return best;
}

// Separate ordinary-draw counter layers. Project locks before deduplicating,
// retaining alternative raw-stream positions for each actual pity counter.
// Compact path arena avoids retaining millions of full parent objects.
function counterTableRoots(a,goals,deadline,cap,stats,opts={}){
 const s0=a.start,first=Math.max(1,s0.z);
 if(s0.luck>=0||s0.ex||s0.ids.some(id=>a.grades[id]===4))return [];
 const quota=opts.quota||3,rawMax=Math.min(a.ord[a.limit],opts.rawMax||1200),costMax=Math.min(cap,opts.costMax||1400);
 const layers=Array.from({length:905},()=>new Map()),roots=new Map();
 const block=1<<19,pathPar=[],pathOp=[];let count=0;
 function pushPath(parent,op){
  const i=count++,b=i>>>19,j=i&(block-1);
  if(!pathPar[b]){pathPar[b]=new Int32Array(block);pathOp[b]=new Uint8Array(block);}
  pathPar[b][j]=parent;pathOp[b][j]=op;return i;
 }
 const rootRank=s=>{const pv=a.preview(s,12);let rank=s.c;
  for(const id of goals)if(!s.ids.includes(id)){const j=pv.indexOf(id);rank+=(j<0?1000:120*j)-50;}return rank;
 };
 const offer=(s,par)=>{
  if(s.c>costMax||s.luck>=0||a.pos(s)>rawMax||s.lucky>903)return;
  const b=layers[s.lucky];
  for(let mask=0;mask<1<<s.ids.length;mask++){
   const h=hold(s.ids,mask);if(h.length>=4)continue;
   for(let z=Math.max(first,s.z,h.length+1);z<=4;z++){
    if(s.c+Math.max(0,PITY[z]-s.lucky)+COST[z]>costMax)continue;
    const key=(z*512**3+keyIds(h))*32768+s.r,old=b.get(key);
    if(old&&old.c<=s.c)continue;
    b.set(key,{r:s.r,z,ids:h,c:s.c,lucky:s.lucky,luck:-1,w:s.w,ex:s.ex,mask:(1<<h.length)-1,par,lock:mask});
   }
  }
 };
 offer(s0,-1);
 for(let l=s0.lucky;l<layers.length&&Date.now()<deadline;l++){
  const b=layers[l];if(!b.size)continue;
  const rows=[...b.values()].sort((x,y)=>x.c-y.c||x.ids.length-y.ids.length);b.clear();
  const qs=new Map();
  for(let i=0;i<rows.length;i++){
   if((i&1023)===0&&Date.now()>=deadline)break;
   const h=rows[i],k=(h.z*32768+h.r)*4+h.ids.length,n=qs.get(k)||0;
   if(n>=quota)continue;qs.set(k,n+1);
   stats.counterTablePaid=(stats.counterTablePaid||0)+1;
   const t=a.wash(h,h.mask,h.z);
   if(!t||t.c>costMax||a.pos(t)>rawMax||t.luck<0&&!t.lucky)continue;
   const par=pushPath(h.par,(h.z<<4)|h.lock);
   if(t.luck>=0){
    const key=t.luck+'|'+t.z+'|'+goals.filter(id=>t.ids.includes(id)).join(),rank=rootRank(t),old=roots.get(key);
    if(!old||rank<old.rank||rank===old.rank&&t.c<old.s.c)roots.set(key,{s:t,par,rank});
   }else offer(t,par);
  }
 }
 const ranked=[...roots.values()].sort((x,y)=>x.rank-y.rank||x.s.c-y.s.c),result=[],seen=new Set();
 stats.counterTableRoots=ranked.length;
 for(const x of ranked){
  if(result.length>=(opts.limit||24)||seen.has(x.s.luck))continue;
  const ops=[];for(let i=x.par;i>=0;i=pathPar[i>>>19][i&(block-1)])ops.push(pathOp[i>>>19][i&(block-1)]);
  let s=s0;
  for(let i=ops.length-1;i>=0;i--){const op=ops[i],z=op>>4,mask=op&15,t=a.wash(s,mask,z);if(!t){s=null;break;}s=attach(t,s,{mask,z});}
  if(!s||s.c!==x.s.c||s.r!==x.s.r||s.luck!==x.s.luck||s.ids.join()!==x.s.ids.join())continue;
  seen.add(s.luck);result.push(s);
 }
 return result;
}
function counterTableContinuation(a,goals,deadline,cap,stats,accept,opts={}){
 const start=Date.now(),roots=counterTableRoots(a,goals,Math.min(deadline,start+(opts.rootMs||30000)),cap,stats,opts);
 stats.counterTableSelected=roots.length;
 for(const t of roots){
  if(Date.now()>=deadline||cap<=0)break;
  const finish=Math.min(deadline,Date.now()+4600);
  const acceptLower=s=>{if(s.c>cap)return false;const yes=accept(s);if(yes)cap=s.c-1;return yes;};
  directFirstGuarantee(a,[t],goals,Math.min(finish,Date.now()+600),cap,stats,acceptLower,4);
  carrierFirstGuarantee(a,[t],goals,finish,cap,stats,acceptLower,{width:1200,goalWeight:980,near:18,quota:15,fast:true,relayMask:true,lookahead:1.15,openGap:28,flex:4,skipEvents:3,cursorBin:80,rounds:24});
 }
}

// Search a short group of natural purple events ending in two distinct
// targets. A prior exchange may advance the reward table even when its
// result is discarded. Every retained slot is obtained by a real wash.
function clusteredPurpleFinish(a,goals,deadline,cap,stats,accept){
 if(Date.now()>=deadline||a.start.z>3||a.start.luck>=0||goals.length!==4||goals.some(id=>a.grades[id]!==4))return;
 const wanted=new Set(goals),events=[],plans=[],families=new Set();
 for(let i=0;i<a.allow[4].length;i++)if(a.allow[4][i]&&a.grades[i]!==4)families.add(a.families[i]);
 const limit=Math.min(a.ord[a.limit],Math.floor(Math.min(cap,11000)*1.14));
 for(let p=1;p<=limit;p++){
  const id=a.raw[a.at[p]];if(a.grades[id]!==4)continue;events.push({p,id});
  if(events.length<4||!wanted.has(id))continue;
  const [u,v,w,t]=events.slice(-4);
  if(!wanted.has(w.id)||w.id===t.id||!families.has(a.families[u.id])||!families.has(a.families[v.id]))continue;
  // Ranking approximation only. Costs always come from the physical replay.
  const estimate=u.p*.94+(v.p-u.p)*1.85+(w.p-v.p)*3.7+(t.p-w.p)*9.3;
  if(estimate<cap)plans.push({u,v,w,t,estimate});
 }
 if(!plans.length)return;
 stats.clusterPlans=plans.length;stats.clusterPaid=0;
 const expired=()=>Date.now()>=deadline;
 const wash=(s,mask,z)=>{stats.clusterPaid++;const y=a.wash(s,mask,z);return y&&y.c<=cap?attach(y,s,{mask,z}):null;};
 const swap=(s,i)=>{const y=a.exchange(s,i);return y?attach(y,s,{ex:i}):null;};
 const roots=new Map(),first=Math.max(1,a.start.z);
 // Switch from a cheaper opening to three slots at different points.
 // Small lock changes near the guarantee vary which natural draws are skipped.
 const entry=new Map(),lastStart=Math.min(2200,Math.max(...plans.map(p=>p.u.p)));
 for(let z=first;z<=3&&!expired();z++){
  let s=a.start;
  for(let i=0;s&&i<=420&&s.luck<0;i++){
   if(i%3===0||z===3){
    let q=s;
    while(q&&q.luck<0&&q.lucky<PITY[3]-105&&a.pos(q)<lastStart)q=wash(q,0,3);
    if(q&&q.z===3&&q.luck<0&&q.lucky>=PITY[3]-105){
     const key=q.r*1024+q.lucky,prior=entry.get(key);if(!prior||prior.c>q.c)entry.set(key,q);
    }
   }
   if(z===3||expired())break;s=wash(s,0,z);
  }
 }
 // Keep the cheapest physical prefix for each raw position and pity count.
 const layers=Array.from({length:PITY[3]+4},()=>new Map());
 function project(s){
  if(!s||(s.lucky<PITY[3]-110&&s.luck<0))return;
  if(s.luck>=0){if(!roots.has(s.luck)||roots.get(s.luck).c>s.c)roots.set(s.luck,s);return;}
  const bin=layers[Math.min(PITY[3],s.lucky)];
  for(let mask=0;mask<1<<s.ids.length;mask++){
   if(pop(mask)>1)continue;
   const key=s.r*512+keyIds(hold(s.ids,mask)),old=bin.get(key);
   if(!old||old.s.c>s.c)bin.set(key,{s,mask});
  }
 }
 for(const q of entry.values())project(q);
 for(const bin of layers){
  if(expired())return;
  for(const {s,mask} of bin.values())project(wash(s,mask,3));
  bin.clear();
 }
 stats.clusterRoots=roots.size;
 if(!roots.size)return;
 for(const plan of plans.sort((x,y)=>x.estimate-y.estimate).slice(0,3)){
  const {u,v,w,t}=plan,missing=goals.filter(id=>id!==w.id&&id!==t.id);
  const matches=s=>{
   const seq=a.preview(s,15);
   return seq.some((id,i)=>missing.includes(id)&&seq.slice(i+1,i+4).includes(missing[1-missing.indexOf(id)]));
  };
  let states=[...roots.values()].filter(s=>a.pos(s)<u.p&&matches(s)).sort(byEffort);
  stats.clusterPromising=(stats.clusterPromising||0)+states.length;
  // Follow each available early natural event. Retain matching ordinary
  // talents close to the draw, then try every legal collision chain.
  for(const event of events){
   if(event.p>=u.p||expired())break;
   const pool=new Map(),family=a.families[event.id];
   const offer=(s,d=0)=>{
    if(!s||d>5||s.c>=cap||a.pos(s)>=u.p||expired())return;
    const key=s.luck+'|'+s.r+'|'+s.lucky,prev=pool.get(key);
    if(!prev||prev.c>s.c)pool.set(key,s);
    if(!s.lucky)for(let j=0;j<s.ids.length;j++){const y=swap(s,j);if(y)offer(y,d+1);}
   };
   for(const root of states){
    if(expired())return;
    if(a.pos(root)>=event.p){offer(root);continue;}
    let s=root;
    while(s&&a.pos(s)<event.p){
     if(event.p-a.pos(s)<=36)for(let i=0;i<s.ids.length;i++)if(a.families[s.ids[i]]===family){
      let h=wash(s,1<<i,3);
      while(h&&a.pos(h)<event.p)h=wash(h,1,3);
      offer(h);
     }
     s=wash(s,0,3);
    }
    offer(s);
   }
   states=[...pool.values()].filter(matches).sort(byEffort).slice(0,350);
  }
  // A final dynamic program uses exact locks and real reward cursors.
  const start=Math.max(0,u.p-45),queue=new Map();
  const add=(s,depth=0)=>{
   if(!s||s.c>cap||depth>8||expired())return;
   const p=a.pos(s);if(p>t.p+3)return;
   const stage=Number(p>=u.p)+Number(p>=v.p)+Number(p>=w.p)+Number(p>=t.p);
   if(stage===4&&all(s.ids,goals)){if(accept(s))cap=s.c-1;return;}
   if(!s.lucky)for(let i=0;i<s.ids.length;i++){const q=swap(s,i);if(q)add(q,depth+1);}
   if(stage===4)return;
   let keep=0;
   const eligible=stage<3?missing:goals;
   for(let i=0;i<s.ids.length;i++)if(eligible.includes(s.ids[i]))keep|=1<<i;
   if(pop(keep)<stage)return;
   let bin=queue.get(p);if(!bin)queue.set(p,bin=new Map());
   const family=a.families[[u,v,w,t][stage].id],gap=[u,v,w,t][stage].p-p;
   for(let mask=0;mask<1<<s.ids.length;mask++){
    if((mask&keep)!==keep||pop(mask)>=4||gap>45&&mask!==keep)continue;
    const h=hold(s.ids,mask);
    for(let z=Math.max(3,s.z,h.length+1);z<=4;z++){
     const key=s.r+'|'+s.luck+'|'+s.lucky+'|'+keyIds(h)+'|'+z,prev=bin.get(key);
     if(!prev||prev.s.c>s.c)bin.set(key,{s,mask,z,score:s.c-(h.some(id=>a.families[id]===family)?40:0)});
    }
   }
  };
  for(let s of states){
   if(expired())return;
   while(s&&a.pos(s)<start)s=wash(s,0,3);
   if(!s)continue;
   const seq=a.preview(s,6);
   if(missing.every(id=>seq.includes(id)))add(s);
  }
  stats.clusterAligned=(stats.clusterAligned||0)+Array.from(queue.values()).reduce((sum,b)=>sum+b.size,0);
  for(let p=start;p<=t.p&&!expired();p++){
   const bin=queue.get(p);if(!bin)continue;queue.delete(p);
   const rows=[...bin.values()].sort((x,y)=>x.score-y.score).slice(0,384);
   for(const row of rows)add(wash(row.s,row.mask,row.z));
  }
 }
}

function run(opts){
 const {desiredIds,talents,getState,setState,washMulti,exchangeTalent,getAvailableTalents,guard,timeBudgetMs=10000,existingRoutes=[],onVerifiedCandidate=()=>{},progress=()=>{}}=opts;
 const goals=desiredIds.map(Number);if((opts.firstOnly?goals.length<1||goals.length>4:goals.length!==4)||new Set(goals).size!==goals.length)return {routes:[],diagnostics:{skipped:'shape'}};
 const original=copy(getState()),base={...copy(original),has_bag_pills:true,bag_pills:1000000},deadline=Date.now()+Math.max(1,timeBudgetMs);
 const restore=s=>{if(!setState(copy(s))||!guard.statesEqual(getState(),s))throw Error('확장 구간 탐색 원본 상태 복원 실패');};
 let best=null,cap=Number.isFinite(opts.initialBest)?opts.initialBest:9000;
 const stats={paid:0,free:0,anchorStates:0,freshStates:0,splices:0,verified:0,rejected:0,plans:0,parity:0};
 try{
  const pools={};for(let z=Math.max(151,base.zizhi);z<=154;z++){const d=z-base.zizhi;restore({...base,zizhi:z,str_gift:Number(base.str_gift||0)+100*d,con_gift:Number(base.con_gift||0)+100*d});pools[z-150]=new Set(getAvailableTalents().map(Number));}
  restore(base);const m=root.YYPureRelayGraph.createModel(talents,base,pools);if(!m?.naturalStream)return {routes:[],diagnostics:{skipped:'model'}};
  const a=accelerator(m,base,pools);
  a.openings=new Map();
  for(let z=Math.max(1,a.start.z);z<=4;z++){let s=a.start,t=m.normalize(base);for(let k=0;k<8;k++){const mask=k%3===1&&s.ids.length&&z>1?1:0;s=a.wash(s,mask,z);t=m.wash(t,mask,z);if(!s||!t||!a.same(s,t))return {routes:[],diagnostics:{skipped:'parity'}};stats.parity++;}}
  // Publish a bounded preview without tightening the ordinary search's cap.
  // This lets the full pass compare its own routes even after an early hit.
  let early=null;
  const rank=(a,b)=>a.pills-b.pills||a.washes-b.washes||a.actions.length-b.actions.length;
  const accept=(x,preview=false)=>{if(x.c>cap||!all(x.ids,goals))return false;
   const compact=compactExchanges(a,x,goals,Math.min(deadline,Date.now()+40));
   for(const candidate of compact===x?[x]:[compact,x]){
   const route=materialize(candidate,goals);if(route.actions.length>800)continue;
   const r=root.YYExpandedIncumbentPrefix.collect({routes:[route],desiredIds:goals,talents,getState,setState,washMulti,exchangeTalent,guard,maxRoutes:1,maxPrefixes:0,horizon:5000}).routes[0];
   if(!r){stats.rejected++;continue;}stats.verified++;
   if(preview)early=r;
   else {best=r;cap=r.pills-1;if(early&&rank(early,r)<=0)return true;}
   onVerifiedCandidate([r]);progress({...stats,bestPills:r.pills});return true;
   }
   return false;
  };
  // Isolated quick lane: reuse only the clustered natural-event search.
  // Do not enable any firstDeep or expanded portfolio stages here.
  if(opts.quickClusterOnly){
   if(goals.length===4&&goals.every(id=>a.grades[id]===4)&&a.start.luck<0&&a.start.z<=3){
    const horizon=Math.min(5000,Number(opts.horizon)||2500);
    clusteredPurpleFinish(a,goals,deadline,cap,stats,x=>x.w<=horizon&&accept(x));
   }
   return {routes:best?[best]:[],diagnostics:{...stats,minimumProven:false}};
  }
  if(opts.firstOnly){
   if(base.luck_seed_inited||base.gold_count>0||base.pity_count>0||base.exchange_count>0||base.last_purple_total_pills!=null)
    return {routes:[],diagnostics:{skipped:'prior-purple'}};
   stats.firstPaid=stats.followPaid=stats.directFirstPaid=0;
   const roots=firstGuaranteeRoots(a,goals,Math.min(deadline,Date.now()+Math.floor(timeBudgetMs*.65)),cap,stats);
   if(roots.length){
    followFirstGuarantee(a,roots,goals,deadline,cap,stats,accept);
    // Keep the previous search intact, then compare the direct candidate.
    directFirstGuarantee(a,roots,goals,Date.now()+800,cap,stats,accept);
    // A wider opening immediately after the first reward can skip ordinary
    // draws more cheaply than opening one slot per acquired target.
    if(goals.length===4&&a.start.z<4&&cap>0){
     directFirstGuarantee(a,roots,goals,Date.now()+600,cap,stats,accept,4);
     if(a.start.z<3)directFirstGuarantee(a,roots,goals,Date.now()+350,cap,stats,accept,3);
    }
   }
   // Additional independent preview. Preserve the original lane budgets
   // and their bound, even when this search finds an earlier improvement.
   let clusterElapsed=0;
   if(opts.firstDeep&&goals.length===4&&cap>0&&a.start.z<=3&&goals.every(id=>a.grades[id]===4)){
    const started=Date.now();
    clusteredPurpleFinish(a,goals,started+8000,cap,stats,s=>accept(s,true));
    clusterElapsed=Date.now()-started;
    stats.clusterElapsedMs=clusterElapsed;
   }
   let earlyNaturalSpent=0;
   if(opts.firstDeep&&goals.length===4&&goals.every(id=>a.grades[id]===4)&&cap>0&&hasEarlyNatural(a)){
    const begin=Date.now(),until=begin+35000;
    progress({...stats,phase:'first-natural-skip-events'});
    const laneCap=Math.min(cap,9000),localStats={firstPaid:0,carrierPaid:0,carrierFree:0,carrierBranches:0,carrierRounds:0};
    const portfolio=[a.start,...firstGuaranteeRoots(a,goals,Math.min(until,Date.now()+3500),laneCap,localStats)];
    portfolio.sort(byEffort);
    carrierFirstGuarantee(a,portfolio,goals,until,laneCap,localStats,accept,
     {width:2500,goalWeight:1100,near:14,quota:8,fast:true,openGap:0,flex:3,relayMask:true,lookahead:1.3,skipEvents:3,cursorBin:128,rounds:16});
    stats.naturalSkipPaid=localStats.carrierPaid;stats.naturalSkipRounds=localStats.carrierRounds;
    if(best&&cap>0){
     progress({...stats,phase:'ordinary-interval-refine'});
     const before=best.pills,until=Date.now()+48000;
     refineOrdinaryIntervals(a,best,goals,talents,Math.min(until,Date.now()+24000),stats,accept);
     if(best.pills<before&&cap>0){
      progress({...stats,phase:'ordinary-corridor-refine'});
      const corridorStats={},first=best.pills;
      refineSameTableCorridors(a,best,goals,talents,Math.min(until,Date.now()+12000),corridorStats,accept);
      stats.corridorPaid=corridorStats.intervalPaid||0;
      stats.corridorStates=corridorStats.intervalStates||0;
      if(best.pills<first&&Date.now()<until){
       const more={};
       const prefixCost=best.pills;
       refineSameTableCorridors(a,best,goals,talents,Math.min(until,Date.now()+16000),more,accept,{prefixFirst:true,width:480,rankW:70,bin:6,maxStates:1100000});
       stats.corridorPaid+=more.intervalPaid||0;stats.corridorStates+=more.intervalStates||0;
       if(best.pills<prefixCost&&Date.now()<until){
        const short={};
        refineSameTableCorridors(a,best,goals,talents,Math.min(until,Date.now()+6000),short,accept,{shortFirst:true,width:720,rankW:70,bin:5,maxStates:650000});
        stats.corridorPaid+=short.intervalPaid||0;stats.corridorStates+=short.intervalStates||0;
       }
      }
     }
     // Spend only the remaining v119 interval budget on a distinct lane.
     // Existing search stages and their maximum time stay unchanged.
     if(best&&cap>0&&Date.now()<until){
      progress({...stats,phase:'ordinary-table-bridge'});
      const bridge={};
      refineTableBridges(a,best,goals,talents,Math.min(until,Date.now()+20000),bridge,accept,{width:260,windowMs:5500,maxStates:950000});
      stats.tableBridgePaid=bridge.bridgePaid||0;stats.tableBridgeStates=bridge.bridgeStates||0;
     }
     if(best&&cap>0&&Date.now()<until){
      const cohort={carrierPaid:0,carrierFree:0,carrierBranches:0,carrierRounds:0,directFirstPaid:0};
      const before=best.pills;
      progress({...stats,phase:'opening-table-cohort'});
      openingTableCohorts(a,goals,Math.min(until,Date.now()+14000),cap,cohort,accept);
      stats.openingTablePaid=(cohort.openingTablePaid||0)+cohort.carrierPaid;
      if(best.pills<before){
       const refine={};
       progress({...stats,phase:'opening-table-refine'});
       refineSameTableCorridors(a,best,goals,talents,Date.now()+18000,refine,accept,{prefixFirst:true,width:720,rankW:60,bin:5,maxStates:2100000});
       stats.openingTableRefinePaid=refine.intervalPaid||0;
      }
     }
    }
    // Do not let a saving from the smaller opening terminate comparison of
    // independent wider openings. Retain the established passes unchanged.
    if(best&&cap>0&&a.start.z<4){
     const before=best.pills,alternate={carrierPaid:0,carrierFree:0,carrierBranches:0,carrierRounds:0,directFirstPaid:0};
     progress({...stats,phase:'opening-table-alternate'});
     openingTableCohorts(a,goals,Date.now()+24000,cap,alternate,accept,{startZ:2,shardMs:7500,carrierOptions:{width:1100,goalWeight:1050,near:18,quota:15,fast:true,relayMask:true,lookahead:1.1,openGap:28,flex:4,skipEvents:2,cursorBin:80,rounds:18}});
     stats.alternateOpeningPaid=(alternate.openingTablePaid||0)+alternate.carrierPaid;
     if(best.pills<before){
      const refine={};
      progress({...stats,phase:'opening-table-refine'});
      refineSameTableCorridors(a,best,goals,talents,Date.now()+18000,refine,accept,{prefixFirst:true,width:720,rankW:60,bin:5,maxStates:2100000});
      stats.alternateOpeningRefinePaid=refine.intervalPaid||0;
     }
    }
    earlyNaturalSpent=Date.now()-begin;stats.deepElapsedMs=earlyNaturalSpent;
   }
   if(opts.firstDeep&&!stats.firstNatural&&goals.length>1&&cap>0){
    const deepStarted=Date.now();
    let prefixSpent=0,prefixDone=false;
    const refinePrefix=()=>{
     if(prefixDone||!best||goals.length!==4||!goals.every(id=>a.grades[id]===4))return;
     prefixDone=true;const started=Date.now();
     progress({...stats,phase:'first-pity-prefix-refine'});
     refineFirstGuaranteePrefix(a,best,goals,talents,started+24000,stats,accept);
     prefixSpent=Date.now()-started;stats.prefixRefineElapsed=prefixSpent;
    };
    stats.widePrefixPaid=stats.widePrefixStates=0;
    // A small concrete prefix portfolio can keep a promising relay from
    // being pushed out by thousands of more expensive first-pity shapes.
    // Run only when the ordinary first-pity pass has no candidate.
    if(!best&&goals.length===4&&goals.every(id=>a.grades[id]===4)&&roots.length){
     stats.carrierPaid=stats.carrierFree=stats.carrierBranches=stats.carrierRounds=0;
     progress({...stats,phase:'first-pity-narrow-relay'});
     const seedPortfolio=firstGuaranteeRoots(a,goals,Date.now()+2500,cap,{firstPaid:0},{seedOnly:true});
     const shardUntil=Date.now()+34000;
     for(let z=4;z>=Math.max(1,a.start.z)&&Date.now()<shardUntil&&cap>0;z--){
      const shard=(seedPortfolio.length?seedPortfolio:roots).filter(t=>t.z===z);
      if(shard.length)carrierFirstGuarantee(a,shard,goals,Math.min(shardUntil,Date.now()+Math.min(30000,Math.max(1500,shard.length*1500))),cap,stats,accept,
       {width:3000,near:18,goalWeight:1000,quota:20,fast:true,relayMask:true,lookahead:1.1,openGap:32,flex:3});
     }
     stats.narrowRelayPaid=stats.carrierPaid;
    }
    refinePrefix();
    const standardDeepStarted=Date.now();
    progress({...stats,phase:'first-pity-wide'});
    const extra=wideFirstGuaranteeRoots(a,goals,Date.now()+18000,cap,stats);
    if(extra.length){
     progress({...stats,phase:'first-pity-carrier'});
     directFirstGuarantee(a,extra,goals,Date.now()+1800,cap,stats,accept);
     if(goals.length===4&&a.start.z<4&&cap>0){
      directFirstGuarantee(a,extra,goals,Date.now()+1600,cap,stats,accept,4);
      if(a.start.z<3)directFirstGuarantee(a,extra,goals,Date.now()+900,cap,stats,accept,3);
     }
     followFirstGuarantee(a,extra,goals,Date.now()+5000,cap,stats,accept,{width:400,perCursor:5});
     stats.carrierPaid=stats.carrierFree=stats.carrierBranches=stats.carrierRounds=0;
     carrierFirstGuarantee(a,extra,goals,Date.now()+20000,cap,stats,accept,{width:350,near:30});
     // Keep the earlier beam and its candidates. Only the expanded four
     // purple, first-guarantee lane gets two additional independent passes.
     // Partial native-verified results remain available throughout.
     if(goals.length===4&&goals.every(id=>a.grades[id]===4)&&cap>0){
      let extendedUntil=Math.min(deepStarted+135000+prefixSpent,standardDeepStarted+100000);
      stats.flexPaidBefore=stats.carrierPaid;
      progress({...stats,phase:'first-pity-alignment'});
      carrierFirstGuarantee(a,extra,goals,Math.min(extendedUntil,Date.now()+6000),cap,stats,accept,
       {width:500,near:22,flex:4,quota:5,fast:true});
      stats.flexPaid=stats.carrierPaid-stats.flexPaidBefore;
      progress({...stats,phase:'first-pity-portfolio'});
      const wider=wideFirstGuaranteeRoots(a,goals,Math.min(extendedUntil,Date.now()+20000),cap,stats,{width:160,shapes:3});
      if(wider.length&&Date.now()<extendedUntil){
       stats.portfolioPaidBefore=stats.carrierPaid;
       carrierFirstGuarantee(a,wider,goals,Math.min(extendedUntil,Date.now()+65000),cap,stats,accept,
        {width:6500,near:12,goalWeight:1100,quota:20,fast:true});
       stats.portfolioPaid=stats.carrierPaid-stats.portfolioPaidBefore;
       if(Date.now()<extendedUntil&&cap>0){
        progress({...stats,phase:'first-pity-opening-gap'});
        const before=stats.carrierPaid;
        carrierFirstGuarantee(a,wider,goals,Math.min(extendedUntil,Date.now()+10000),cap,stats,accept,
         {width:900,near:12,goalWeight:1000,quota:8,fast:true,openGap:48});
        stats.openingGapPaid=stats.carrierPaid-before;
       }
      }
      // The 9000-pill initial heuristic must not silently exclude a
      // reachable target on an unbounded request. Only relax the bound
      // after all original cheaper first-pity passes found no route.
      if(!best&&!Number.isFinite(opts.initialBest)&&Date.now()<extendedUntil){
       cap=15000;
       progress({...stats,phase:'first-pity-unbounded-fallback'});
       const more=wider.length?wider:extra;
       for(const min of [0,3,4]){
        if(Date.now()>=extendedUntil)break;
        directFirstGuarantee(a,more,goals,Math.min(extendedUntil,Date.now()+1800),cap,stats,accept,min);
       }
       if(Date.now()<extendedUntil)carrierFirstGuarantee(a,more,goals,Math.min(extendedUntil,Date.now()+10000),cap,stats,accept,
        {width:500,near:22,quota:5,fast:true,openGap:48});
      }
      // Give the new passes only the extra first-pity budget; do not
      // take the established wide/fallback passes' time allowance.
      extendedUntil=deepStarted+135000+prefixSpent;
      if(Date.now()<extendedUntil&&cap>0){
       const more=wider.length?wider:extra;
       // For an expensive initial route, rank continuations by future
       // target positions before exploring broader carrier combinations.
       if(cap>9000){
        extendedUntil+=15000;
        progress({...stats,phase:'first-pity-table-lookahead'});
        const before=stats.carrierPaid;
        carrierFirstGuarantee(a,more,goals,Math.min(extendedUntil,Date.now()+45000),cap,stats,accept,
         {width:4500,near:10,goalWeight:800,quota:20,fast:true,relayMask:true,lookahead:1.3});
        stats.tableLookaheadPaid=stats.carrierPaid-before;
       }
       if(Date.now()<extendedUntil&&cap>0){
        progress({...stats,phase:'first-pity-multi-carrier'});
        const before=stats.carrierPaid;
        carrierFirstGuarantee(a,more,goals,Math.min(extendedUntil,Date.now()+25000),cap,stats,accept,
         {width:3500,near:18,goalWeight:1800,quota:16,fast:true,flex:4,relayMask:true,openGap:48});
        stats.multiCarrierPaid=stats.carrierPaid-before;
       }
       if(!stats.tableLookaheadPaid&&Date.now()<extendedUntil&&cap>0){
        progress({...stats,phase:'first-pity-table-lookahead'});
        const before=stats.carrierPaid;
        carrierFirstGuarantee(a,more,goals,Math.min(extendedUntil,Date.now()+25000),cap,stats,accept,
         {width:4500,near:10,goalWeight:800,quota:20,fast:true,relayMask:true,lookahead:1.3});
        stats.tableLookaheadPaid=stats.carrierPaid-before;
       }
      }

     }
    }
    refinePrefix();
    stats.deepElapsedMs=earlyNaturalSpent+Date.now()-deepStarted;
   }
   // Independent counter-layer portfolio. This lane is additive: earlier
   // search limits are untouched, and every accepted route is native-replayed.
   if(opts.firstDeep&&goals.length===4&&goals.every(id=>a.grades[id]===4)&&!stats.firstNatural&&cap>0&&a.start.luck<0){
    const began=Date.now(),local={carrierPaid:0,carrierFree:0,carrierBranches:0,carrierRounds:0,directFirstPaid:0};
    progress({...stats,phase:'first-pity-counter-table'});
    counterTableContinuation(a,goals,began+55000,cap,local,accept);
    stats.counterTablePaid=(local.counterTablePaid||0)+local.carrierPaid+local.directFirstPaid;
    stats.counterTableRoots=local.counterTableRoots||0;
    stats.counterTableSelected=local.counterTableSelected||0;
    stats.deepElapsedMs=(stats.deepElapsedMs||0)+Date.now()-began;
   }
   stats.deepElapsedMs=(stats.deepElapsedMs||0)+clusterElapsed;
   if(early&&(!best||rank(early,best)<0))best=early;
   return {routes:best?[best]:[],diagnostics:{...stats,minimumProven:false}};
  }
  let previewTime=Math.min(8000,Math.floor(timeBudgetMs*.08));
  function preview(programs,kind,width){
   if(!opts.freshOnly||best||early||!programs.length||previewTime<500||width>=(opts.freshWidth||1000))return;
   const begin=Date.now(),until=Math.min(deadline,begin+previewTime);
   if(begin>=until)return;
   // For mixed targets, favor shorter paid intervals and fewer exchanges.
   const estimate=program=>program.steps.reduce((c,s,i,steps)=>
    c+(s.p-(i?steps[i-1].p:0))*[1,2,4,10][s.held.length]+
    Math.max(0,(s.trigger??s.p)-s.p)*4+12*(s.ids.length-1),0);
   const program=kind==='natural'?programs.slice(0,7).sort((a,b)=>estimate(a)-estimate(b))[0]:programs[0];
   let states=kind==='pity'?triggerPrefix(a,program,until,cap,stats,width):[a.start];
   for(let i=kind==='pity'?1:0;i<program.steps.length;i++){
    if(!states.length||Date.now()>=until){states=[];break;}
    let step=program.steps[i];const next=program.steps[i+1];
    if(kind==='compound')step={...step,outputWeight:next?[1,2,4,10][next.held.length]:0,
     outputWidth:36,precisePity:step.kind==='pity'&&!!next?.held.length};
    states=advanceProgram(a,states,step,until,cap,stats,width);
   }
   for(const x of states.sort(byEffort))if(all(x.ids,goals)&&x.c<=cap&&accept(x,true))break;
   previewTime-=Date.now()-begin;
  }
  // Use only same-run, fully verified routes for local refinement.
  const candidates=existingRoutes.filter(r=>r?.native_verified===true&&finite(r.pills)&&r.pills<=cap+1).sort((x,y)=>x.pills-y.pills||x.washes-y.washes).slice(0,2);
  const anchorDeadline=opts.freshOnly?Date.now():Math.min(deadline,Date.now()+Math.floor(timeBudgetMs*(opts.anchorOnly?1:.40)));
  for(const route of candidates){if(Date.now()>=anchorDeadline)break;const checked=root.YYExpandedIncumbentPrefix.collect({routes:[route],desiredIds:goals,talents,getState,setState,washMulti,exchangeTalent,guard,maxRoutes:1,maxPrefixes:0}).routes[0];if(!checked)continue;
   cap=Math.min(cap,checked.pills-1);
   let rows=routeOps(checked,a,talents);if(!rows||!(rows=linkReference(rows,a)))continue;
   searchOpeningConvergence({a,rows,deadline:Math.min(anchorDeadline,Date.now()+Math.max(1000,Math.floor(timeBudgetMs*.25))),cap,width:opts.anchorWidth||900,goals,accept,stats});
   const intervals=[],seen=new Set();
   function add(L,R,rank){
    if(R<=L+2||rows.slice(L,R).some(x=>x.op?.ex!=null))return;
    const length=a.pos(rows[R].s)-a.pos(rows[L].s),key=L+':'+R;if(length<=0||seen.has(key))return;seen.add(key);
    const pity=rows.slice(L+1,R+1).some((x,i)=>x.s.luck!==rows[L+i].s.luck&&rows[L+i].s.lucky>=PITY[x.s.z]);
    intervals.push({L,R,pity,length,rank});
   }
   let L=0;for(let R=0;R<rows.length;R++)if(R===rows.length-1||rows[R].op?.ex!=null){
    if(R>L+2){
     // Inside a long no-exchange region, zero-pity natural milestones and
     // a change in opening/holding schedule are useful convergence cuts.
     // Try the opening prefix first, followed by independently bounded
     // reset intervals, then the original uninterrupted region.
     if(L===0&&rows[L].s.z<rows[R].s.z)add(L,R,0);
     let from=L;
     for(let k=L+1;k<R;k++){
      const reset=rows[k].s.lucky===0||rows[k].op?.z!==rows[k-1].op?.z||rows[k].op?.mask!==rows[k-1].op?.mask;
      if(reset&&a.pos(rows[k].s)-a.pos(rows[from].s)>=90){add(from,k,L===0?1:2);from=k;}
     }
     add(from,R,2);add(L,R,3);
    }
    L=R+1;
   }
   intervals.sort((x,y)=>x.rank-y.rank||Number(y.pity)-Number(x.pity)||x.length-y.length);
   stats.anchorWindows=(stats.anchorWindows||0)+intervals.length;
   for(let i=0;i<intervals.length&&Date.now()<anchorDeadline;i++){
    const b=intervals[i],left=anchorDeadline-Date.now(),slice=Math.min(left,Math.max(1500,Math.floor(timeBudgetMs*(b.rank===0?.42:.16))));
    searchAnchor({a,rows,L:b.L,R:b.R,deadline:Date.now()+slice,cap,width:opts.anchorWidth||900,extra:2,goals,accept,stats});
   }
  }

  if(opts.naturalOnly&&Date.now()<deadline){
   const ps=plans(a,goals,cap);stats.plans=ps.length;
   const np=ps.flatMap(p=>naturalPrograms(a,goals,p)).sort((x,y)=>x.score-y.score);
   stats.naturalPrograms=np.length;
   preview(np,'natural',384);
   const nd=Math.min(deadline,Date.now()+Math.floor((deadline-Date.now())*.85));
   for(const program of np.slice(0,7)){if(Date.now()>=nd)break;
    let states=[a.start];for(const step of program.steps){states=advanceProgram(a,states,step,Math.min(nd,Date.now()+Math.max(3000,Math.floor((nd-Date.now())*.65))),cap,stats,opts.freshWidth||1000);if(!states.length)break;}
    for(const state of states)if(all(state.ids,goals)&&state.c<=cap)accept(state);
   }
  }else if(!opts.anchorOnly&&Date.now()<deadline){
   const ps=plans(a,goals,cap);stats.plans=ps.length;
   const sp=ps.filter(p=>p.skip).flatMap(p=>skippedPityPrograms(a,goals,p)).sort((x,y)=>x.score-y.score);
   const released=ps.filter(p=>p.skip).flatMap(p=>skippedPityPrograms(a,goals,p,true)).sort((x,y)=>x.score-y.score);
   stats.releasedPrograms=released.length;
   stats.skippedPityPrograms=sp.length;
   const sd=Math.min(deadline,Date.now()+Math.floor((deadline-Date.now())*.65));
   // Keep the original four plans. Bound the extra work if the release
   // branch produces many possibilities or the device is slow.
   const releaseEnd=Math.min(sd,Date.now()+Math.floor((sd-Date.now())*.35));
   for(const program of released.slice(0,2)){
    if(Date.now()>=releaseEnd)break;
    let states=[a.start];
    for(const step of program.steps){
     if(Date.now()>=releaseEnd){states=[];break;}
     states=advanceProgram(a,states,step,releaseEnd,cap,stats,opts.freshWidth||1000);
     if(!states.length)break;
    }
    for(const state of states)if(all(state.ids,goals)&&state.c<=cap)accept(state);
   }
   for(const program of sp.slice(0,4)){if(Date.now()>=sd)break;
    let states=[a.start];for(const step of program.steps){if(Date.now()>=sd){states=[];break;}states=advanceProgram(a,states,step,Math.min(sd,Date.now()+Math.max(5000,Math.floor((sd-Date.now())*.70))),cap,stats,opts.freshWidth||900);if(!states.length)break;}
    for(const state of states)if(all(state.ids,goals)&&state.c<=cap)accept(state);
   }
   // Natural-pity compound relays, with two verified goal acquisitions
   // from a single natural collision milestone. Skip once the earlier
   // independent pity-skipping lane has already found a full route.
   if(!best&&Date.now()<deadline){
    const cp=compoundPrograms(a,goals,cap,Math.min(deadline,Date.now()+9000));stats.compoundPrograms=cp.length;
    preview(cp,'compound',256);
    const cd=Math.min(deadline,Date.now()+Math.min(80000,Math.floor((deadline-Date.now())*.52)));
    for(const program of cp.slice(0,5)){if(Date.now()>=cd)break;let states=[a.start];
     for(let si=0;si<program.steps.length;si++){
      const next=program.steps[si+1],step={...program.steps[si],
       outputWeight:next?[1,2,4,10][next.held.length]:0,outputWidth:36};
      const until=Math.min(cd,Date.now()+Math.max(3500,Math.floor((cd-Date.now())*.6)));
      const beam=Math.max(1600,opts.freshWidth||1000);
      if(step.kind==='pity'&&next?.held.length){
       // Retain the coarse search for slower devices and merge the extra
       // alignments. Later steps still replay and price each complete path.
       const coarse=advanceProgram(a,states,step,until,cap,stats,beam);
       const remaining=until-Date.now();
       if(remaining>1200){
        const fine=advanceProgram(a,states,{...step,precisePity:true},until,cap,stats,480);
        stats.precisePityStates=(stats.precisePityStates||0)+fine.length;
        states=coarse.concat(fine);
       }else states=coarse;
      }else states=advanceProgram(a,states,step,until,cap,stats,beam);
      if(!states.length)break;
     }
     for(const state of states)if(all(state.ids,goals)&&state.c<=cap)accept(state);
    }
   }
   // Bound the extra search independently of the ordinary pity pass.
   if(!best&&ps.some(p=>p.events[0].kind==='pity')&&Date.now()<deadline){
    const until=Math.min(deadline,Date.now()+Math.min(20000,Math.floor((deadline-Date.now())*.18)));
    const lead=compoundPrograms(a,goals,cap,until,true);stats.leadPrograms=lead.length;
    for(const program of lead.slice(0,3)){
     if(Date.now()>=until)break;
     let states=[a.start];
     for(let i=0;i<program.steps.length;i++){
      if(Date.now()>=until){states=[];break;}
      const next=program.steps[i+1];
      const step={...program.steps[i],outputWeight:next?[1,2,4,10][next.held.length]:0,outputWidth:48};
      states=advanceProgram(a,states,step,until,cap,stats,opts.freshWidth||1000);
      if(!states.length)break;
     }
     for(const state of states)if(all(state.ids,goals)&&state.c<=cap)accept(state);
     if(best)break;
    }
   }
   if(ps.some(p=>p.events[0].kind==='pity')&&Date.now()<deadline){
    const until=Math.min(deadline,Date.now()+Math.min(18000,Math.max(1000,Math.floor((deadline-Date.now())*.25))));
    const bound=Math.min(cap,early?early.pills-1:Infinity,Math.min(...ps.filter(p=>p.events[0].kind==='pity').map(p=>p.est))+650);
    const wider=widerPityPrograms(a,goals,bound,until);stats.widerPityPrograms=wider.length;
    for(const program of wider.slice(0,18)){
     if(Date.now()>=until)break;
     stats.widerPityAttempts=(stats.widerPityAttempts||0)+1;
     const sub=Math.min(until,Date.now()+5000);
     let states=triggerPrefix(a,program,sub,bound,stats,350);
     for(let i=1;i<program.steps.length&&states.length&&Date.now()<sub;i++){
      const next=program.steps[i+1],step={...program.steps[i],outputWeight:next?[1.25,2.4,4.5,10][next.held.length]:0,outputWidth:96,precisePity:true};
      states=advanceProgram(a,states,step,sub,bound,stats,350);
     }
     for(const state of states)if(all(state.ids,goals)&&state.c<=cap&&state.c<=bound)accept(state);
     if(best&&best.pills<=bound)break;
    }
   }
   const pp=ps.filter(p=>p.events[0].kind==='pity').flatMap(p=>pityPrograms(a,goals,p,cap)).sort((x,y)=>x.score-y.score);
   stats.pityPrograms=pp.length;
   preview(pp,'pity',112);
   const pd=Math.min(deadline,Date.now()+Math.floor((deadline-Date.now())*.60));
   for(const program of pp.slice(0,8)){if(Date.now()>=pd)break;const sub=Math.min(pd,Date.now()+Math.max(2000,Math.floor((pd-Date.now())/2)));
    const roots=triggerPrefix(a,program,sub,cap,stats,opts.freshWidth||1000);if(!roots.length)continue;
    stats.pityRoots=(stats.pityRoots||0)+roots.length;let states=roots;
    for(const step of program.steps.slice(1)){states=advanceProgram(a,states,step,Math.min(pd,Date.now()+Math.max(3000,Math.floor((pd-Date.now())*.65))),cap,stats,opts.freshWidth||1000);if(!states.length)break;}
    for(const state of states)if(all(state.ids,goals)&&state.c<=cap)accept(state);
   }
   // If no guaranteed-reward program yielded a route, let earlier natural
   // collisions initialize and advance the cursor without holding a goal.
   // Prefer late swaps that need no lower-grade slot, not a saved sequence.
   if(!best&&!sp.length&&!pp.length&&Date.now()<deadline){
    const generateUntil=Math.min(deadline,Date.now()+12000);
    const rp=ps.flatMap(p=>relayPrograms(a,goals,p,generateUntil)).sort((x,y)=>rankRelayProgram(x)-rankRelayProgram(y));
    stats.relayPrograms=rp.length;
    preview(rp,'relay',112);
    const rd=Math.min(deadline,Date.now()+Math.floor((deadline-Date.now())*.75));
    for(const program of rp.slice(0,10)){if(Date.now()>=rd)break;
     let states=[a.start];for(const step of program.steps){states=advanceProgram(a,states,step,Math.min(rd,Date.now()+Math.max(3000,Math.floor((rd-Date.now())*.6))),cap,stats,opts.freshWidth||1000);if(!states.length)break;}
     for(const state of states)if(all(state.ids,goals)&&state.c<=cap)accept(state);
    }
   }
   for(let i=0;i<ps.length&&Date.now()<deadline;i++){
    const remain=deadline-Date.now(),slice=Math.min(remain,Math.max(3000,Math.floor(remain/(Math.min(4,ps.length-i)))));
    searchPlan({a,goals,plan:ps[i],deadline:Math.min(deadline,Date.now()+slice),cap,width:opts.freshWidth||1000,accept,stats});
   }
  }
  if(early&&(!best||rank(early,best)<0))best=early;
  return {routes:best?[best]:[],diagnostics:{...stats,minimumProven:false}};
 }finally{restore(original);}
}
root.YYExpandedMilestoneDP={run,clusteredPurpleFinish,counterTableRoots,counterTableContinuation,openingTableCohorts,refineOrdinaryIntervals,refineSameTableCorridors,refineTableBridges,refineFirstGuaranteePrefix,hasEarlyNatural,firstGuaranteeRoots,wideFirstGuaranteeRoots,carrierFirstGuarantee,directFirstGuarantee,accelerator,widerPityPrograms,plans,materialize,routeOps,searchAnchor,searchOpeningConvergence,searchPlan,pityPrograms,triggerPrefix,advanceProgram,skippedPityPrograms,naturalPrograms,relayPrograms,compoundPrograms};
if(typeof module!=='undefined')module.exports=root.YYExpandedMilestoneDP;
})(typeof self!=='undefined'?self:globalThis);
