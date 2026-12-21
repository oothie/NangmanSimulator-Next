import './expanded-time-profile.js?rev=20261221-time-v128';
/* Independent stateful WASM worker. Never retry a mutating command. */
export class NativeWorkerEngine {
 constructor(source,kind){this.source=source;this.kind=kind;this.worker=null;this.pending=new Map();this.seq=0;this.boot=null;this.ready=false;this.epoch=0;this.tail=Promise.resolve();}
 mount(){
  if(this.worker)return this.worker;
  const worker=new Worker(new URL(this.source,document.baseURI));this.worker=worker;
  worker.onmessage=e=>{
   if(worker!==this.worker||e.data?.kind!==this.kind)return;
   const p=this.pending.get(e.data.requestId);if(!p)return;
   if(e.data.progress){try{p.progress?.(e.data.data)}catch{}return;}
   this.pending.delete(e.data.requestId);clearTimeout(p.timer);
   if(e.data.ok)p.resolve(e.data.data);else p.reject(Error(e.data.data?.error||'계산 실패'));
  };
  worker.onerror=()=>{if(worker===this.worker)this.stop(Error('계산 워커 실행 오류'),!this.ready);};
  worker.onmessageerror=()=>{if(worker===this.worker)this.stop(Error('계산 결과 전달 오류'),!this.ready);};
  return worker;
 }
 stop(error,preserveBoot=false){
  // A ready worker failure invalidates every queued command for that state.
  // Initial bootstrap retries may continue in the same epoch, since no save was applied.
  if(this.ready){this.epoch++;this.tail=Promise.resolve();}
  this.worker?.terminate();this.worker=null;this.ready=false;if(!preserveBoot)this.boot=null;
  for(const p of this.pending.values()){clearTimeout(p.timer);p.reject(error);}this.pending.clear();
 }
 request(op,payload,progress){
  const worker=this.mount(),requestId=++this.seq;
  const extended=op==='auto-search'&&payload?.searchMode==='expanded'&&payload?.continuationOnly===true?globalThis.NangmanExpandedTime.profile(payload.expandedMinutes):null;
  const limit=op==='inspect-route'?180000:op==='auto-search'?(payload?.searchMode==='expanded'?(extended?.extraOuterMs||615000):300000):60000;
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{
    if(!this.pending.has(requestId))return;
    this.stop(Error('엔진 응답 시간 초과 ('+Math.round(limit/1000)+'초)'),op==='init');
   },limit);
   this.pending.set(requestId,{resolve,reject,progress,timer});
   try{worker.postMessage({kind:'nangman-engine-command',requestId,op,payload});}
   catch(error){clearTimeout(timer);this.pending.delete(requestId);reject(error);}
  });
 }
 init(){
  if(this.ready)return Promise.resolve({ready:true});
  if(this.boot)return this.boot;
  const epoch=this.epoch;
  const start=async()=>{
   try{const result=await this.request('init');if(epoch!==this.epoch)throw Error('탐색 중단');this.ready=true;return result;}
   catch(first){
    if(epoch!==this.epoch)throw Error('탐색 중단');
    this.stop(first,true);
    try{const result=await this.request('init');if(epoch!==this.epoch)throw Error('탐색 중단');this.ready=true;return result;}
    catch(second){if(epoch!==this.epoch)throw Error('탐색 중단');this.stop(second);throw Error('WASM 초기화 재시도 실패: '+String(second?.message||second));}
   }
  };
  const boot=start();this.boot=boot;
  boot.then(()=>{if(this.boot===boot)this.boot=null},()=>{if(this.boot===boot)this.boot=null});
  return boot;
 }
 call(op,payload,progress){
  if(op==='init')return this.init();
  const epoch=this.epoch;
  // Each instance is stateful: serialize requests rather than allowing two
  // callers to mutate the same WASM snapshot concurrently.
  const run=async()=>{
   if(epoch!==this.epoch)throw Error('탐색 중단');
   // A worker failure discards state. Do not silently initialize a new
   // default state and then perform a command against the wrong character.
   if(!this.ready&&!this.boot)throw Error('계산 엔진을 다시 연결하세요.');
   if(this.boot)await this.boot;
   if(epoch!==this.epoch||!this.ready)throw Error('계산 엔진을 다시 연결하세요.');
   return this.request(op,payload,progress);
  };
  const next=this.tail.then(run,run);this.tail=next.catch(()=>{});return next;
 }
 cancel(){if(!this.ready)this.epoch++;this.stop(Error('탐색 중단'));this.tail=Promise.resolve();}
 close(){this.cancel();}
}
