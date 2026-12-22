/* SPDX-License-Identifier: GPL-3.0-only; ScriptHub derivative. */
/* Adapter: GPL-3.0-only; derived from ScriptHub b943361f11be5795b3eb10f9cc4e5497642922fc. See vendor/script-hub/NOTICE.md. */
(function(){
const __rtTarget=typeof $loon==='string'?'loon':typeof $task!=='undefined'&&typeof $task?.fetch==='function'?'qx':typeof $environment!=='undefined'&&$environment?.['surge-version']?'surge':null;
const __rtHost={request:typeof $request==='undefined'?undefined:$request,codecs:(function(legacy,native={}){
  let legacyProvider;
  const text=value=>{if(typeof value==='symbol')throw new TypeError('Cannot convert a Symbol to a string');return String(value);};
  const dictionary=value=>{if(value===undefined||value===null)return {};if(typeof value!=='object'&&typeof value!=='function')throw new TypeError('Options must be an object');return value;};
  const arrayBufferLength=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'byteLength').get;
  const typedPrototype=Object.getPrototypeOf(Uint8Array.prototype),typedGet=name=>Object.getOwnPropertyDescriptor(typedPrototype,name).get,dataGet=name=>Object.getOwnPropertyDescriptor(DataView.prototype,name).get;
  const typedName=Object.getOwnPropertyDescriptor(typedPrototype,Symbol.toStringTag).get,typedLength=typedGet('length'),typedBuffer=typedGet('buffer'),typedOffset=typedGet('byteOffset'),typedBytes=typedGet('byteLength'),dataBuffer=dataGet('buffer'),dataOffset=dataGet('byteOffset'),dataBytes=dataGet('byteLength'),setBytes=Uint8Array.prototype.set;
  const inputBytes=value=>{
    if(value===undefined)return new Uint8Array(0);
    let length;try{length=arrayBufferLength.call(value);}catch{}
    if(length!==undefined)return new Uint8Array(value,0,length);
    if(ArrayBuffer.isView(value)){
      const typed=typedName.call(value)!==undefined,buffer=(typed?typedBuffer:dataBuffer).call(value),offset=(typed?typedOffset:dataOffset).call(value),size=(typed?typedBytes:dataBytes).call(value);
      arrayBufferLength.call(buffer);return new Uint8Array(buffer,offset,size);
    }
    throw new TypeError('Expected an ArrayBuffer or view');
  };
  const scalar=(s,index)=>{let cp=s.charCodeAt(index),read=1;if(cp>=0xd800&&cp<=0xdbff){const low=s.charCodeAt(index+1);if(low>=0xdc00&&low<=0xdfff){cp=0x10000+((cp-0xd800)<<10)+(low-0xdc00);read=2;}else cp=0xfffd;}else if(cp>=0xdc00&&cp<=0xdfff)cp=0xfffd;return {cp,read};};
  const sequence=cp=>cp<=0x7f?[cp]:cp<=0x7ff?[0xc0|(cp>>6),0x80|(cp&63)]:cp<=0xffff?[0xe0|(cp>>12),0x80|((cp>>6)&63),0x80|(cp&63)]:[0xf0|(cp>>18),0x80|((cp>>12)&63),0x80|((cp>>6)&63),0x80|(cp&63)];
  const encoderInstances=new WeakSet();
  const encoderBrand=value=>{if(!encoderInstances.has(value))throw new TypeError('Illegal TextEncoder receiver');};
  class TextEncoder{
    constructor(){encoderInstances.add(this);}
    get encoding(){encoderBrand(this);return 'utf-8';}
    encode(input=undefined){encoderBrand(this);const s=input===undefined?'':text(input),out=[];for(let i=0;i<s.length;){const point=scalar(s,i);out.push(...sequence(point.cp));i+=point.read;}return new Uint8Array(out);}
    encodeInto(input,destination){encoderBrand(this);if(arguments.length<2)throw new TypeError('Two arguments required');const s=text(input);if(typedName.call(destination)!=='Uint8Array')throw new TypeError('Uint8Array destination required');const capacity=typedLength.call(destination);let read=0,written=0;while(read<s.length){const point=scalar(s,read),bytes=sequence(point.cp);if(written+bytes.length>capacity)break;setBytes.call(destination,bytes,written);written+=bytes.length;read+=point.read;}return {read,written};}
  }
  const decoders=new WeakMap(),decoderState=value=>{const state=decoders.get(value);if(!state)throw new TypeError('Illegal TextDecoder receiver');return state;};
  const reset=state=>{state.point=0;state.seen=0;state.need=0;state.lower=0x80;state.upper=0xbf;};
  class TextDecoder{
    constructor(label='utf-8',options=undefined){
      const encoding=text(label).replace(/^[\t\n\f\r ]+|[\t\n\f\r ]+$/g,'').toLowerCase(),opts=dictionary(options),fatal=!!opts.fatal,ignoreBOM=!!opts.ignoreBOM;
      let delegate;
      if(typeof native.TextDecoder==='function'){try{delegate=new native.TextDecoder(encoding,{fatal,ignoreBOM});}catch(error){if(error.name!=='RangeError')throw error;}}
      if(!delegate&&!['utf-8','utf8','unicode-1-1-utf-8','unicode11utf8','unicode20utf8','x-unicode20utf8'].includes(encoding)){
        if(!legacy)throw new RangeError('Encoding provider unavailable');
        if(!legacyProvider)legacyProvider=legacy();
        delegate=new legacyProvider.TextDecoder(encoding,{fatal,ignoreBOM});
      }
      const state={fatal,ignoreBOM,delegate,stream:false,bom:false};reset(state);decoders.set(this,state);
    }
    get encoding(){const state=decoderState(this);return state.delegate?state.delegate.encoding:'utf-8';}
    get fatal(){return decoderState(this).fatal;}
    get ignoreBOM(){return decoderState(this).ignoreBOM;}
    decode(input=undefined,options=undefined){
      const state=decoderState(this),bytes=inputBytes(input),opts=dictionary(options),stream=!!opts.stream,out=[];
      if(state.delegate)return state.delegate.decode(bytes,{stream});
      if(!state.stream){reset(state);state.bom=false;}state.stream=stream;
      const emit=cp=>{if(!state.bom){state.bom=true;if(cp===0xfeff&&!state.ignoreBOM)return;}out.push(cp<=0xffff?String.fromCharCode(cp):String.fromCharCode(0xd800+((cp-0x10000)>>10),0xdc00+((cp-0x10000)&1023)));};
      const error=()=>{reset(state);if(state.fatal)throw new TypeError('Invalid UTF-8 data');emit(0xfffd);};
      for(let i=0;i<bytes.length;i++){
        const b=bytes[i];
        if(!state.need){
          if(b<=0x7f){emit(b);continue;}
          if(b>=0xc2&&b<=0xdf){state.need=1;state.point=b&31;continue;}
          if(b>=0xe0&&b<=0xef){state.need=2;state.point=b&15;if(b===0xe0)state.lower=0xa0;if(b===0xed)state.upper=0x9f;continue;}
          if(b>=0xf0&&b<=0xf4){state.need=3;state.point=b&7;if(b===0xf0)state.lower=0x90;if(b===0xf4)state.upper=0x8f;continue;}
          error();continue;
        }
        if(b<state.lower||b>state.upper){error();i--;continue;}
        state.lower=0x80;state.upper=0xbf;state.point=(state.point<<6)|(b&63);state.seen++;
        if(state.seen===state.need){const cp=state.point;reset(state);emit(cp);}
      }
      if(!stream&&state.need)error();return out.join('');
    }
  }
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  class PortableInvalidCharacterError extends Error{get name(){return 'InvalidCharacterError';}get code(){return 5;}get [Symbol.toStringTag](){return 'DOMException';}}
  const invalid=()=>{throw typeof DOMException==='function'?new DOMException('Invalid Base64 character','InvalidCharacterError'):new PortableInvalidCharacterError('Invalid Base64 character');};
  function atob(value){if(!arguments.length)throw new TypeError('One argument required');let s=text(value).replace(/[\t\n\f\r ]/g,'');if(s.length%4===0)s=s.replace(/==?$/,'');if(s.length%4===1||/[^A-Za-z0-9+/]/.test(s))invalid();let bits=0,buffer=0,out='';for(let i=0;i<s.length;i++){buffer=(buffer<<6)|alphabet.indexOf(s[i]);bits+=6;if(bits>=8){bits-=8;out+=String.fromCharCode((buffer>>bits)&255);}}return out;}
  function btoa(value){if(!arguments.length)throw new TypeError('One argument required');const s=text(value);let out='';for(let i=0;i<s.length;i+=3){const a=s.charCodeAt(i),b=s.charCodeAt(i+1),c=s.charCodeAt(i+2);if(a>255||b>255||c>255)invalid();const word=(a<<16)|((b||0)<<8)|(c||0);out+=alphabet[(word>>>18)&63]+alphabet[(word>>>12)&63]+(i+1<s.length?alphabet[(word>>>6)&63]:'=')+(i+2<s.length?alphabet[word&63]:'=');}return out;}
  return {TextEncoder,TextDecoder,atob,btoa};
})((undefined),{TextDecoder:typeof TextDecoder==='undefined'?undefined:TextDecoder}),response:typeof $response==='undefined'?undefined:$response,done:$done,http:typeof $httpClient==='undefined'?undefined:$httpClient,task:typeof $task==='undefined'?undefined:$task,prefs:typeof $prefs==='undefined'?undefined:$prefs,store:typeof $persistentStore==='undefined'?undefined:$persistentStore,notifyQx:typeof $notify==='undefined'?undefined:$notify,notify:typeof $notification==='undefined'?undefined:$notification,argument:typeof $argument==='undefined'?undefined:$argument,environment:typeof $environment==='undefined'?undefined:$environment,script:typeof $script==='undefined'?undefined:$script,loon:typeof $loon==='undefined'?undefined:$loon,utils:typeof $utils==='undefined'?undefined:$utils,compression:undefined,crypto:typeof $crypto==='undefined'?undefined:$crypto,aes:undefined,global:globalThis,setTimeout:typeof setTimeout==='undefined'?undefined:setTimeout,url:undefined};
const __rtContexts={"response":{"qx":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"statusCode","responseTrailers":null,"scriptStartTime":"absent","binaryField":"bodyBytes","store":{"style":"prefs","read":"valueForKey","write":"setValueForKey","remove":"removeValueForKey","undefinedDeletes":false},"http":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"notification":{"root":"$notify","open":"open-url","media":"media-url","action":null,"openAction":null,"stringLink":false,"delay":false},"completion":{"statusEncoding":"line","synthetic":"flat"},"argument":"absent"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"to":"qx","argumentSchema":{"kind":"object","enumValues":{},"fields":{"homePromoCards":"boolean","homeMallFeed":"boolean","aiLuckyFloat":"boolean","mineMedalRow":"boolean","mineGiftCard":"boolean","mineCalendar":"boolean"}}},"surge":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"status","responseTrailers":"trailers","scriptStartTime":"epoch-seconds","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":false},"http":{"responseTrailers":"trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"policy","timeoutMs":1000,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":false}},"notification":{"root":"$notification.post","open":"url","media":"media-url","action":"action","openAction":"open-url","stringLink":false,"delay":false},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"string"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"to":"surge","argumentSchema":{"kind":"object","enumValues":{},"fields":{"homePromoCards":"boolean","homeMallFeed":"boolean","aiLuckyFloat":"boolean","mineMedalRow":"boolean","mineGiftCard":"boolean","mineCalendar":"boolean"}}}}},__rtConfig=__rtContexts[__rtHost.response===undefined?'request':'response']?.[__rtTarget];
if(!__rtConfig)throw new Error('Unregistered HTTP source/target declaration');


const __rtRunSource=(0,function(__rtScope){with(__rtScope){return(function(){
/* WayX: author source */
(()=>{var re=Object.defineProperty;var z=r=>{throw TypeError(r)};var ne=(r,e,t)=>e in r?re(r,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):r[e]=t;var $=(r,e,t)=>ne(r,typeof e!="symbol"?e+"":e,t),G=(r,e,t)=>e.has(r)||z("Cannot "+t);var l=(r,e,t)=>(G(r,e,"read from private field"),t?t.call(r):e.get(r)),L=(r,e,t)=>e.has(r)?z("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(r):e.set(r,t),x=(r,e,t,s)=>(G(r,e,"write to private field"),s?s.call(r,t):e.set(r,t),t),m=(r,e,t)=>(G(r,e,"access private method"),t);var v=(function(){switch(!0){case(typeof $task<"u"||typeof $prefs<"u"):return"Quantumult X";case typeof $loon<"u":return"Loon";case typeof $rocket<"u":return"Shadowrocket";case typeof Egern<"u":return"Egern";case!!(typeof $environment<"u"&&$environment?.["surge-version"]):return"Surge";case!!(typeof $environment<"u"&&$environment?.["stash-version"]):return"Stash";case typeof Cloudflare<"u":return"Worker";case!!(typeof process<"u"&&process?.versions?.node):return"Node.js";default:return}})();var b,R,U,p,a=class a{static error(...e){if(!(l(a,p)<1)){switch(v){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":case"Quantumult X":default:e=e.map(t=>`\u274C ${t}`);break;case"Worker":case"Node.js":e=e.map(t=>`\u274C ${t?.stack??t}`);break}a.log(...e)}}static info(...e){l(a,p)<3||(e=e.map(t=>`\u2139\uFE0F ${t}`),a.log(...e))}static get logLevel(){switch(l(a,p)){case 0:return"OFF";case 1:return"ERROR";case 2:return"WARN";case 3:default:return"INFO";case 4:return"DEBUG";case 5:return"ALL"}}static set logLevel(e){switch(typeof e){case"string":e=e.toLowerCase();break;case"number":break;default:e="warn";break}switch(e){case 0:case"off":x(a,p,0);break;case 1:case"error":x(a,p,1);break;case 2:case"warn":case"warning":default:x(a,p,2);break;case 3:case"info":x(a,p,3);break;case 4:case"debug":x(a,p,4);break;case 5:case"all":x(a,p,5);break}}static warn(...e){l(a,p)<2||(e=e.map(t=>`\u26A0\uFE0F ${t}`),a.log(...e))}};b=new WeakMap,R=new WeakMap,U=new WeakMap,p=new WeakMap,L(a,b,new Map([])),L(a,R,[]),L(a,U,new Map([])),$(a,"clear",()=>{}),$(a,"count",(e="default")=>{switch(l(a,b).has(e)){case!0:l(a,b).set(e,l(a,b).get(e)+1);break;case!1:l(a,b).set(e,0);break}a.log(`${e}: ${l(a,b).get(e)}`)}),$(a,"countReset",(e="default")=>{switch(l(a,b).has(e)){case!0:l(a,b).set(e,0),a.log(`${e}: ${l(a,b).get(e)}`);break;case!1:a.warn(`Counter "${e}" doesn\u2019t exist`);break}}),$(a,"debug",(...e)=>{l(a,p)<4||(e=e.map(t=>`\u{1F171}\uFE0F ${t}`),a.log(...e))}),$(a,"exception",(...e)=>a.error(...e)),$(a,"group",e=>l(a,R).unshift(e)),$(a,"groupEnd",()=>l(a,R).shift()),L(a,p,3),$(a,"log",(...e)=>{l(a,p)!==0&&(e=e.flatMap(t=>{switch(typeof t){case"object":return[JSON.stringify(t)];case"bigint":case"number":case"boolean":return[t.toString()];case"string":return t.split(/\r?\n/u);default:return[t]}}),l(a,R).forEach(t=>{e=e.map(s=>`  ${s}`),e.unshift(`\u25BC ${t}:`)}),e=["",...e],console.log(e.join(`
`)))}),$(a,"time",(e="default")=>l(a,U).set(e,Date.now())),$(a,"timeEnd",(e="default")=>l(a,U).delete(e)),$(a,"timeLog",(e="default")=>{let t=l(a,U).get(e);t?a.log(`${e}: ${Date.now()-t}ms`):a.warn(`Timer "${e}" doesn\u2019t exist`)});var k=a;var I,J,S=class S{static escape(e){let t={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};return e.replace(/[&<>"']/g,s=>t[s])}static get(e={},t="",s=void 0){Array.isArray(t)||(t=S.toPath(t));let n=t.reduce((i,o)=>Object(i)[o],e);return n===void 0?s:n}static merge(e,...t){var s,n;if(e==null)return e;for(let i of t)if(i!=null)for(let o of Object.keys(i)){let c=i[o],u=e[o];switch(!0){case(m(s=S,I,J).call(s,c)&&m(n=S,I,J).call(n,u)):e[o]=S.merge(u,c);break;case(c instanceof Map&&u instanceof Map):if(c.size>0)for(let[y,h]of c)u.set(y,h);break;case(c instanceof Set&&u instanceof Set):if(c.size>0)for(let y of c)u.add(y);break;case(c instanceof Map&&c.size===0&&u!==void 0):case(c instanceof Set&&c.size===0&&u!==void 0):break;case c!==void 0:e[o]=c;break}}return e}static omit(e={},t=[]){return Array.isArray(t)||(t=[t.toString()]),t.forEach(s=>S.unset(e,s)),e}static pick(e={},t=[]){Array.isArray(t)||(t=[t.toString()]);let s=Object.entries(e).filter(([n,i])=>t.includes(n));return Object.fromEntries(s)}static set(e,t,s){return Array.isArray(t)||(t=S.toPath(t)),t.slice(0,-1).reduce((n,i,o)=>Object(n[i])===n[i]?n[i]:n[i]=/^\d+$/.test(t[o+1])?[]:{},e)[t[t.length-1]]=s,e}static toPath(e){return e.replace(/\[(\d+)\]/g,".$1").split(".").filter(Boolean)}static unescape(e){let t={"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'"};return e.replace(/&amp;|&lt;|&gt;|&quot;|&#39;/g,s=>t[s])}static unset(e={},t=""){return Array.isArray(t)||(t=S.toPath(t)),t.reduce((n,i,o)=>o===t.length-1?(delete n[i],!0):Object(n)[i],e)}};I=new WeakSet,J=function(e){if(e===null||typeof e!="object")return!1;let t=Object.getPrototypeOf(e);return t===null||t===Object.prototype},L(S,I);var w=S;var Q={100:"Continue",101:"Switching Protocols",102:"Processing",103:"Early Hints",200:"OK",201:"Created",202:"Accepted",203:"Non-Authoritative Information",204:"No Content",205:"Reset Content",206:"Partial Content",207:"Multi-Status",208:"Already Reported",226:"IM Used",300:"Multiple Choices",301:"Moved Permanently",302:"Found",304:"Not Modified",307:"Temporary Redirect",308:"Permanent Redirect",400:"Bad Request",401:"Unauthorized",402:"Payment Required",403:"Forbidden",404:"Not Found",405:"Method Not Allowed",406:"Not Acceptable",407:"Proxy Authentication Required",408:"Request Timeout",409:"Conflict",410:"Gone",411:"Length Required",412:"Precondition Failed",413:"Content Too Large",414:"URI Too Long",415:"Unsupported Media Type",416:"Range Not Satisfiable",417:"Expectation Failed",418:"I'm a teapot",421:"Misdirected Request",422:"Unprocessable Entity",423:"Locked",424:"Failed Dependency",425:"Too Early",426:"Upgrade Required",428:"Precondition Required",429:"Too Many Requests",431:"Request Header Fields Too Large",451:"Unavailable For Legal Reasons",500:"Internal Server Error",501:"Not Implemented",502:"Bad Gateway",503:"Service Unavailable",504:"Gateway Timeout",505:"HTTP Version Not Supported",506:"Variant Also Negotiates",507:"Insufficient Storage",508:"Loop Detected",510:"Not Extended",511:"Network Authentication Required"};function C(r={}){switch(v){case"Surge":r.policy&&w.set(r,"headers.X-Surge-Policy",r.policy),k.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${new Date().getTime()/1e3-$script.startTime} \u79D2`),$done(r);break;case"Loon":r.policy&&(r.node=r.policy),k.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`),$done(r);break;case"Stash":r.policy&&w.set(r,"headers.X-Stash-Selected-Proxy",encodeURI(r.policy)),k.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`),$done(r);break;case"Egern":k.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(r);break;case"Shadowrocket":k.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(r);break;case"Quantumult X":switch(r.policy&&w.set(r,"opts.policy",r.policy),r=w.pick(r,["status","url","headers","body","bodyBytes"]),typeof r.status){case"number":r.status=`HTTP/1.1 ${r.status} ${Q[r.status]}`;break;case"string":case"undefined":break;default:throw new TypeError(`${Function.name}: \u53C2\u6570\u7C7B\u578B\u9519\u8BEF, status \u5FC5\u987B\u4E3A\u6570\u5B57\u6216\u5B57\u7B26\u4E32`)}r.body instanceof ArrayBuffer?(r.bodyBytes=r.body,delete r.body):ArrayBuffer.isView(r.body)?(r.bodyBytes=r.body.buffer.slice(r.body.byteOffset,r.body.byteLength+r.body.byteOffset),delete r.body):r.body&&delete r.bodyBytes,k.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(r);break;case"Worker":k.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");break;case"Node.js":k.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),process.exit(1);break;default:k.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");break}}var d,q,V,Y,H,X,A=class A{static parse(e){let t={};switch(typeof e){case"string":{let s=e.replace(/^\?/,"");if(!s)break;let n=Object.fromEntries(s.split("&").filter(Boolean).map(i=>{var y,h;let[o="",c=""]=i.split("=",2);return[m(y=A,d,X).call(y,o).replace(/\[([^\[\]]+)\]/g,".$1"),m(h=A,d,X).call(h,c).replace(/\"/g,"")]}));Object.keys(n).forEach(i=>w.set(t,i,n[i]));break}case"object":{if(e!==null){let s={};Object.keys(e).forEach(n=>w.set(s,n,e[n])),t=s}break}case"undefined":t={};break}return t}static stringify(e={}){if(!e||typeof e!="object")return"";let t=[];return Object.keys(e).forEach(s=>{var n;return m(n=A,d,q).call(n,e,s,t)}),t.length===0?"":t.map(([s,n])=>{var i,o,c;return`${m(o=A,d,H).call(o,m(i=A,d,V).call(i,s))}=${m(c=A,d,H).call(c,n)}`}).join("&")}};d=new WeakSet,q=function(e,t,s){var i;let n=w.get(e,t);if(n!==void 0){if(n===null){s.push([t,""]);return}if(Array.isArray(n)){n.forEach((o,c)=>{var u;o!==void 0&&m(u=A,d,q).call(u,e,`${t}[${c}]`,s)});return}if(m(i=A,d,Y).call(i,n)){Object.keys(n).forEach(o=>{var c;return m(c=A,d,q).call(c,e,`${t}.${o}`,s)});return}s.push([t,String(n)])}},V=function(e){let[t,...s]=w.toPath(e);return s.reduce((n,i)=>/^\d+$/.test(i)?`${n}[${i}]`:`${n}.${i}`,t)},Y=function(e){if(e===null||typeof e!="object"||Array.isArray(e))return!1;let t=Object.getPrototypeOf(e);return t===null||t===Object.prototype},H=function(e){return encodeURIComponent(e)},X=function(e){return decodeURIComponent(e.replace(/\+/g," "))},L(A,d);var D=A;var K={homePromoCards:!0,homeMallFeed:!0,aiLuckyFloat:!0,mineMedalRow:!0,mineGiftCard:!0,mineCalendar:!0},se=["dUFBKi7Hcs6JAetP"],ie="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_",P=new Int16Array(128).fill(-1);for(let r=0;r<64;r++)P[ie.charCodeAt(r)]=r;P[43]=62;P[47]=63;var E=new Uint8Array([99,124,119,123,242,107,111,197,48,1,103,43,254,215,171,118,202,130,201,125,250,89,71,240,173,212,162,175,156,164,114,192,183,253,147,38,54,63,247,204,52,165,229,241,113,216,49,21,4,199,35,195,24,150,5,154,7,18,128,226,235,39,178,117,9,131,44,26,27,110,90,160,82,59,214,179,41,227,47,132,83,209,0,237,32,252,177,91,106,203,190,57,74,76,88,207,208,239,170,251,67,77,51,133,69,249,2,127,80,60,159,168,81,163,64,143,146,157,56,245,188,182,218,33,16,255,243,210,205,12,19,236,95,151,68,23,196,167,126,61,100,93,25,115,96,129,79,220,34,42,144,136,70,238,184,20,222,94,11,219,224,50,58,10,73,6,36,92,194,211,172,98,145,149,228,121,231,200,55,109,141,213,78,169,108,86,244,234,101,122,174,8,186,120,37,46,28,166,180,198,232,221,116,31,75,189,139,138,112,62,181,102,72,3,246,14,97,53,87,185,134,193,29,158,225,248,152,17,105,217,142,148,155,30,135,233,206,85,40,223,140,161,137,13,191,230,66,104,65,153,45,15,176,84,187,22]),f=new Uint8Array(256);for(let r=0;r<256;r++)f[E[r]]=r;function oe(r){return(r<<1^(r&128?27:0))&255}function W(r,e){let t=0;for(let s=0;s<8;s++)e&1&&(t^=r),r=oe(r),e>>=1;return t}var T=new Uint32Array(256),N=new Uint32Array(256),M=new Uint32Array(256),B=new Uint32Array(256);for(let r=0;r<256;r++){let e=f[r],t=(W(e,14)<<24|W(e,9)<<16|W(e,13)<<8|W(e,11))>>>0;T[r]=t,N[r]=(t>>>8|t<<24)>>>0,M[r]=(t>>>16|t<<16)>>>0,B[r]=(t>>>24|t<<8)>>>0}function ae(r){let e=[1,2,4,8,16,32,64,128,27,54],t=new Uint32Array(44);for(let n=0;n<4;n++)t[n]=(r.charCodeAt(n*4)<<24|r.charCodeAt(n*4+1)<<16|r.charCodeAt(n*4+2)<<8|r.charCodeAt(n*4+3))>>>0;for(let n=4;n<44;n++){let i=t[n-1];(n&3)===0&&(i=(E[i>>>16&255]<<24|E[i>>>8&255]<<16|E[i&255]<<8|E[i>>>24&255])>>>0,i=(i^e[(n>>2)-1]<<24)>>>0),t[n]=(t[n-4]^i)>>>0}let s=new Uint32Array(44);for(let n=0;n<4;n++)s[n]=t[40+n],s[40+n]=t[n];for(let n=1;n<10;n++){let i=(10-n)*4,o=n*4;for(let c=0;c<4;c++){let u=t[i+c];s[o+c]=(T[E[u>>>24&255]]^N[E[u>>>16&255]]^M[E[u>>>8&255]]^B[E[u&255]])>>>0}}return s}var ce=se.map(ae);function Z(r,e,t,s){let n=((r[e]<<24|r[e+1]<<16|r[e+2]<<8|r[e+3])^s[0])>>>0,i=((r[e+4]<<24|r[e+5]<<16|r[e+6]<<8|r[e+7])^s[1])>>>0,o=((r[e+8]<<24|r[e+9]<<16|r[e+10]<<8|r[e+11])^s[2])>>>0,c=((r[e+12]<<24|r[e+13]<<16|r[e+14]<<8|r[e+15])^s[3])>>>0;for(let O=4;O<40;O+=4){let j=(T[n>>>24]^N[c>>>16&255]^M[o>>>8&255]^B[i&255]^s[O])>>>0,_=(T[i>>>24]^N[n>>>16&255]^M[c>>>8&255]^B[o&255]^s[O+1])>>>0,ee=(T[o>>>24]^N[i>>>16&255]^M[n>>>8&255]^B[c&255]^s[O+2])>>>0,te=(T[c>>>24]^N[o>>>16&255]^M[i>>>8&255]^B[n&255]^s[O+3])>>>0;n=j,i=_,o=ee,c=te}let u=((f[n>>>24]<<24|f[c>>>16&255]<<16|f[o>>>8&255]<<8|f[i&255])^s[40])>>>0,y=((f[i>>>24]<<24|f[n>>>16&255]<<16|f[c>>>8&255]<<8|f[o&255])^s[41])>>>0,h=((f[o>>>24]<<24|f[i>>>16&255]<<16|f[n>>>8&255]<<8|f[c&255])^s[42])>>>0,F=((f[c>>>24]<<24|f[o>>>16&255]<<16|f[i>>>8&255]<<8|f[n&255])^s[43])>>>0;t[e]=u>>>24,t[e+1]=u>>>16&255,t[e+2]=u>>>8&255,t[e+3]=u&255,t[e+4]=y>>>24,t[e+5]=y>>>16&255,t[e+6]=y>>>8&255,t[e+7]=y&255,t[e+8]=h>>>24,t[e+9]=h>>>16&255,t[e+10]=h>>>8&255,t[e+11]=h&255,t[e+12]=F>>>24,t[e+13]=F>>>16&255,t[e+14]=F>>>8&255,t[e+15]=F&255}function ue(r){let e=r.trim(),t=e.length;for(;t>0&&e.charCodeAt(t-1)===61;)t--;let s=t*3>>2,n=new Uint8Array(s),i=0;for(let o=0;o<t;o+=4){let c=P[e.charCodeAt(o)],u=o+1<t?P[e.charCodeAt(o+1)]:0,y=o+2<t?P[e.charCodeAt(o+2)]:0,h=o+3<t?P[e.charCodeAt(o+3)]:0;if(c<0||u<0||y<0||h<0)return null;let F=c<<18|u<<12|y<<6|h;i<s&&(n[i++]=F>>>16&255),i<s&&(n[i++]=F>>>8&255),i<s&&(n[i++]=F&255)}return n}function le(r,e){let t=[],s="",n=0;for(;n<e;){let i=r[n++];if(i<128)s+=String.fromCharCode(i);else if((i&224)===192&&n<e)s+=String.fromCharCode((i&31)<<6|r[n++]&63);else if((i&240)===224&&n+1<e)s+=String.fromCharCode((i&15)<<12|(r[n++]&63)<<6|r[n++]&63);else if((i&248)===240&&n+2<e){let o=(i&7)<<18|(r[n++]&63)<<12|(r[n++]&63)<<6|r[n++]&63;o-=65536,s+=String.fromCharCode(55296|o>>10,56320|o&1023)}s.length>=4096&&(t.push(s),s="")}return s&&t.push(s),t.join("")}function fe(r){let e=ue(r);if(!e||e.length===0||(e.length&15)!==0)return null;let t=new Uint8Array(e.length);for(let s of ce){if(Z(e,0,t,s),t[0]!==123&&t[0]!==91)continue;for(let o=16;o<e.length;o+=16)Z(e,o,t,s);let n=t[t.length-1];if(n<1||n>16||n>t.length)continue;let i=!0;for(let o=t.length-n;o<t.length;o++)if(t[o]!==n){i=!1;break}if(i)return le(t,t.length-n)}return null}function g(r){return JSON.stringify({busiCode:"BASE000",code:1,content:r,handler:"CLIENT",loginState:1,msg:"\u6210\u529F",status:"SUCCESS",version:"101"})}function de(r,e){if(typeof r=="boolean")return r;if(typeof r=="number")return r!==0;if(typeof r=="string"){let t=r.trim().toLowerCase();if(!t||t.startsWith("{{{"))return e;if(t==="true"||t==="1"||t==="on"||t==="yes")return!0;if(t==="false"||t==="0"||t==="off"||t==="no")return!1}return e}function pe(){let r={...K};if(typeof $argument<"u"&&$argument!==null){let e=null;if(typeof $argument=="string")try{e=$argument.trim().startsWith("{")?JSON.parse($argument):D.parse($argument)}catch{e=D.parse($argument)}else typeof $argument=="object"&&(e=$argument);if(e&&typeof e=="object"){for(let t of Object.keys(K))if(t in e){let s=e[t];if(typeof s=="string"&&s.trim().startsWith("{{{"))continue;r[t]=de(s,K[t])}}}return r}function ye(r,e){if(/\/resource\/m\/sys\/app\/adposNew(?:\?|$)/.test(r))return g(null);if(/\/resource\/m\/sys\/(?:homePage|menu)\/contactor\/modules(?:\?|$)/.test(r))return g({contactno:"",contacttacticno:"",isPop:0,planCode:"",popupLinkUrl:"",positionCode:"",tactic:null});if(/\/resource\/m\/sys\/homePage\/common\/modules(?:\?|$)/.test(r))return e.homePromoCards?g({apiabtest:[],contactPlanNo:"",contactTacticNo:"",experimentLocation:0,exprimentType:0,hitExpriment:0,planCode:"",positionCode:"F101",tacticGlobalInfo:null,tacticList:[]}):null;if(/\/resource\/m\/aigc\/showAIButton(?:\?|$)/.test(r))return e.aiLuckyFloat?g({bubbleData:null,bubbleScheme:null,bubbleType:0,enlargeIconUrl:"",iconUrl:"",link:"",showAISearch:!1,showButton:!1}):null;if(/\/resource\/m\/eorder\/product\/popHomepageFeedList(?:\?|$)/.test(r))return e.homeMallFeed?g([]):null;if(/\/resource\/user\/task\/taskMenuPushBar(?:\?|$)/.test(r))return g({desc:"",link:"",status:0,taskPlanNo:"",taskTacticGroupNo:""});if(/\/resource\/m\/sys\/app\/carousel(?:\?|$)/.test(r))return g({imgUrl:"",notifyInfos:[]});if(/\/resource\/m\/activity\/newDormantUser(?:\?|$)/.test(r))return g({businessRegion:"CN",campaign:null});if(/\/resource\/seckill\/ar\/campaignBaseInfo(?:\?|$)/.test(r))return g(null);if(/\/resource\/m\/sys\/base\/myLittleLuck(?:\?|$)/.test(r))return e.mineMedalRow?g({clickUrl:"",column:"",isShow:0,medalLevelName:"",medalLevelPicActive:"",myPageList:[],subjectHeading:"",subtitle:""}):null;if(/\/resource\/m\/sys\/base\/myMedalWallPreview(?:\?|$)/.test(r))return e.mineMedalRow?g({clickUrl:"",medalList:[]}):null;if(/\/resource\/m\/promotion\/giftCard\/topPage(?:\?|$)/.test(r))return e.mineGiftCard?g({cardList:[],column:"",jumpType:0,placard:"",presentMsg:""}):null;if(/\/resource\/m\/growUp\/calendarList(?:\?|$)/.test(r))return e.mineCalendar?g({bgPic:"",calendarLastMonthReportEnter:{lastMonthReportLink:"",lastMonthReportLinkContent:"",lastMonthReportOpened:!1},calendarList:[]}):null}function me(r){let e=r?.content;return e&&typeof e=="object"&&"luckyfe.luckincoffee.ios.flash.config"in e&&(e["luckyfe.luckincoffee.ios.flash.config"]='{"flashSwitch":false}'),r}function ge(r){let e=r?.content;if(!e||typeof e!="object")return r;let t=String(e.positionCode||"");return t==="F104"||/^(F103|F108|F109|F110|F111|F113)$/.test(t)?(e.tacticList=[],r):(Array.isArray(e.tacticList)&&(e.tacticList=e.tacticList.map(s=>(!s||!Array.isArray(s.moduleInfos)||(s.moduleInfos=s.moduleInfos.filter(n=>{let i=String(n?.positionCode||"");return i==="F101002"||i==="F101003"?!0:!(/^F101(001|004|005|006|007|008|009|010|012|013)$/.test(i)||/^F104/.test(i))})),s)).filter(s=>!s||!Array.isArray(s.moduleInfos)||s.moduleInfos.length>0)),r)}function he(r){let e=r?.content;if(!Array.isArray(e))return r;for(let t of e)if(!(!t||!Array.isArray(t.visualEffectList))&&t.planType==="V108"){for(let s of t.visualEffectList)if(typeof s?.visualEffect=="string")try{let n=JSON.parse(s.visualEffect);n&&typeof n=="object"&&n.badgeConfig&&(n.badgeConfig=null,s.visualEffect=JSON.stringify(n))}catch{}}return r}function $e(r){let e=r?.content?.commodityList;if(Array.isArray(e))for(let t of e)t&&typeof t=="object"&&t.advertisingInfo&&(t.advertisingInfo=null);return r}function ke(){if(typeof $request>"u"||typeof $response>"u"){C({});return}let r=$request.url||"",e=pe(),t=ye(r,e);if(t!==void 0){t===null?C({}):C({body:t});return}let s=$response.body;if(!s||typeof s!="string"){C({});return}let n=s.trim(),i=n;if(!n.startsWith("{")&&!n.startsWith("[")&&(i=fe(n),!i)){C({});return}let o;try{o=JSON.parse(i)}catch{C({});return}let c=o;if(/\/resource\/m\/sys\/config\/value(?:\?|$)/.test(r))c=me(o);else if(/\/resource\/m\/sys\/common\/modules(?:\?|$)/.test(r))c=ge(o);else if(/\/resource\/m\/sys\/visual\/effect\/modules(?:\?|$)/.test(r))c=he(o);else if(/\/resource\/core\/v3\/product\/menuAdditional(?:\?|$)/.test(r))c=$e(o);else{C({});return}C({body:JSON.stringify(c)})}ke();})();

/* WayX: end author source */
}).call(this);}});

/* WayX: API adapter */
const __rtApplyApis=(0,function (config, host, run) {
    const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
    const fail = message => { throw new TypeError('Converter API: ' + message); };
    const source = config.apiPlan.source;
    const target = config.apiPlan.target;
    const headers = (function (headers) {
        if (headers === undefined || headers === null)
            return headers;
        if (typeof headers !== 'object' || Array.isArray(headers))
            throw new TypeError('Header dictionary required');
        const lowerCaseHeaders = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
        const key = prop => typeof prop === 'string' ? prop.toLowerCase() : prop;
        return new Proxy(lowerCaseHeaders, {
            get: (target, prop, receiver) => {
                if (prop === 'hasOwnProperty')
                    return name => Object.prototype.hasOwnProperty.call(target, key(name));
                if (prop === 'propertyIsEnumerable')
                    return name => Object.prototype.propertyIsEnumerable.call(target, key(name));
                if (typeof prop === 'string' && !Object.prototype.hasOwnProperty.call(target, key(prop)) && ['toString', 'toLocaleString', 'valueOf', 'constructor'].includes(prop))
                    return Reflect.get(target, prop, receiver);
                return Reflect.get(target, key(prop), receiver);
            },
            set: (target, prop, value) => Reflect.defineProperty(target, key(prop), { value, writable: true, enumerable: true, configurable: true }),
            deleteProperty: (target, prop) => Reflect.deleteProperty(target, key(prop)),
            has: (target, prop) => Reflect.has(target, key(prop)),
            defineProperty: (target, prop, descriptor) => {
                if (key(prop) !== prop && !descriptor.configurable)
                    throw new TypeError('Case-insensitive Header descriptors must be configurable');
                return Reflect.defineProperty(target, key(prop), descriptor);
            },
            getOwnPropertyDescriptor: (target, prop) => { const d = Reflect.getOwnPropertyDescriptor(target, key(prop)); return d && key(prop) !== prop ? Object.assign({}, d, { configurable: true }) : d; },
        });
    });
    const abLength = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, 'byteLength').get;
    const typed = Object.getPrototypeOf(Uint8Array.prototype);
    const get = name => Object.getOwnPropertyDescriptor(typed, name).get;
    const tag = Object.getOwnPropertyDescriptor(typed, Symbol.toStringTag).get;
    const bytes = value => {
        let length;
        try {
            length = abLength.call(value);
        }
        catch { }
        if (length !== undefined)
            return new Uint8Array(value, 0, length);
        if (ArrayBuffer.isView(value)) {
            const isTyped = tag.call(value) !== undefined, getter = name => isTyped ? get(name).call(value) : Object.getOwnPropertyDescriptor(DataView.prototype, name).get.call(value);
            return new Uint8Array(getter('buffer'), getter('byteOffset'), getter('byteLength'));
        }
        return fail('binary body requires BufferSource');
    };
    const binary = value => {
        if (ArrayBuffer.isView(value))
            return true;
        try {
            abLength.call(value);
            return true;
        }
        catch {
            return false;
        }
    };
    const buffer = value => { const b = bytes(value); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
    const binaryBody = value => { const field = target.binaryField, alternate = field === 'body' ? 'bodyBytes' : 'body'; return binary(value[field]) ? value[field] : binary(value[alternate]) ? value[alternate] : undefined; };
    const status = value => {
        if (typeof value === 'number' && Number.isInteger(value) && value >= 100 && value <= 599)
            return value;
        const m = typeof value === 'string' && /^HTTP\/[\d.]+\s+(\d{3})(?:\s.*)?$/.exec(value);
        if (m)
            return status(Number(m[1]));
        return fail('invalid HTTP status');
    };
    const statusLine = value => { const code = status(value); return typeof value === 'string' && /^HTTP\/[\d.]+\s+\d{3}\s+\S/.test(value) ? value : 'HTTP/1.1 ' + code + ' ' + ({ 100: 'Continue', 101: 'Switching Protocols', 102: 'Processing', 103: 'Early Hints', 200: 'OK', 201: 'Created', 202: 'Accepted', 203: 'Non-Authoritative Information', 204: 'No Content', 205: 'Reset Content', 206: 'Partial Content', 207: 'Multi-Status', 208: 'Already Reported', 226: 'IM Used', 300: 'Multiple Choices', 301: 'Moved Permanently', 302: 'Found', 303: 'See Other', 304: 'Not Modified', 307: 'Temporary Redirect', 308: 'Permanent Redirect', 400: 'Bad Request', 401: 'Unauthorized', 402: 'Payment Required', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 406: 'Not Acceptable', 407: 'Proxy Authentication Required', 408: 'Request Timeout', 409: 'Conflict', 410: 'Gone', 411: 'Length Required', 412: 'Precondition Failed', 413: 'Content Too Large', 414: 'URI Too Long', 415: 'Unsupported Media Type', 416: 'Range Not Satisfiable', 417: 'Expectation Failed', 418: "I'm a teapot", 421: 'Misdirected Request', 422: 'Unprocessable Entity', 423: 'Locked', 424: 'Failed Dependency', 425: 'Too Early', 426: 'Upgrade Required', 428: 'Precondition Required', 429: 'Too Many Requests', 431: 'Request Header Fields Too Large', 451: 'Unavailable For Legal Reasons', 500: 'Internal Server Error', 501: 'Not Implemented', 502: 'Bad Gateway', 503: 'Service Unavailable', 504: 'Gateway Timeout', 505: 'HTTP Version Not Supported', 506: 'Variant Also Negotiates', 507: 'Insufficient Storage', 508: 'Loop Detected', 510: 'Not Extended', 511: 'Network Authentication Required' }[code] || 'Status'); };
    function trailers(value) {
        if (Array.isArray(value))
            return value.map(row => {
                if (!row || typeof row !== 'object')
                    return fail('trailer array requires field/value strings');
                const field = row.field, entry = row.value;
                if (typeof field !== 'string' || typeof entry !== 'string')
                    return fail('trailer array requires field/value strings');
                return { field, value: entry };
            });
        if (!value || typeof value !== 'object')
            return fail('trailers require a dictionary or field/value array');
        return Object.assign({}, headers(value));
    }
    const headerView = value => headers(config.to === 'surge' && Array.isArray(value) ? Object.fromEntries(trailers(value).map(row => [row.field, row.value])) : value);
    function trailerView(result, sourceField, targetField, available) {
        if (targetField && sourceField !== targetField) {
            const present = own(result, targetField), value = result[targetField];
            delete result[targetField];
            if (available && sourceField && present && value !== undefined) {
                const fields = trailers(value);
                result[sourceField] = headers(Array.isArray(fields) ? Object.fromEntries(fields.map(row => [row.field, row.value])) : fields);
            }
        }
        return result;
    }
    const requestParts = value => typeof value === 'string' ? /^(https?):\/\/([^/?#]+)([^#]*)/i.exec(value) : null;
    const originalRequest = requestParts(host.request && host.request.url);
    const rawPath = parts => parts[3] ? (parts[3][0] === '?' ? '/' : '') + parts[3] : '/';
    function view(value, requestRole = false) {
        if (value === undefined)
            return undefined;
        const result = Object.assign({}, value);
        if (requestRole && false && originalRequest) {
            if (!own(result, 'scheme'))
                result.scheme = originalRequest[1].toLowerCase();
            if (!own(result, 'path'))
                result.path = rawPath(originalRequest);
        }
        ;
        if (requestRole && false && config.to === 'qx' && !own(result, 'id') && host.request && typeof host.request.sessionIndex === 'string') {
            result.id = host.request.sessionIndex;
        }
        const nativeHeaders = value.headers;
        if (nativeHeaders !== undefined)
            result.headers = headerView(nativeHeaders);
        if (!requestRole)
            trailerView(result, "h2_trailers", target.responseTrailers, true);
        if (own(value, target.responseStatus)) {
            result["status"] = status(value[target.responseStatus]);
            if ("status" !== target.responseStatus)
                delete result[target.responseStatus];
        }
        const data = binaryBody(value);
        {
            if (data !== undefined && (typeof result.body !== 'string')) {
                const body = bytes(data);
                result.body = config.to === 'qx' && true && true && ("response" === (requestRole ? 'request' : 'response') || requestRole && false)
                    ? (function (value, data, decoder) {
                        const headers = value.headers || {};
                        const header = name => headers[Object.keys(headers).find(key => key.toLowerCase() === name)];
                        const type = String(header('content-type') || '');
                        const charset = /;\s*charset\s*=\s*["']?([^;"'\s]+)/i.exec(type)?.[1];
                        if (charset && !/^utf-?8$/i.test(charset))
                            return data;
                        if (type && !/^(?:text\/|application\/(?:[\w.+-]+\+)?(?:json|xml)(?:\s*;|\s*$))/i.test(type.trim()))
                            return data;
                        const encoding = header('content-encoding');
                        if (encoding && !/^identity$/i.test(String(encoding).trim()))
                            return data;
                        return new decoder('utf-8', { fatal: true }).decode(data);
                    })(value, body, host.codecs.TextDecoder)
                    : body;
            }
            delete result.bodyBytes;
        }
        return result;
    }
    const request = view(host.request, true);
    const response = view(host.response);
    let completed = false;
    const finish = value => { completed = true; return host.done(value); };
    function message(value, synthetic) {
        if (!value || typeof value !== 'object' || Array.isArray(value))
            return fail('completion requires an object');
        const out = Object.assign({}, value);
        if (!synthetic && false && false && own(out, 'path')) {
            if (typeof out.path !== 'string' || !out.path.startsWith('/') || /[\r\n]/.test(out.path))
                fail('QX request path must be an absolute request path');
            if (config.to !== 'qx') {
                if (!originalRequest)
                    fail('QX request path requires the original HTTP URL');
                if (!own(out, 'url') || out.url === (host.request && host.request.url))
                    out.url = originalRequest[1] + '://' + originalRequest[2] + out.path;
                delete out.path;
            }
        }
        if (own(out, 'statusCode') && !own(out, 'status'))
            out.status = out.statusCode;
        delete out.statusCode;
        if (own(out, 'status'))
            out.status = target.completion.statusEncoding === 'line' ? statusLine(out.status) : status(out.status);
        if (own(out, 'headers')) {
            if (!out.headers || typeof out.headers !== 'object' || Array.isArray(out.headers))
                fail('completion headers require a dictionary');
            out.headers = Object.assign({}, headers(out.headers));
        }
        if (own(out, 'bodyBytes')) {
            out.body = bytes(out.bodyBytes);
            delete out.bodyBytes;
        }
        if (binary(out.body)) {
            if (target.binaryField === 'bodyBytes') {
                out.bodyBytes = buffer(out.body);
                delete out.body;
            }
            else
                out.body = bytes(out.body);
        }
        if (config.to === 'surge') {
            ;
            if (own(out, 'h2_trailers') && true && true && true && !synthetic)
                out.trailers = out.h2_trailers;
            for (const key of ['h2_trailers', 'node', 'policy'])
                delete out[key];
            if (own(out, 'trailers')) {
                if (!synthetic && out.trailers !== undefined)
                    out.trailers = trailers(out.trailers);
                else
                    delete out.trailers;
            }
        }
        for (const key of Object.keys(out))
            if (!['url', 'headers', 'body', 'bodyBytes', 'status', 'abort', ...(config.to === 'qx' && false && !synthetic ? ['path'] : []), ...(config.to === 'loon' ? ['h2_trailers'] : []), ...(config.to === 'surge' ? ['trailers'] : [])].includes(key)) {
                if (config.to === 'qx')
                    delete out[key];
                else
                    fail('unmapped completion field: ' + key);
            }
        if (target.completion.synthetic === 'flat')
            delete out.abort;
        if (target.completion.synthetic === 'flat' && !synthetic && true && own(out, 'headers') && !own(out, 'body') && !own(out, 'bodyBytes') && true) {
            const original = host.response;
            const data = original && binaryBody(original);
            if (data !== undefined && data !== null)
                out.bodyBytes = buffer(data);
            else if (typeof original?.body === 'string')
                out.body = original.body;
            else
                delete out.headers;
        }
        return out;
    }
    function done(value) {
        if (completed)
            return;
        if (['task', 'network', 'generic'].includes("response"))
            return finish(value ?? {});
        if (value === undefined || value === null)
            return finish({});
        if (value === response || value === request) {
            const out = {};
            for (const k of ['url', 'headers', 'body', 'bodyBytes', 'h2_trailers', ...(["h2_trailers"]), ...([]), "status"])
                if (own(value, k))
                    out[k] = value[k];
            value = out;
        }
        if (typeof value === 'string')
            value = { body: value };
        let synthetic = false, payload = value;
        if (value && typeof value === 'object' && own(value, 'response')) {
            synthetic = true;
            payload = value.response;
        }
        else
            ;
        const out = message(payload, synthetic);
        if (synthetic) {
            if (target.completion.synthetic === 'flat') {
                fail('QX synthetic response requires an echo declaration');
                return finish(out);
            }
            return finish({ response: out });
        }
        return finish(out);
    }
    function transport(input, style, method) {
        if (typeof input === 'string')
            input = { url: input };
        if (!input || typeof input !== 'object' || typeof input.url !== 'string')
            return fail('HTTP request requires url');
        const http = style === 'promise' ? config.apiPlan.qxHttp : source.http;
        const options = style === 'promise' ? (input.opts || {}) : input;
        const verb = String(method || input.method || 'GET').toLowerCase();
        if (!config.apiPlan.methods.includes(verb))
            return fail('HTTP method unavailable: ' + verb);
        const req = { url: input.url };
        if (own(input, 'headers'))
            req.headers = Object.assign({}, input.headers);
        let requestBody = own(input, 'body') ? input.body : undefined;
        if (requestBody === undefined && style === 'promise' && own(input, 'bodyBytes'))
            requestBody = input.bodyBytes;
        if (requestBody !== undefined) {
            if (binary(requestBody))
                req[target.binaryField] = target.http.style === 'promise' ? buffer(requestBody) : bytes(requestBody);
            else
                req.body = requestBody;
        }
        const mapped = {};
        for (const semantic of ['redirect', 'cookie', 'tls'])
            mapped[target.http[semantic]] = own(options, http[semantic]) ? options[http[semantic]] : http.defaults[semantic];
        if (own(options, http.policy)) {
            const policyValue = options[http.policy];
            if (policyValue === http.directPolicy)
                mapped["policy"] = target.http.directPolicy;
            else if (config.to === 'surge' && typeof policyValue === 'string' && policyValue.includes(','))
                mapped['policy-descriptor'] = policyValue;
            else
                mapped["policy"] = policyValue;
        }
        if (style === 'callback' && input['body-base64'] && "loon" !== config.to) {
            if (typeof input.body !== 'string')
                fail('body-base64 requires a String body');
            const raw = host.codecs.atob(input.body), data = new Uint8Array(raw.length);
            for (let i = 0; i < raw.length; i++)
                data[i] = raw.charCodeAt(i);
            delete req.body;
            req[target.binaryField] = target.http.style === 'promise' ? buffer(data) : data;
        }
        if (target.http.style === 'promise') {
            req.method = verb.toUpperCase();
            req.opts = mapped;
            return { req, verb };
        }
        Object.assign(req, mapped);
        if (http.timeoutMs !== null && target.http.timeoutMs !== null && own(input, 'timeout'))
            req.timeout = input.timeout * http.timeoutMs / target.http.timeoutMs;
        for (const key of ['binary-mode', 'body-base64', 'alpn'])
            if (style === 'callback' && own(input, key) && (key !== 'body-base64' || "loon" === config.to) && (key !== 'alpn' || "loon" === config.to))
                req[key] = input[key];
        if (style === 'promise')
            req['binary-mode'] = true;
        return { req, verb };
    }
    const http = {};
    for (const method of config.apiPlan.methods)
        http[method] = (input, callback) => {
            if (typeof callback !== 'function')
                return fail('HTTP callback required');
            const plan = transport(input, 'callback', method);
            if (target.http.style === 'callback') {
                const fn = host.http && host.http[method];
                if (typeof fn !== 'function')
                    return fail('native HTTP method unavailable');
                return fn.call(host.http, plan.req, (error, r, data) => {
                    if (error)
                        return callback(error, r, data);
                    if (!r)
                        return callback('HTTP transport returned no response', r, data);
                    const result = Object.assign({}, r, { headers: headerView(r.headers || {}) });
                    trailerView(result, "h2_trailers", target.http.responseTrailers, true);
                    result.status = status(r[target.responseStatus]);
                    return callback(null, result, data);
                });
            }
            return host.task.fetch(plan.req).then(r => {
                if (!r)
                    return callback('HTTP transport returned no response', undefined, undefined);
                return callback(null, { status: status(r.statusCode), headers: headers(r.headers || {}) }, input && input['binary-mode'] && own(r, 'bodyBytes') ? bytes(r.bodyBytes) : r.body);
            }, e => callback(e && e.error || e, undefined, undefined));
        };
    const nativeStore = target.store.style === 'prefs' ? host.prefs : host.store;
    const storageKey = key => {
        if (key === undefined) {
            const name = "\u745E\u5E78\u5496\u5561\u51C0\u5316";
            if (!name)
                return fail('source storage default key needs source script name');
            return name;
        }
        if (typeof key !== 'string')
            return fail('storage key must be String');
        return key;
    };
    const store = { read: key => nativeStore[target.store.read](storageKey(key)), write: (value, key) => {
            key = storageKey(key);
            if (value === null || (value === undefined && true))
                return target.store.remove ? nativeStore[target.store.remove](key) : nativeStore[target.store.write](null, key);
            if (typeof value !== 'string')
                return fail('storage value must be String or deletion marker');
            return nativeStore[target.store.write](value, key);
        } };
    store.remove = () => {
        if (config.to === 'loon')
            return host.store.remove();
        if (config.to === 'qx') {
            host.prefs.removeAllValues();
            return;
        }
        return;
    };
    ;
    ;
    function notify(title = '', subtitle = '', body = '', option, delay) {
        if ("loon" === config.to)
            return config.to === 'qx' ? host.notifyQx(title, subtitle, body, option) : host.notify.post(title, subtitle, body, option, delay);
        const raw = typeof option === 'object' && option !== null ? option : {}, mapped = {};
        const open = typeof option === 'string' && true ? option : raw["openUrl"];
        const copy = raw['clipboard'];
        if (typeof open === 'string') {
            if (config.to === 'surge') {
                mapped.action = 'open-url';
                mapped.url = open;
            }
            else
                mapped[target.notification.open] = open;
        }
        if (typeof copy === 'string') {
            if (config.to === 'surge') {
                delete mapped.url;
                mapped.action = 'clipboard';
                mapped.text = copy;
            }
            else if (config.to === 'qx')
                mapped['update-pasteboard'] = copy;
        }
        const media = raw["mediaUrl"];
        if (typeof media === 'string') {
            if (/^https?:\/\//i.test(media))
                mapped["media-url"] = media;
            else if (config.to === 'surge') {
                const uri = /^data:(image\/(?:png|jpeg|gif|webp));base64,([\s\S]*)$/i.exec(media);
                let data = uri ? uri[2] : media, decoded;
                try {
                    decoded = host.codecs.atob(data);
                }
                catch { }
                if (decoded) {
                    let mime = decoded.startsWith('\x89PNG\r\n\x1a\n') ? 'image/png' : decoded.startsWith('\xff\xd8\xff') ? 'image/jpeg' : /^GIF8[79]a/.test(decoded) ? 'image/gif' : decoded.startsWith('RIFF') && decoded.slice(8, 12) === 'WEBP' ? 'image/webp' : undefined;
                    if (mime && (!uri || uri[1].toLowerCase() === mime)) {
                        mapped['media-base64'] = host.codecs.btoa(decoded);
                        mapped['media-base64-mime'] = mime;
                    }
                }
            }
        }
        const post = config.to === 'qx' ? host.notifyQx : host.notify.post.bind(host.notify);
        return Object.keys(mapped).length ? post(title, subtitle, body, mapped) : post(title, subtitle, body);
    }
    let argument = target.argument === 'absent' ? undefined : host.argument;
    if (config.to === 'qx') {
        const env = host.environment || {}, variables = env.variables;
        let payload = variables && own(variables, '_rt_argument') ? variables._rt_argument : undefined;
        if (payload === undefined && typeof env.sourcePath === 'string') {
            const fragment = env.sourcePath.indexOf('#');
            if (fragment >= 0)
                for (const part of env.sourcePath.slice(fragment + 1).split('&')) {
                    const eq = part.indexOf('=');
                    if (eq >= 0 && part.slice(0, eq) === '_rt_argument') {
                        payload = decodeURIComponent(part.slice(eq + 1));
                        break;
                    }
                }
        }
        if (payload !== undefined) {
            const text = String(payload);
            const envelope = JSON.parse(text.startsWith('{') ? text : decodeURIComponent(text));
            if (!envelope || typeof envelope !== 'object' || !own(envelope, 'value'))
                fail('invalid Quantumult X argument payload');
            argument = envelope.value;
            if (typeof envelope.storeKey === 'string' && envelope.storeKey.startsWith('wayx.arguments.') && host.prefs) {
                try {
                    const saved = host.prefs.valueForKey(envelope.storeKey);
                    if (saved !== undefined && saved !== null) {
                        const value = JSON.parse(saved);
                        if (typeof argument === 'string') {
                            if (typeof value !== 'string')
                                throw Error('expected a JSON string');
                            argument = value;
                        }
                        else {
                            if (!value || typeof value !== 'object' || Array.isArray(value))
                                throw Error('expected a JSON object');
                            const merged = Object.assign({}, argument);
                            for (const key of Object.keys(value)) {
                                if (!own(merged, key) || typeof merged[key] !== typeof value[key])
                                    throw Error('unknown argument or incompatible type: ' + key);
                                merged[key] = value[key];
                            }
                            argument = merged;
                        }
                    }
                }
                catch (error) {
                    console.log('WayX ignored invalid saved arguments for ' + envelope.storeKey + ': ' + error.message);
                }
            }
        }
    }
    if (config.argumentSchema && true && typeof argument === 'string')
        argument = JSON.parse(argument);
    const script = Object.assign({}, host.script, { name: "\u745E\u5E78\u5496\u5561\u51C0\u5316" });
    if (script && script.startTime !== undefined) {
        const t = script.startTime;
        script.startTime = t instanceof Date ? t : new Date(t * 1000);
    }
    const environment = Object.assign({}, host.environment);
    const overlay = {
        $request: request, $response: response, $done: done, $script: script,
        $task: undefined, $httpClient: http,
        $prefs: undefined, $persistentStore: store,
        $notify: undefined, $notification: { post: notify },
        $argument: argument, $environment: environment, $loon: config.to === 'loon' ? host.loon : undefined
    };
    overlay.$utils = (function (host, config) {
        if ("loon" === config.to && host.utils && typeof host.utils.gzip === 'function' && typeof host.utils.ungzip === 'function')
            return host.utils;
        let provider;
        const proto = Object.getPrototypeOf(Uint8Array.prototype);
        const get = name => Object.getOwnPropertyDescriptor(proto, name).get;
        const tag = Object.getOwnPropertyDescriptor(proto, Symbol.toStringTag).get;
        const byteView = value => {
            if (tag.call(value) !== 'Uint8Array')
                throw new TypeError('Loon gzip APIs require Uint8Array');
            return new Uint8Array(get('buffer').call(value), get('byteOffset').call(value), get('byteLength').call(value));
        };
        const run = (method, value) => {
            const input = byteView(value);
            if ("loon" === config.to && host.utils && typeof host.utils[method] === 'function')
                return host.utils[method](input);
            if (config.to === 'surge' && method === 'ungzip' && host.utils && typeof host.utils.ungzip === 'function') {
                const nativeResult = host.utils.ungzip(input);
                if (nativeResult === null || nativeResult === undefined) {
                    const error = new Error('invalid gzip data');
                    error.code = 'DECOMPRESSION_FAILED';
                    throw error;
                }
                return nativeResult;
            }
            try {
                if (!provider)
                    provider = host.compression();
                if (method === 'gzip')
                    return provider.gzip(input);
                const inflater = new provider.Inflate({ windowBits: 31 });
                inflater.push(input, true);
                if (inflater.err || !inflater.ended || !inflater.result)
                    throw new Error(inflater.msg || 'incomplete gzip stream');
                return inflater.result;
            }
            catch (cause) {
                const error = new Error(method === 'gzip' ? 'gzip compression failed' : 'invalid gzip data');
                error.code = method === 'gzip' ? 'COMPRESSION_FAILED' : 'DECOMPRESSION_FAILED';
                error.cause = cause;
                throw error;
            }
        };
        return Object.assign({}, "loon" === config.to ? host.utils : undefined, { gzip: value => run('gzip', value), ungzip: value => run('ungzip', value) });
    })(host, config);
    overlay.$crypto = (function (host, config) {
        if (config.to === 'loon' && host.crypto && host.crypto.aes && typeof host.crypto.aes.encrypt === 'function' && typeof host.crypto.aes.decrypt === 'function')
            return host.crypto;
        let provider;
        const proto = Object.getPrototypeOf(Uint8Array.prototype), get = name => Object.getOwnPropertyDescriptor(proto, name).get, tag = Object.getOwnPropertyDescriptor(proto, Symbol.toStringTag).get;
        const view = (value, name) => {
            if (tag.call(value) !== 'Uint8Array')
                throw new TypeError(name + ' requires Uint8Array');
            return new Uint8Array(get('buffer').call(value), get('byteOffset').call(value), get('byteLength').call(value));
        };
        const invalid = message => { throw new TypeError('Loon AES: ' + message); };
        const run = (method, value, options) => {
            const data = view(value, 'data');
            if (!options || typeof options !== 'object')
                invalid('options required');
            const rawMode = options.mode;
            if (typeof rawMode !== 'string')
                invalid('mode must be String');
            const mode = rawMode.toLowerCase();
            if (!['ecb', 'cbc', 'ctr', 'gcm'].includes(mode))
                invalid('unknown mode');
            const key = view(options.key, 'key');
            if (![16, 24, 32].includes(key.length))
                invalid('key length must be 16, 24 or 32');
            const rawIV = options.iv;
            let iv;
            if (mode === 'ecb') {
                if (rawIV !== undefined)
                    invalid('ECB forbids IV');
            }
            else {
                iv = view(rawIV, 'iv');
                if (iv.length !== (mode === 'gcm' ? 12 : 16))
                    invalid('invalid IV length');
            }
            const rawPadding = options.padding;
            let disablePadding = false;
            if (mode === 'ecb' || mode === 'cbc') {
                if (rawPadding !== undefined && typeof rawPadding !== 'string')
                    invalid('padding must be String');
                const padding = rawPadding === undefined ? 'pkcs7' : rawPadding.toLowerCase();
                if (!['pkcs7', 'none'].includes(padding))
                    invalid('unknown padding');
                disablePadding = padding === 'none';
                if (disablePadding && data.length % 16)
                    invalid('unpadded data must be block aligned');
            }
            else if (rawPadding !== undefined)
                invalid('mode does not use padding');
            const rawAAD = options.aad, rawTag = options.tag;
            let aad, tagBytes;
            if (mode === 'gcm') {
                if (rawAAD !== undefined)
                    aad = view(rawAAD, 'aad');
                if (method === 'decrypt') {
                    tagBytes = view(rawTag, 'tag');
                    if (tagBytes.length !== 16)
                        invalid('GCM tag length must be 16');
                }
                else if (rawTag !== undefined)
                    invalid('encrypt does not accept tag');
            }
            else if (rawAAD !== undefined || rawTag !== undefined)
                invalid('mode does not use AAD/tag');
            try {
                if (!provider)
                    provider = host.aes();
                const cipher = mode === 'ecb' ? provider.ecb(key, { disablePadding }) : mode === 'cbc' ? provider.cbc(key, iv, { disablePadding }) : mode === 'ctr' ? provider.ctr(key, iv) : provider.gcm(key, iv, aad);
                let input = data;
                if (tagBytes) {
                    input = new Uint8Array(data.length + 16);
                    input.set(data);
                    input.set(tagBytes, data.length);
                }
                const result = cipher[method](input);
                if (method === 'decrypt')
                    return result;
                if (mode === 'gcm')
                    return { ciphertext: result.slice(0, -16), tag: result.slice(-16) };
                return { ciphertext: result };
            }
            catch (cause) {
                const error = new Error('AES ' + method + ' failed');
                error.code = method === 'encrypt' ? 'ENCRYPTION_FAILED' : 'DECRYPTION_FAILED';
                error.cause = cause;
                throw error;
            }
        };
        return { aes: { encrypt: (data, options) => run('encrypt', data, options), decrypt: (data, options) => run('decrypt', data, options) } };
    })(host, config);
    if (typeof host.global.setInterval === 'undefined' && typeof host.setTimeout === 'function')
        overlay.setInterval = host.setTimeout;
    overlay.TextDecoder = host.codecs.TextDecoder;
    let standards;
    for (const name of ['URL', 'URLSearchParams']) {
        const set = value => Object.defineProperty(overlay, name, { value, writable: true, enumerable: true, configurable: true });
        Object.defineProperty(overlay, name, { enumerable: true, configurable: true, get() {
                if (!standards)
                    standards = typeof host.global.URL === 'function' && typeof host.global.URLSearchParams === 'function' ? { URL: host.global.URL, URLSearchParams: host.global.URLSearchParams } : host.url(host.codecs);
                const value = standards[name];
                set(value);
                return value;
            }, set });
    }
    for (const name of ['TextEncoder', 'atob', 'btoa'])
        if (typeof host.global[name] === 'undefined')
            overlay[name] = host.codecs[name];
    const scope = new Proxy(overlay, { has: (t, key) => own(t, key), get: (t, key) => key === Symbol.unscopables ? undefined : Reflect.get(t, key), set: (t, key, value) => Reflect.set(t, key, value) });
    const global = new Proxy(host.global, { get: (t, key) => own(overlay, key) ? overlay[key] : Reflect.get(t, key), set: (t, key, value) => own(overlay, key) ? Reflect.set(overlay, key, value) : Reflect.set(t, key, value), has: (t, key) => { const d = Object.getOwnPropertyDescriptor(overlay, key); return d ? Boolean(d.get || d.value !== undefined || Reflect.getOwnPropertyDescriptor(t, key)?.configurable === false) : Reflect.has(t, key); } });
    overlay.globalThis = global;
    overlay.window = global;
    overlay.global = global;
    return run.call(global, scope);
});
const __rtExecute=()=>__rtApplyApis(__rtConfig,__rtHost,__rtRunSource);
if(({"response":["qx","surge"]}[__rtHost.response===undefined?'request':'response']||[]).includes(__rtTarget)){return (function(nativeDone,run){
  let attempted=false,nativeFailed=false,nativeError;
  const done=(value,map)=>{
    if(attempted)return;
    if(map)value=map(value);
    attempted=true;
    try{return nativeDone(value);}catch(error){nativeFailed=true;nativeError=error;throw error;}
  };
  const recover=error=>{
    if(nativeFailed&&error===nativeError)throw error;
    try{if(typeof console!=='undefined'&&typeof console.log==='function')console.log('[CONV] HTTP script failed; '+(attempted?'completion already submitted':'passing through unchanged'),error);}catch{}
    if(!attempted)return done({});
  };
  try{
    const result=run(done);
    return result&&typeof result.then==='function'?Promise.resolve(result).catch(recover):result;
  }catch(error){return recover(error);}
})(__rtHost.done,__rtGuardDone=>{
  __rtHost.done=__rtGuardDone;
  return __rtExecute();
});}
return __rtExecute();
})();
