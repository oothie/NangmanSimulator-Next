/* Read-only character scenario state. Never writes to the loaded save or RNG. */
(function(root){
 'use strict';
 const copy=x=>JSON.parse(JSON.stringify(x));
 const values=x=>Array.isArray(x)?x:x&&typeof x==='object'?Object.values(x):[];
 const drafts=new WeakMap(),bags=new WeakMap();
 function bag(save){if(!bags.has(save))bags.set(save,[]);return bags.get(save)}
 function draft(save,role){if(!drafts.has(save))drafts.set(save,new WeakMap());const d=drafts.get(save);if(!d.has(role))d.set(role,copy(role));return d.get(role)}
 function reset(save,role){drafts.get(save)?.delete(role)}
 function inventory(save){const out=[],seen=new Set(),objects=new WeakSet();
  function add(list,source){for(const e of values(list)){if(!e||typeof e!=='object'||!Number(e.ID)||objects.has(e))continue;const k=e.OnlyID?String(e.OnlyID):null;if(k&&seen.has(k))continue;objects.add(e);if(k)seen.add(k);out.push({raw:e,source});}}
  add(save.MainRole?.Equips,'주인공');for(const r of [...values(save.Roles),...values(save.Leavers)])add(r?.Equips,r?.Name||'동료');
  add(save.Equips,'가방');for(const d of values(save.EncryptDepots||save.Depots))add(d?.Depots||d?.Items||d,'창고');
  for(const e of bag(save))out.push({raw:e.raw,source:'모의 가방',mock:true});return out;
 }
 const slot=(id,cfg)=>{const t=Number(cfg?.equipment?.[String(id)]?.type);return t>=1&&t<=4?1:t>=5&&t<=9?t:0};
 function equip(role,kind,item,cfg){const es=values(role.Equips).filter(e=>slot(e.ID,cfg)!==kind);if(item)es.push(copy(item));role.Equips=es}
 function compute(engine,save,original,scenario){
  const replace=r=>r===original?scenario:r;
  const resolve=x=>Array.isArray(x)?x.map(replace):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,r])=>[k,replace(r)])):x;
  const simulated={...save,MainRole:replace(save.MainRole),Roles:resolve(save.Roles),Leavers:resolve(save.Leavers)};
  const team=[simulated.MainRole,...values(simulated.Roles).filter(r=>r&&Number(r.Stand)>0)].filter(Boolean);
  return engine.compute(scenario,team,{zhenPoParry:engine.formationBonus(simulated,scenario,'po_parry')});
 }
 function addMock(save,raw,name){if(!save||!raw||!Number(raw.ID))return false;const list=bag(save);if(list.length>=100)return false;list.push({raw:copy(raw),name:String(name||'장비')});return true}
 root.NangmanCharacterBuild=Object.freeze({copy,values,bag,draft,reset,inventory,slot,equip,compute,addMock});
})(typeof window==='object'?window:globalThis);
