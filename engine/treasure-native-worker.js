/* Original treasure calculation, isolated from rendering. */
'use strict';
self.window=self;
importScripts('../vendor/sanbujin/drops/treasure-v7-core.js?rev=20261211-server-restricted');
self.onmessage=e=>{
 const {id,save,today,daily}=e.data||{};
 try{const result=SBJTreasureV7.forecastSeries(save,{today,daily,days:60,tombEnabled:false});self.postMessage({id,result});}
 catch(error){self.postMessage({id,error:String(error?.message||'보물지도 계산 오류')});}
};
