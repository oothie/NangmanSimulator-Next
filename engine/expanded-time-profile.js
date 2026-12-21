/* A public duration preference, not a save-specific search parameter. */
(function(root){
'use strict';
const MINUTES=Object.freeze([10,30,60]);
function normalize(value){const n=Number(value);return MINUTES.includes(n)?n:10;}
function profile(value){
 const minutes=normalize(value),extraMinutes=minutes-10;
 return Object.freeze({minutes,extraMinutes,
  extraWaitMs:extraMinutes?extraMinutes*60000-5000:0,
  extraOuterMs:extraMinutes?extraMinutes*60000+15000:0,
  candidateLimit:minutes===60?20:minutes===30?16:12,
  prefixLimit:minutes===60?48:minutes===30?32:24});
}
function preference(){
 try{return normalize(root.localStorage.getItem('nangman-wash-expanded-minutes'));}catch(_){return 10;}
}
function savePreference(value){
 const n=normalize(value);
 try{root.localStorage.setItem('nangman-wash-expanded-minutes',String(n));}catch(_){}
 return n;
}
const api=Object.freeze({MINUTES,normalize,profile,preference,savePreference});
root.NangmanExpandedTime=api;if(typeof module!=='undefined')module.exports=api;
})(typeof self!=='undefined'?self:globalThis);
