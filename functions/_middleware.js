/* Cloudflare Pages: do not serve GitHub project internals as web assets.
 * The site is static and keeps user saves in their own browser only.
 * Route filtering is narrow: icons and runtime JS remain static/free. */
const INTERNAL_PREFIXES=[
 '/.github/','/tests/','/tools/','/scripts/','/functions/',
 '/release-reports/','/docs/','/checkpoints/','/assets/archive_parts/',
 '/private-saves/','/local-saves/','/tests/private-fixtures/'
];
const INTERNAL_EXACT=new Set([
 '/README.md','/ENGINE_ASSETS_README.md','/.gitignore','/_routes.json',
 '/save.json','/latest_save.json','/ProxyPin.har','/.env',
 '/vendor/nangman-v350/inventory.json',
 '/vendor/sanbujin/drops/dungeon-v2-audit.js',
 '/vendor/sanbujin/drops/dungeon-v3-cross-audit.js',
 '/vendor/sanbujin/drops/dungeon-v3-inverse.js',
 '/vendor/sanbujin/drops/dungeon-v3-reverse-exact.js',
 '/vendor/sanbujin/drops/tomb-compare.js'
]);
function privatePath(pathname){
 let value=pathname;
 try{value=decodeURIComponent(value)}catch{return true}
 if(!value.startsWith('/'))return true;
 if(INTERNAL_EXACT.has(value)||INTERNAL_PREFIXES.some(prefix=>value.startsWith(prefix)))return true;
 if(/\.(?:har|pcap|pcapng|sqlite3?|db|pem|p12|pfx|key|bak|backup|zip|7z|apk)$/i.test(value))return true;
 if(/(?:^|\/)(?:latest[_-]?save|actual[_-]?save|personal[_-]?save|user[_-]?save|account[_-]?dump|account[_-]?export|session[_-]?export)/i.test(value))return true;
 return false;
}
export function onRequest(context){
 const pathname=new URL(context.request.url).pathname;
 if(privatePath(pathname))return new Response('Not found',{
  status:404,headers:{'Content-Type':'text/plain; charset=utf-8',
   'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
 });
 return context.next();
}
