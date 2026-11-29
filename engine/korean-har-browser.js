/* Korean ProxyPin HAR -> save.json. Accept any save DBVersion matching the existing crypto and payload structure. Entirely local. */
(function(global){'use strict';
 const encoder=new TextEncoder(), decoder=new TextDecoder('utf-8',{fatal:true});
 const utf=s=>encoder.encode(s), maxFile=36*1024*1024, maxData=12*1024*1024;
 function fail(text){throw new Error(text)}
 function b64(s,limit){if(typeof s!=='string'||!s.length||s.length>limit*2)fail('암호문 크기 오류');let raw;try{raw=atob(s)}catch{fail('Base64 데이터 오류')}if(raw.length<8||raw.length>limit||raw.length%4)fail('암호문 길이 오류');return Uint8Array.from(raw,c=>c.charCodeAt(0))}
 function keyFrom(account,server){const a=utf(account.slice(0,5)+'d3cym');const parts=new Uint8Array(16);parts.set(a);if(server)parts.set(server,10);else parts.fill(48,10);return parts}
 function xxtea(cipher,key){if(cipher.length<8||cipher.length%4||cipher.length>maxData+8)fail('한국판 암호문 형식 오류');const words=cipher.length>>>2, v=new Uint32Array(words), k=new Uint32Array(4), kd=new Uint8Array(16);kd.set(key.subarray(0,16));for(let i=0;i<cipher.length;i++)v[i>>>2]|=cipher[i]<<((i&3)*8);for(let i=0;i<16;i++)k[i>>>2]|=kd[i]<<((i&3)*8);kd.fill(0);
 const rounds=6+Math.floor(52/words), delta=0x9e3779b9;let sum=Math.imul(rounds,delta)>>>0,y=v[0];
 for(let r=0;r<rounds;r++){const e=(sum>>>2)&3;for(let p=words-1;p>0;p--){const z=v[p-1],mix=((((z>>>5)^(y<<2))+((y>>>3)^(z<<4)))^((sum^y)+(k[(p&3)^e]^z)))>>>0;y=v[p]=(v[p]-mix)>>>0;}const z=v[words-1],mix=((((z>>>5)^(y<<2))+((y>>>3)^(z<<4)))^((sum^y)+(k[e]^z)))>>>0;y=v[0]=(v[0]-mix)>>>0;sum=(sum-delta)>>>0;}
 const len=v[words-1];if(len>(words-1)*4||len<(words-1)*4-3||len>maxData)fail('한국판 복호화 키 또는 길이 불일치');const out=new Uint8Array(len);for(let i=0;i<len;i++)out[i]=(v[i>>>2]>>>((i&3)*8))&255;v.fill(0);k.fill(0);return out}
 function headers(side){const m=new Map();const hs=side?.headers;if(!Array.isArray(hs)||hs.length>256)return null;for(const h of hs){const name=String(h.name||'').toLowerCase(),value=String(h.value??'');if(!name||name.length>80||value.length>4096||(m.has(name)&&m.get(name)!==value))return null;m.set(name,value)}return m}
 function source(url){try{const u=new URL(url);return u.protocol==='http:'&&u.hostname==='wlfy_korea.blue8.cn'&&!u.port&&u.pathname==='/api_command'&&!u.hash&&!u.username&&!u.password}catch{return false}}
 function payloadText(res){const content=res?.content;if(!content||typeof content.text!=='string'||content.text.length>maxFile)return null;const raw=content.encoding==='base64'?atob(content.text):content.text;return raw}
 function textBytes(bytes){return decoder.decode(bytes)}
 // The 8-byte envelope prefix is a zero-padded save DBVersion, not the APK version.
 // Only formats compatible with the existing Korean XXTEA + deflate pipeline are accepted.
 function saveVersion(header,dbVersion){
  if(!/^[0-9]{8}$/.test(header)||Number(header)===0)return false;
  if(typeof dbVersion!=='string'&&typeof dbVersion!=='number')return false;
  const version=String(dbVersion);
  if(!/^[0-9]{1,8}$/.test(version))return false;
  return Number(version)===Number(header);
 }
 function inflateFallback(data){
  const P=global.pako;
  if(!P||typeof P.Inflate!=='function')fail('이 브라우저에서 압축 해제 엔진을 사용할 수 없습니다. Safari·Chrome·Firefox를 최신 버전으로 업데이트해 주세요.');
  const worker=new P.Inflate();
  let size=0,parts=[],overLimit=false;
  worker.onData=chunk=>{
   size+=chunk.length;
   if(size>maxData){overLimit=true;return}
   parts.push(chunk);
  };
  for(let i=0;i<data.length;i+=65536){
   if(overLimit)break;
   worker.push(data.subarray(i,Math.min(i+65536,data.length)),i+65536>=data.length);
   if(worker.err)fail('세이브 압축 해제 실패');
  }
  if(overLimit)fail('JSON 크기 제한 초과');
  if(!worker.ended||worker.err)fail('세이브 압축 데이터가 손상되었습니다.');
  const result=new Uint8Array(size);
  let offset=0;for(const part of parts){result.set(part,offset);offset+=part.length}
  return result;
 }
 async function inflate(data){if(typeof DecompressionStream==='undefined')return inflateFallback(data);const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate'));const reader=stream.getReader();let chunks=[],length=0;try{while(true){const {value,done}=await reader.read();if(done)break;length+=value.byteLength;if(length>maxData){await reader.cancel();fail('JSON 크기 제한 초과')}chunks.push(value)}}finally{reader.releaseLock()}const result=new Uint8Array(length);let offset=0;for(const chunk of chunks){result.set(chunk,offset);offset+=chunk.length}return result}
 function readFileText(file){
  if(typeof file.text==='function')return file.text();
  return new Promise((resolve,reject)=>{
   if(typeof FileReader==='undefined')return reject(Error('이 브라우저는 파일 읽기를 지원하지 않습니다.'));
   const reader=new FileReader();
   reader.onload=()=>resolve(String(reader.result||''));
   reader.onerror=()=>reject(reader.error||Error('파일 읽기 실패'));
   reader.readAsText(file,'utf-8');
  });
 }
 async function convert(file){if(!file||file.size>maxFile||file.size<10)fail('HAR 크기가 올바르지 않습니다 (최대 36MB).');let obj;try{obj=JSON.parse(await readFileText(file))}catch{fail('HAR JSON 형식 또는 파일 읽기 오류')}const entries=obj?.log?.entries;if(!Array.isArray(entries)||entries.length>10000)fail('ProxyPin HAR 파일이 아닙니다.');const ordered=entries.filter(e=>e&&typeof e==='object').sort((a,b)=>String(a.startedDateTime||'').localeCompare(String(b.startedDateTime||'')));
 let account='',session='',area='',server=null,downloadCount=0,matchedCount=0,lastError='';for(const e of ordered){const req=e.request,res=e.response;if(!req||!res||res.status!==200||!source(req.url))continue;const h=headers(req),rh=headers(res);if(!h||!rh)continue;const acc=h.get('acc')||'',sess=h.get('session')||'',ar=h.get('area')||'',cmd=h.get('command');if(cmd==='startGame'&&rh.has('k')&&rh.has('s')){account='';session='';area='';server=null;try{if(acc.length<5||acc.length>128||!(/^[\x21-\x7e]+$/).test(acc))continue;const candidate=xxtea(b64(rh.get('k'),4096),keyFrom(acc,null));const clean=candidate.length===6&&candidate.every(c=>c>=33&&c<=126);if(clean&&/^[1-9][0-9]{0,5}$/.test(ar)&&rh.get('s')===sess&&sess){server=candidate;account=acc;session=sess;area=ar}}catch{}continue}
 if(cmd!=='download')continue;downloadCount++;if(!server||account!==acc||session!==sess||area!==ar||rh.get('plaintext')!=='1')continue;matchedCount++;
 try{let payload=JSON.parse(payloadText(res));if(payload.code!==0)continue;const fullKey=keyFrom(account,server),psw=xxtea(b64(payload.extra,4096),fullKey);if(psw.length!==8||!psw.every(c=>c>=33&&c<=126))continue;const inner=new Uint8Array(16);inner.set(psw);inner.set(utf('d3tczm6d'),8);const envelope=b64(payload.data,maxData);const envelopeVersion=textBytes(envelope.slice(0,8));if(!/^[0-9]{8}$/.test(envelopeVersion)||Number(envelopeVersion)===0)fail('세이브 버전 헤더 형식 불일치');const compressed=xxtea(envelope.subarray(8),inner);const jsonBytes=await inflate(compressed),jsonText=textBytes(jsonBytes),data=JSON.parse(jsonText);if(!data||typeof data!=='object'||!data.MainRole||Number(data.MainRole.ID)<0||!('Roles' in data)||!('Rnds' in data)||!('globalVariable' in data)||!saveVersion(envelopeVersion,data.DBVersion)||String(data.ServerID)!==area||data.EncryptID!==account)continue;server.fill(0);psw.fill(0);inner.fill(0);fullKey.fill(0);return new Blob([jsonBytes],{type:'application/json'})}catch(err){if(err.message?.startsWith('이 브라우저는'))throw err;lastError=String(err?.message||err).slice(0,100)}}
 if(!downloadCount)fail('HAR에 클라우드 다운로드(download) 요청이 없습니다. ProxyPin에서 전체 요청을 내보냈는지 확인하세요.');
 if(!matchedCount)fail('다운로드 응답 '+downloadCount+'개를 찾았지만 선행 startGame 인증 정보와 연결되지 않았습니다. 시작부터 다운로드까지 같은 HAR에 포함해 주세요.');
 fail('다운로드 응답 '+matchedCount+'개를 찾았지만 복호화·구조 검증에 실패했습니다.'+(lastError?' 원인: '+lastError:''))}
 global.NangmanHarOffline=Object.freeze({convert});
})(window);
