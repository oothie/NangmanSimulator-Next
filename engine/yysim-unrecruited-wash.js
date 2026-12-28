/* Wash-only roster: 23 Korean-server task-recruitable companions.
 * Korean task GetMember uses Rnds.Rds[id] ?? DefaultRand; direct GoldPartner
 * creates a fresh random seed. Never simulate a direct-buy preview from the pool.
 * No account data is modified; never persist or transmit a generated roster. */
(function(root){
'use strict';
const catalog=Object.freeze([
 [10011,'진원봉'],[10013,'여진해'],[10012,'소유설'],
 [10025,'종무월'],[10026,'강일천'],[10058,'대길이'],
 [10032,'진무쌍'],[10034,'능연'],[10038,'양연현'],[10041,'도화'],
 [10045,'개무성'],[10048,'두월한'],[10056,'사도우'],[10059,'앙만'],
 [10028,'배이나'],
 // All previously owned/departed companion types must also be available
 // for other accounts, not only the initial unowned additions.
 [10030,'이일진'],[10029,'월영'],[10031,'상호건'],[10027,'맹상'],
 [10024,'도연일'],[10039,'사고란'],[10033,'탁발준'],[10037,'야무유'],
 [10052,'남지의'],[10044,'화공노승'],[10015,'류여의'],[10014,'전봉'],
 [10050,'설용성'],[10062,'석소로'],[10040,'정소비'],[10042,'우영이'],
 [10046,'소패음'],[10055,'백로']
].sort((a,b)=>a[0]-b[0]).map(Object.freeze));
// Original Korean goldshop class 7 and story getMember actions.
// 10045 can also be acquired by a task; its preview is task-route-only.
const directOnly=new Set([10029,10030,10031,10032,10034,10038,10042,10044,10046,10048]);
const bothRoutes=new Set([10045]);
const entries=x=>Array.isArray(x)?x:x&&typeof x==='object'?Object.values(x):[];
const validNumber=x=>x!=null&&x!==''&&Number.isFinite(Number(x));
function candidates(save,data){
 if(!save?.MainRole)return [];
 const present=new Set([save.MainRole,...entries(save.Roles),...entries(save.Leavers)].map(r=>Number(r?.ID??r?.Id??r?.id)));
 const pool=save.Rnds?.Rds, fallback=save.Rnds?.DefaultRand;
 return catalog.flatMap(([id,name])=>{
  // Direct-only shop companions belong in the separate live-RNG tool, not this list.
  if(present.has(id)||directOnly.has(id))return [];
  const row=data?.[id];
  // ID 10028 is precisely yy-sim's recruitable 拜妮娜, not an NPC variant.
  if(Number(row?.id)!==id||!Array.isArray(row.zz)||row.zz.length!==5||
     (id===10028&&(row.name!=='拜妮娜'||Number(row.talent)!==337)))return [];
  const value=pool?.[id];
  const selected=validNumber(value)?value:fallback;
  const acquisition=bothRoutes.has(id)?'both':'task';
  const poolSeed=!validNumber(selected)?null:Number(selected)|0;
  return [{id,name,row,poolSeed,acquisition}];
 });
}
function build(candidate,seed){
 const {id,name,row:r,acquisition}=candidate,z=r.zz;
 const blocked=directOnly.has(id)?'direct':!Number.isSafeInteger(seed)||seed<=0||candidate.poolSeed==null?'missing':null;
 const raw={ID:id,Name:name,Level:r.lv||1,MaxLevel:r.lv||1,Sex:r.sex||1,
  MenPai:0,ShiLi:r.sl||'',ZiZhi:z[0]||150,
  StrGift:z[1]||0,DexGift:z[2]||0,ConGift:z[3]||0,IntGift:z[4]||0,
  BornStr:r.str||0,BornDex:r.dex||0,BornCon:r.con||0,BornInt:r.int||0,
  Str:0,Dex:0,Con:0,Int:0,Point:0,TotalPoint:0,Favour:0,TalLucky:0,
  Age:16,GongLi:100,RXiSui:0,Talents:[],Equips:[],Neis:[],Taolus:[],Qings:[],
  JingMais:[],HeDaoSkill:[],LifeSkill:[],Zhaos:[],
  // yy-sim normalizes the missing initial RC to 0. The manual engine uses
  // explicit RC presence to select the Korean/international RNG variant.
  BornTalent:blocked?{ID:r.talent??0,RC:0}:{ID:r.talent??0,S:seed,RC:0}};
 return {id,name,type:'미보유',level:raw.Level,raw,unrecruited:true,acquisition,unrecruitedBlocked:blocked};
}
function manualSave(save,roles){
 const usable=roles.filter(r=>!r.unrecruitedBlocked&&Number.isSafeInteger(r.raw?.BornTalent?.S)&&r.raw.BornTalent.S>0);
 if(!usable.length)return save;
 return {...save,Roles:[...entries(save.Roles),...usable.map(r=>r.raw)]};
}
async function load(save,data,{signal,WorkerClass=root.Worker}={}){
 if(!data||!data[10028])throw Error('원본 동료 자료를 불러오지 못했습니다');
 const rows=candidates(save,data);
 if(!rows.length)return [];
 if(signal?.aborted)throw Error('미보유 세수 준비 중단');
 const calculable=rows.filter(r=>r.poolSeed!=null);
 if(!calculable.length)return rows.map(row=>build(row,null));
 if(typeof WorkerClass!=='function')throw Error('미보유 세수 계산 작업자를 사용할 수 없습니다');
 const seeds=await new Promise((resolve,reject)=>{
  const worker=new WorkerClass('./vendor/yysim/unrecruited-wash-worker.js?rev=20261227-full-roster-v134');
  let done=false;
  const finish=(err,result)=>{if(done)return;done=true;clearTimeout(timer);signal?.removeEventListener('abort',abort);worker.terminate();err?reject(err):resolve(result)};
  const abort=()=>finish(Error('미보유 세수 준비 중단'));
  const timer=setTimeout(()=>finish(Error('미보유 세수 계산 시간 초과')),30000);
  signal?.addEventListener('abort',abort,{once:true});
  worker.onmessage=e=>{const m=e.data;if(m?.ok&&Array.isArray(m.seeds))finish(null,m.seeds);else finish(Error(m?.error||'원본 미보유 세수 계산 실패'))};
  worker.onerror=()=>finish(Error('원본 미보유 세수 파일을 불러오지 못했습니다'));
  worker.onmessageerror=()=>finish(Error('미보유 세수 결과 전달 실패'));
  try{worker.postMessage(calculable.map(({id,poolSeed})=>({id,poolSeed})))}catch(error){finish(error)}
 });
 const byId=new Map(seeds.map(x=>[Number(x.id),x.seed]));
 return rows.map(row=>build(row,byId.get(row.id)));
}
root.NangmanUnrecruitedWash=Object.freeze({catalog,candidates,build,manualSave,load});
})(typeof window==='object'?window:globalThis);
