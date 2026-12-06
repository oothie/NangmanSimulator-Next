/* Load unmodified, commit-pinned upstream AWASH from its public source CDN.
 * The site does not redistribute upstream's unlicensed runtime.
 * No save, seed, role information or worker message is sent to this CDN.
 */
'use strict';
const sourceBase='https://cdn.jsdelivr.net/gh/cunsesjh/yanyu_ios_guanxing@f42ab5db0ef2f109aec7ee1d50042b52f629cfee/web/shared/';
const nativeImport=self.importScripts.bind(self);
self.importScripts=(...files)=>nativeImport(...files.map(name=>new URL(name,sourceBase).href));
nativeImport(sourceBase+'awash-browser-checkpoint-worker.js');
