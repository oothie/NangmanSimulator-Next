self.window=self;
importScripts("../vendor/yysim/quick-latest/wasm-part-0.js","../vendor/yysim/quick-latest/wasm-part-1.js","../vendor/yysim/quick-latest/wasm-part-2.js","../vendor/yysim/quick-latest/wasm-part-3.js","../vendor/yysim/quick-latest/wasm-part-4.js","../vendor/yysim/quick-latest/wasm-part-5.js","../vendor/yysim/quick-latest/wasm-part-6.js","../vendor/yysim/quick-latest/wasm-part-7.js","../vendor/yysim/quick-latest/wasm_data.js","../vendor/yysim/quick-latest/core_glue.js","../vendor/yysim/data.js","./yysim-save-state.js");
let initialized;
async function initRaw(m){
 if(!initialized)initialized=(async()=>{if(!await initWasm()||!wasmInitEngine(TALENT_DATA,ZZ_DATA))throw Error('원본 WASM 초기화 실패')})();
 await initialized;
 const base=wasmGetState(),raw=m.raw;
 const state=self.YYWashSaveState.build({CenterID:m.account.CenterID,globalVariable:m.account.globalVariable,Items:[{ID:2601,Num:99999999}]},{raw}, {...base,vip:m.vip});
 if(!wasmSetState(state))throw Error('구매 가정 동료 상태 초기화 실패');
 const native=wasmGetState();
 for(const k of ['seed','role_id','salt','born_rc','zizhi','vip','has_born_talent'])if(String(native[k])!==String(state[k]))throw Error('원본 WASM 동료 상태 불일치: '+k);
 return native;
}
async function nativeView(m){
 const start=await initRaw(m),views={};
 const slotsList=m.slots?[Number(m.slots)]:m.summary?[4]:[1,2,3,4];
 const limit=m.rawOnly?100:Math.max(100,Math.min(50000,Math.floor(Number(m.limit)||6000)));
 const unit=m.rawOnly?'raw':m.unit==='pills'?'pills':'raw';
 if(slotsList.some(n=>![1,2,3,4].includes(n)))throw Error('개방 칸 오류');
 for(const slots of slotsList){
  if(!wasmSetState({...start,zizhi:150+slots,str_gift:start.str_gift+slots*100,con_gift:start.con_gift+slots*100}))throw Error('원시맥 개방 상태 오류');
  let raw=[],purples=[],prev=0;const lower=new Map(),shin=new Map();for(let i=1;i<=(unit==='raw'?Math.ceil(limit/slots):limit+1);i++){
   const r=wasmDoWash();if(!r||r.error||!Array.isArray(r.talents))throw Error('원본 세수 실행 실패');const pills=r.total_pills;if(unit==='pills'&&pills>limit)break;
   const beforeLower=new Map(lower),beforeShin=new Map(shin);
   const nearest=(id,type,lo,sh)=>id===251?null:type===248?[...sh.values()].filter(x=>x.id!==id).sort((a,b)=>b.raw-a.raw)[0]||null:lo.get(type)||null;
   r.talents.forEach((t,k)=>{
    const item=TALENT_DATA[t.id],q=item?.pinzhi,type=+item?.type,id=+t.id,n=(i-1)*slots+k+1,name=m.names[t.id]||item?.name||String(t.id);
    if(unit==='pills'||n<=limit){
     const rec={raw:n,wash:i,slot:k+1,id,name,quality:q,pills,pity:q===4&&!!r.was_pity};
     if(!m.summary)raw.push(rec);
     if(q===4){
      const conflict=nearest(id,type,lower,shin),priorWashConflict=nearest(id,type,beforeLower,beforeShin);
      purples.push({id,event:purples.length+1,raw:n,wash:i,name,pills,gapPills:pills-prev,pity:!!r.was_pity,conflict,priorWashConflict});prev=pills;
      if(type===248)shin.set(id,rec);
     }else if(q>=1&&q<4)lower.set(type,rec);
    }
   });
  }
  views[slots]={raw,purples};
 }
 return views;
}
self.addEventListener('message',async e=>{try{const m=e.data;self.postMessage({kind:'view',requestId:m.requestId,views:await nativeView(m)})}catch(error){self.postMessage({kind:'error',requestId:e.data.requestId,error:String(error.message||error)})}});
