/* Current-run incumbent replay for expanded search only. No persistent paths. */
(function(root){'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const nat=x=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0;
function collect({routes,desiredIds,talents,getState,setState,washMulti,exchangeTalent,guard,horizon=5000,maxRoutes=6,maxPrefixes=24}){
 const original=clone(getState()),base={...clone(original),bag_pills:1000000,has_bag_pills:true};
 const goals=desiredIds.map(Number),w0=Number(base.total_wash),c0=Number(base.total_pills),x0=Number(base.exchange_count),names=new Map(),valid=[],pool=[];
 const restore=s=>{if(!setState(clone(s))||!guard.statesEqual(getState(),s))throw Error('확장 선행 경로 원본 상태 복원 실패');};
 for(const [id,t] of Object.entries(talents)){const n=names.get(t.name)||[];n.push(Number(id));names.set(t.name,n);}
 const resolve=(a,keys)=>{for(const k of keys){const v=a[k];if(v==null||v==='')continue;const n=Number(v);if(Number.isSafeInteger(n)&&talents[n])return n;const m=names.get(v);if(m?.length===1)return m[0];}return null;};
 const slotsEqual=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((t,i)=>Number(t.id)===Number(b[i].id)&&!!t.locked===!!b[i].locked);
 function replay(r){
  if(r?.native_verified!==true||!nat(r.pills)||!nat(r.washes)||r.washes>horizon||!Array.isArray(r.actions)||r.actions.length>800||!Array.isArray(r.final_slots)||!goals.every(id=>r.final_slots.some(t=>Number(t.id)===id)))return null;
  restore(base);const actions=[],prefixes=[];
  const record=(kind,extra={})=>{const s=getState();actions.push({kind,wash_no:Number(s.total_wash)-w0,pills_after:Number(s.total_pills)-c0,...extra});};
  const snap=()=>{const s=getState(),pills=Number(s.total_pills)-c0,washes=Number(s.total_wash)-w0,exchanges=Number(s.exchange_count)-x0;
   if(!actions.length||!nat(pills)||!nat(washes)||!nat(exchanges)||pills>=r.pills||goals.every(id=>s.talents.some(t=>Number(t.id)===id))||!s.talents.some(t=>goals.includes(Number(t.id))||Number(talents[t.id]?.pinzhi)===4))return;
   prefixes.push({native_verified:true,partial:true,pills,washes,exchanges,actions:clone(actions),final_slots:clone(s.talents)});};
  for(const a of r.actions){if(!nat(a.wash_no)||!nat(a.pills_after)||a.wash_no>r.washes)return null;let s=getState();const delta=w0+a.wash_no-Number(s.total_wash);if(!nat(delta))return null;
   if(delta){if(washMulti(delta)?.length!==delta)return null;record('wash_to');snap();s=getState();}
   if(a.kind==='open_slot'){const z=Number(String(a.note||'').match(/15[1-4]/)?.[0]),d=z-Number(s.zizhi);if(!nat(d)||z>154||!setState({...s,zizhi:z,str_gift:Number(s.str_gift||0)+100*d,con_gift:Number(s.con_gift||0)+100*d}))return null;record('open_slot',{note:'자질 '+z});}
   else if(['lock','unlock','keep'].includes(a.kind)){const id=resolve(a,['talent_id','talent']);if(s.talents.filter(t=>Number(t.id)===id).length!==1||!setState({...s,talents:s.talents.map(t=>Number(t.id)===id?{...t,locked:a.kind!=='unlock'}:t)}))return null;record(a.kind==='unlock'?'unlock':'lock',{talent_id:id});}
   else if(a.kind==='exchange'){const from=resolve(a,['from_id','from']),to=resolve(a,['to_id','to','talent']),matches=s.talents.map((t,i)=>Number(t.id)===from?i:-1).filter(i=>i>=0),i=a.from_index??(matches.length===1?matches[0]:-1);if(!nat(i)||Number(s.talents[i]?.id)!==from||to==null)return null;const result=exchangeTalent(i);if(!result||result.error||![String(to),String(talents[to]?.name)].includes(String(result.exchanged_to)))return null;record('exchange',{from_id:from,to_id:to,from_index:i});}
   else if(!['wash_to','wash_until','skip'].includes(a.kind))return null;
   s=getState();if(Number(s.total_wash)-w0!==a.wash_no||Number(s.total_pills)-c0!==a.pills_after)return null;snap();
  }
  const end=getState(),exchanges=Number(end.exchange_count)-x0;
  if(Number(end.total_wash)-w0!==r.washes||Number(end.total_pills)-c0!==r.pills||!nat(exchanges)||r.exchanges!=null&&Number(r.exchanges)!==exchanges||!slotsEqual(end.talents,r.final_slots))return null;
  return {route:{...r,actions,exchanges,native_verified:true},prefixes};
 }
 try{
  for(const r of (Array.isArray(routes)?routes:[]).slice(0,maxRoutes)){let p;try{p=replay(r);}catch(e){if(/복원|restore/i.test(String(e?.message||e)))throw e;continue;}if(p){valid.push(p.route);pool.push(...p.prefixes);}}
  valid.sort((a,b)=>a.pills-b.pills||a.washes-b.washes);
  const cap=valid[0]?.pills??Infinity,groups=new Map();
  for(const p of pool){if(p.pills>=cap)continue;const held=goals.filter(id=>p.final_slots.some(t=>Number(t.id)===id)).length;const key=[held,p.final_slots.map(t=>Number(t.id)+(t.locked?'L':'')).join(','),Math.floor(p.pills/100)].join('|');const prior=groups.get(key);if(!prior||p.pills<prior.pills)groups.set(key,p);}
  const prefixes=[...groups.values()].sort((a,b)=>goals.filter(id=>b.final_slots.some(t=>Number(t.id)===id)).length-goals.filter(id=>a.final_slots.some(t=>Number(t.id)===id)).length||a.pills-b.pills).slice(0,maxPrefixes);
  return {routes:valid,prefixes,best:cap};
 }finally{restore(original);}
}
root.YYExpandedIncumbentPrefix={collect};if(typeof module!=='undefined')module.exports=root.YYExpandedIncumbentPrefix;
})(typeof self!=='undefined'?self:globalThis);
