// Exact yy-sim recruit seed derivation; isolated from all wash-search workers.
'use strict';
self.window=self;
importScripts('./quick-latest/wasm-part-0.js','./quick-latest/wasm-part-1.js',
 './quick-latest/wasm-part-2.js','./quick-latest/wasm-part-3.js',
 './quick-latest/wasm-part-4.js','./quick-latest/wasm-part-5.js',
 './quick-latest/wasm-part-6.js','./quick-latest/wasm-part-7.js',
 './quick-latest/wasm_data.js','./quick-latest/core_glue.js');
self.addEventListener('message',async ({data})=>{
 try{
  if(!Array.isArray(data)||data.length>33||data.some(x=>!Number.isSafeInteger(x?.id)||!Number.isSafeInteger(x?.poolSeed)))throw Error('미보유 세수 요청 형식 오류');
  if(!await initWasm())throw Error('원본 세수 WASM 초기화 실패');
  // Function is a pure export over a signed 32-bit pool seed.
  const seeds=data.map(({id,poolSeed})=>({id,seed:wasmBornTalentFromPool(poolSeed|0)}));
  if(seeds.some(x=>!Number.isSafeInteger(x.seed)||x.seed<=0))throw Error('원본 미보유 세수 시드를 생성하지 못했습니다');
  self.postMessage({ok:true,seeds});
 }catch(error){self.postMessage({ok:false,error:String(error?.message||error)})}
});
