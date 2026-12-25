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
const __rtContexts={"request":{"qx":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"statusCode","responseTrailers":null,"scriptStartTime":"absent","binaryField":"bodyBytes","store":{"style":"prefs","read":"valueForKey","write":"setValueForKey","remove":"removeValueForKey","undefinedDeletes":false},"http":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"notification":{"root":"$notify","open":"open-url","media":"media-url","action":null,"openAction":null,"stringLink":false,"delay":false},"completion":{"statusEncoding":"line","synthetic":"flat"},"argument":"absent"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"to":"qx","phase":"request","responseBody":false},"surge":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"status","responseTrailers":"trailers","scriptStartTime":"epoch-seconds","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":false},"http":{"responseTrailers":"trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"policy","timeoutMs":1000,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":false}},"notification":{"root":"$notification.post","open":"url","media":"media-url","action":"action","openAction":"open-url","stringLink":false,"delay":false},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"string"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"to":"surge","phase":"request","responseBody":false}},"response":{"qx":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"statusCode","responseTrailers":null,"scriptStartTime":"absent","binaryField":"bodyBytes","store":{"style":"prefs","read":"valueForKey","write":"setValueForKey","remove":"removeValueForKey","undefinedDeletes":false},"http":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"notification":{"root":"$notify","open":"open-url","media":"media-url","action":null,"openAction":null,"stringLink":false,"delay":false},"completion":{"statusEncoding":"line","synthetic":"flat"},"argument":"absent"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"to":"qx","phase":"response","responseBody":true},"surge":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"status","responseTrailers":"trailers","scriptStartTime":"epoch-seconds","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":false},"http":{"responseTrailers":"trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"policy","timeoutMs":1000,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":false}},"notification":{"root":"$notification.post","open":"url","media":"media-url","action":"action","openAction":"open-url","stringLink":false,"delay":false},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"string"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"to":"surge","phase":"response","responseBody":true}}},__rtConfig=__rtContexts[__rtHost.response===undefined?'request':'response']?.[__rtTarget];
if(!__rtConfig)throw new Error('Unregistered HTTP source/target declaration');


const __rtRunSource=(0,function(__rtScope){with(__rtScope){return(function(){
/* WayX: author source */
(()=>{var he=Object.defineProperty;var Z=a=>{throw TypeError(a)};var me=(a,e,t)=>e in a?he(a,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):a[e]=t;var b=(a,e,t)=>me(a,typeof e!="symbol"?e+"":e,t),J=(a,e,t)=>e.has(a)||Z("Cannot "+t);var g=(a,e,t)=>(J(a,e,"read from private field"),t?t.call(a):e.get(a)),I=(a,e,t)=>e.has(a)?Z("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(a):e.set(a,t),j=(a,e,t,r)=>(J(a,e,"write to private field"),r?r.call(a,t):e.set(a,t),t),O=(a,e,t)=>(J(a,e,"access private method"),t);var v=(function(){switch(!0){case(typeof $task<"u"||typeof $prefs<"u"):return"Quantumult X";case typeof $loon<"u":return"Loon";case typeof $rocket<"u":return"Shadowrocket";case typeof Egern<"u":return"Egern";case!!(typeof $environment<"u"&&$environment?.["surge-version"]):return"Surge";case!!(typeof $environment<"u"&&$environment?.["stash-version"]):return"Stash";case typeof Cloudflare<"u":return"Worker";case!!(typeof process<"u"&&process?.versions?.node):return"Node.js";default:return}})();var M,P,U,$,c=class c{static error(...e){if(!(g(c,$)<1)){switch(v){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":case"Quantumult X":default:e=e.map(t=>`\u274C ${t}`);break;case"Worker":case"Node.js":e=e.map(t=>`\u274C ${t?.stack??t}`);break}c.log(...e)}}static info(...e){g(c,$)<3||(e=e.map(t=>`\u2139\uFE0F ${t}`),c.log(...e))}static get logLevel(){switch(g(c,$)){case 0:return"OFF";case 1:return"ERROR";case 2:return"WARN";case 3:default:return"INFO";case 4:return"DEBUG";case 5:return"ALL"}}static set logLevel(e){switch(typeof e){case"string":e=e.toLowerCase();break;case"number":break;default:e="warn";break}switch(e){case 0:case"off":j(c,$,0);break;case 1:case"error":j(c,$,1);break;case 2:case"warn":case"warning":default:j(c,$,2);break;case 3:case"info":j(c,$,3);break;case 4:case"debug":j(c,$,4);break;case 5:case"all":j(c,$,5);break}}static warn(...e){g(c,$)<2||(e=e.map(t=>`\u26A0\uFE0F ${t}`),c.log(...e))}};M=new WeakMap,P=new WeakMap,U=new WeakMap,$=new WeakMap,I(c,M,new Map([])),I(c,P,[]),I(c,U,new Map([])),b(c,"clear",()=>{}),b(c,"count",(e="default")=>{switch(g(c,M).has(e)){case!0:g(c,M).set(e,g(c,M).get(e)+1);break;case!1:g(c,M).set(e,0);break}c.log(`${e}: ${g(c,M).get(e)}`)}),b(c,"countReset",(e="default")=>{switch(g(c,M).has(e)){case!0:g(c,M).set(e,0),c.log(`${e}: ${g(c,M).get(e)}`);break;case!1:c.warn(`Counter "${e}" doesn\u2019t exist`);break}}),b(c,"debug",(...e)=>{g(c,$)<4||(e=e.map(t=>`\u{1F171}\uFE0F ${t}`),c.log(...e))}),b(c,"exception",(...e)=>c.error(...e)),b(c,"group",e=>g(c,P).unshift(e)),b(c,"groupEnd",()=>g(c,P).shift()),I(c,$,3),b(c,"log",(...e)=>{g(c,$)!==0&&(e=e.flatMap(t=>{switch(typeof t){case"object":return[JSON.stringify(t)];case"bigint":case"number":case"boolean":return[t.toString()];case"string":return t.split(/\r?\n/u);default:return[t]}}),g(c,P).forEach(t=>{e=e.map(r=>`  ${r}`),e.unshift(`\u25BC ${t}:`)}),e=["",...e],console.log(e.join(`
`)))}),b(c,"time",(e="default")=>g(c,U).set(e,Date.now())),b(c,"timeEnd",(e="default")=>g(c,U).delete(e)),b(c,"timeLog",(e="default")=>{let t=g(c,U).get(e);t?c.log(`${e}: ${Date.now()-t}ms`):c.warn(`Timer "${e}" doesn\u2019t exist`)});var C=c;var D,W,B=class B{static escape(e){let t={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};return e.replace(/[&<>"']/g,r=>t[r])}static get(e={},t="",r=void 0){Array.isArray(t)||(t=B.toPath(t));let n=t.reduce((s,i)=>Object(s)[i],e);return n===void 0?r:n}static merge(e,...t){var r,n;if(e==null)return e;for(let s of t)if(s!=null)for(let i of Object.keys(s)){let o=s[i],f=e[i];switch(!0){case(O(r=B,D,W).call(r,o)&&O(n=B,D,W).call(n,f)):e[i]=B.merge(f,o);break;case(o instanceof Map&&f instanceof Map):if(o.size>0)for(let[l,p]of o)f.set(l,p);break;case(o instanceof Set&&f instanceof Set):if(o.size>0)for(let l of o)f.add(l);break;case(o instanceof Map&&o.size===0&&f!==void 0):case(o instanceof Set&&o.size===0&&f!==void 0):break;case o!==void 0:e[i]=o;break}}return e}static omit(e={},t=[]){return Array.isArray(t)||(t=[t.toString()]),t.forEach(r=>B.unset(e,r)),e}static pick(e={},t=[]){Array.isArray(t)||(t=[t.toString()]);let r=Object.entries(e).filter(([n,s])=>t.includes(n));return Object.fromEntries(r)}static set(e,t,r){return Array.isArray(t)||(t=B.toPath(t)),t.slice(0,-1).reduce((n,s,i)=>Object(n[s])===n[s]?n[s]:n[s]=/^\d+$/.test(t[i+1])?[]:{},e)[t[t.length-1]]=r,e}static toPath(e){return e.replace(/\[(\d+)\]/g,".$1").split(".").filter(Boolean)}static unescape(e){let t={"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'"};return e.replace(/&amp;|&lt;|&gt;|&quot;|&#39;/g,r=>t[r])}static unset(e={},t=""){return Array.isArray(t)||(t=B.toPath(t)),t.reduce((n,s,i)=>i===t.length-1?(delete n[s],!0):Object(n)[s],e)}};D=new WeakSet,W=function(e){if(e===null||typeof e!="object")return!1;let t=Object.getPrototypeOf(e);return t===null||t===Object.prototype},I(B,D);var k=B;var ee={100:"Continue",101:"Switching Protocols",102:"Processing",103:"Early Hints",200:"OK",201:"Created",202:"Accepted",203:"Non-Authoritative Information",204:"No Content",205:"Reset Content",206:"Partial Content",207:"Multi-Status",208:"Already Reported",226:"IM Used",300:"Multiple Choices",301:"Moved Permanently",302:"Found",304:"Not Modified",307:"Temporary Redirect",308:"Permanent Redirect",400:"Bad Request",401:"Unauthorized",402:"Payment Required",403:"Forbidden",404:"Not Found",405:"Method Not Allowed",406:"Not Acceptable",407:"Proxy Authentication Required",408:"Request Timeout",409:"Conflict",410:"Gone",411:"Length Required",412:"Precondition Failed",413:"Content Too Large",414:"URI Too Long",415:"Unsupported Media Type",416:"Range Not Satisfiable",417:"Expectation Failed",418:"I'm a teapot",421:"Misdirected Request",422:"Unprocessable Entity",423:"Locked",424:"Failed Dependency",425:"Too Early",426:"Upgrade Required",428:"Precondition Required",429:"Too Many Requests",431:"Request Header Fields Too Large",451:"Unavailable For Legal Reasons",500:"Internal Server Error",501:"Not Implemented",502:"Bad Gateway",503:"Service Unavailable",504:"Gateway Timeout",505:"HTTP Version Not Supported",506:"Variant Also Negotiates",507:"Insufficient Storage",508:"Loop Detected",510:"Not Extended",511:"Network Authentication Required"};function E(a={}){switch(v){case"Surge":a.policy&&k.set(a,"headers.X-Surge-Policy",a.policy),C.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${new Date().getTime()/1e3-$script.startTime} \u79D2`),$done(a);break;case"Loon":a.policy&&(a.node=a.policy),C.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`),$done(a);break;case"Stash":a.policy&&k.set(a,"headers.X-Stash-Selected-Proxy",encodeURI(a.policy)),C.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`),$done(a);break;case"Egern":C.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(a);break;case"Shadowrocket":C.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(a);break;case"Quantumult X":switch(a.policy&&k.set(a,"opts.policy",a.policy),a=k.pick(a,["status","url","headers","body","bodyBytes"]),typeof a.status){case"number":a.status=`HTTP/1.1 ${a.status} ${ee[a.status]}`;break;case"string":case"undefined":break;default:throw new TypeError(`${Function.name}: \u53C2\u6570\u7C7B\u578B\u9519\u8BEF, status \u5FC5\u987B\u4E3A\u6570\u5B57\u6216\u5B57\u7B26\u4E32`)}a.body instanceof ArrayBuffer?(a.bodyBytes=a.body,delete a.body):ArrayBuffer.isView(a.body)?(a.bodyBytes=a.body.buffer.slice(a.body.byteOffset,a.body.byteLength+a.body.byteOffset),delete a.body):a.body&&delete a.bodyBytes,C.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(a);break;case"Worker":C.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");break;case"Node.js":C.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),process.exit(1);break;default:C.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");break}}var N,u=class u{static getItem(e,t=null){let r=t;switch(e.startsWith("@")){case!0:{let{key:n,path:s}=e.match(g(u,N))?.groups;e=n;let i=u.getItem(e,{});typeof i!="object"&&(i={}),r=k.get(i,s);try{r=JSON.parse(r)}catch{}break}default:switch(v){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":r=$persistentStore.read(e);break;case"Quantumult X":r=$prefs.valueForKey(e);break;case"Worker":u.data=u.data??{},r=u.data[e];break;case"Node.js":u.data=u.nodeBackend.load(u.dataFile),r=u.data?.[e];break;default:r=u.data?.[e]||null;break}try{r=JSON.parse(r)}catch{}break}return r??t}static setItem(e=new String,t=new String){let r=!1;switch(typeof t==="object"?t=JSON.stringify(t):t=String(t),e.startsWith("@")){case!0:{let{key:n,path:s}=e.match(g(u,N))?.groups;e=n;let i=u.getItem(e,{});typeof i!="object"&&(i={}),k.set(i,s,t),r=u.setItem(e,i);break}default:switch(v){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":r=$persistentStore.write(t,e);break;case"Quantumult X":r=$prefs.setValueForKey(t,e);break;case"Worker":u.data=u.data??{},u.data[e]=t,r=!0;break;case"Node.js":u.data=u.nodeBackend.load(u.dataFile),u.data[e]=t,u.nodeBackend.write(u.dataFile,u.data),r=!0;break;default:r=u.data?.[e]||null;break}break}return r}static removeItem(e){let t=!1;switch(e.startsWith("@")){case!0:{let{key:r,path:n}=e.match(g(u,N))?.groups;e=r;let s=u.getItem(e);typeof s!="object"&&(s={}),k.unset(s,n),t=u.setItem(e,s);break}default:switch(v){case"Surge":t=$persistentStore.write(null,e);break;case"Loon":case"Stash":case"Egern":case"Shadowrocket":t=!1;break;case"Quantumult X":t=$prefs.removeValueForKey(e);break;case"Worker":u.data=u.data??{},delete u.data[e],t=!0;break;case"Node.js":u.data=u.nodeBackend.load(u.dataFile),delete u.data[e],u.nodeBackend.write(u.dataFile,u.data),t=!0;break;default:t=!1;break}break}return t}static clear(){let e=!1;switch(v){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":e=!1;break;case"Quantumult X":e=$prefs.removeAllValues();break;case"Worker":u.data={},e=!0;break;case"Node.js":u.data=u.nodeBackend.load(u.dataFile),u.data={},u.nodeBackend.write(u.dataFile,u.data),e=!0;break;default:e=!1;break}return e}};N=new WeakMap,b(u,"data",null),b(u,"dataFile","box.dat"),b(u,"nodeBackend",null),I(u,N,/^@(?<key>[^.]+)(?:\.(?<path>.*))?$/);var z=u;var w,q,te,re,K,X,x=class x{static parse(e){let t={};switch(typeof e){case"string":{let r=e.replace(/^\?/,"");if(!r)break;let n=Object.fromEntries(r.split("&").filter(Boolean).map(s=>{var l,p;let[i="",o=""]=s.split("=",2);return[O(l=x,w,X).call(l,i).replace(/\[([^\[\]]+)\]/g,".$1"),O(p=x,w,X).call(p,o).replace(/\"/g,"")]}));Object.keys(n).forEach(s=>k.set(t,s,n[s]));break}case"object":{if(e!==null){let r={};Object.keys(e).forEach(n=>k.set(r,n,e[n])),t=r}break}case"undefined":t={};break}return t}static stringify(e={}){if(!e||typeof e!="object")return"";let t=[];return Object.keys(e).forEach(r=>{var n;return O(n=x,w,q).call(n,e,r,t)}),t.length===0?"":t.map(([r,n])=>{var s,i,o;return`${O(i=x,w,K).call(i,O(s=x,w,te).call(s,r))}=${O(o=x,w,K).call(o,n)}`}).join("&")}};w=new WeakSet,q=function(e,t,r){var s;let n=k.get(e,t);if(n!==void 0){if(n===null){r.push([t,""]);return}if(Array.isArray(n)){n.forEach((i,o)=>{var f;i!==void 0&&O(f=x,w,q).call(f,e,`${t}[${o}]`,r)});return}if(O(s=x,w,re).call(s,n)){Object.keys(n).forEach(i=>{var o;return O(o=x,w,q).call(o,e,`${t}.${i}`,r)});return}r.push([t,String(n)])}},te=function(e){let[t,...r]=k.toPath(e);return r.reduce((n,s)=>/^\d+$/.test(s)?`${n}[${s}]`:`${n}.${s}`,t)},re=function(e){if(e===null||typeof e!="object"||Array.isArray(e))return!1;let t=Object.getPrototypeOf(e);return t===null||t===Object.prototype},K=function(e){return encodeURIComponent(e)},X=function(e){return decodeURIComponent(e.replace(/\+/g," "))},I(x,w);var G=x;var ue="23050476",le="Cainiao.Clean.OrangeMeta.v1",ae="https://gw.alicdn.com/imgextra/i4/O1CN01qBWzQQ1uGAruk8xYt_!!6000000006009-2-tps-136-136.png",Q={iconPickUp:!0,iconSendMail:!0,iconGuojiang:!0,iconCashback:!0,iconFlash:!0,iconCode:!0,iconRecycle:!0,iconDiscountSend:!0,iconRedPacket:!0,iconSaveMoney:!0,iconTreasure:!0,iconPlanet:!0,iconWish:!0,iconB2b:!0,iconCharity:!0,iconCalc:!0,iconMore:!0,iconOther:!0},be=[{k:"iconPickUp",keys:["pick_up"],titles:["\u53D6\u5305\u88F9"]},{k:"iconSendMail",keys:["send_mail"],titles:["\u5BC4\u5305\u88F9"]},{k:"iconGuojiang",keys:["gjjf"],titles:["\u88F9\u9171","\u88F9\u9171\u79EF\u5206"]},{k:"iconCashback",keys:["bbf","gwbb","order_cashback","cashback"],titles:["\u7B14\u7B14\u8FD4","\u8D2D\u7269\u7B14\u7B14\u8FD4"],urlMatch:"order-cashback"},{k:"iconFlash",keys:["tcss","tongcheng_shansong"],titles:["\u540C\u57CE\u95EA\u9001"]},{k:"iconCode",keys:["station_code"],titles:["\u51FA\u5E93\u7801"]},{k:"iconRecycle",keys:["cnhs"],titles:["\u83DC\u9E1F\u56DE\u6536"]},{k:"iconDiscountSend",keys:["thjj_sy"],titles:["\u7279\u60E0\u5BC4"]},{k:"iconRedPacket",keys:["hbly"],titles:["\u7EA2\u5305\u4E50\u56ED"]},{k:"iconSaveMoney",keys:["ymysq"],titles:["\u8D8A\u4E70\u8D8A\u7701"]},{k:"iconTreasure",keys:["dtxb"],titles:["\u5730\u56FE\u5BFB\u5B9D"]},{k:"iconPlanet",keys:["bgxq"],titles:["\u5305\u88F9\u661F\u7403"]},{k:"iconWish",keys:["2022shuang11dacu"],titles:["\u8BB8\u613F\u597D\u793C"]},{k:"iconB2b",keys:["b2b"],titles:["B\u7AEF\u67E5\u4EF6"]},{k:"iconCharity",keys:["axbg"],titles:["\u514D\u8D39\u516C\u76CA"]},{k:"iconCalc",keys:["yfjsq"],titles:["\u8FD0\u8D39\u8BA1\u7B97\u5668"]},{k:"iconMore",keys:["appcentremore"],titles:["\u66F4\u591A"]}],_={launch_splash:"nscnsplash.json",HomeBirdMarketing:"nscnhbm.json"},fe={};for(let[a,e]of Object.entries(_))fe[e]=a;var ke={launch_splash:{RTB_timeout_in_millisecond:"0",ad_shake_range:"999",ad_slide_distance:"9999",block_ads_user_ids:"[]",block_splash_ads_by_call_app_values:"[]",dismiss_button_position:"2",dual_side_trigger_angle_threshold_x:"999",dual_side_trigger_angle_threshold_y:"999",dual_side_trigger_angle_threshold_z:"999",fullscreen_slide_horizontal_distance:"9999",fullscreen_slide_right_distance:"9999",fullscreen_slide_up_distance:"9999",ignores_axis_z:"true",is_4G_5G_download_video_enabled:"false",is_csj_sdk_enabled:"false",is_ylh_sdk_enabled:"false",little_handle:'{"enabled":false}',min_free_disk_space_ratio_download_video:"1",min_interval_between_two_shows:"999999999",min_interval_between_two_shows_by_request:"true",stealth_jump_monitor_enabled:"false",trigger_angle_threshold_x:"999",trigger_angle_threshold_y:"999",trigger_angle_threshold_z:"999"},HomeBirdMarketing:{double11HRG:'{"hasActivity":false}',useVolans:"false"}},ne=new Set(["52","177","328","366","615","618","894","899","1018","1137","1332","1498","1562","1788","1827","1893","2114","2117","2189","2190","2351","2373","2415","2466","2467","2468","2485","2491","2506","2575","2621","2714","2721","2756"]),ie=new Set(["629","1852","1933","1938","2069","2656","2660","2740","2748","2787","2788","2794","2823","2832","2833"]),we='<style id="cn-clean-css">[class*="portal-ai-entry-container"],[class*="portal-marketing-tiles"],[class*="ai-send-float"],[class*="right-corner-tag-hot"]{display:none!important}</style>';function Se(a,e){if(typeof a=="boolean")return a;if(typeof a=="number")return a!==0;if(typeof a=="string"){let t=a.trim().toLowerCase();if(!t||t.startsWith("{{{"))return e;if(t==="true"||t==="1"||t==="on"||t==="yes")return!0;if(t==="false"||t==="0"||t==="off"||t==="no")return!1}return e}function Ae(){let a={...Q};if(typeof $argument<"u"&&$argument!==null){let e=null;if(typeof $argument=="string")try{e=$argument.trim().startsWith("{")?JSON.parse($argument):G.parse($argument)}catch{e=G.parse($argument)}else typeof $argument=="object"&&(e=$argument);if(e&&typeof e=="object"){for(let t of Object.keys(Q))if(t in e){let r=e[t];if(typeof r=="string"&&r.trim().startsWith("{{{"))continue;a[t]=Se(r,Q[t])}}}return a}function de(a){let e=[];for(let d=0;d<a.length;d++){let y=a.charCodeAt(d);y<128?e.push(y):y<2048?e.push(y>>6|192,y&63|128):(y&64512)===55296&&d+1<a.length&&(a.charCodeAt(d+1)&64512)===56320?(y=65536+((y&1023)<<10)+(a.charCodeAt(++d)&1023),e.push(y>>18|240,y>>12&63|128,y>>6&63|128,y&63|128)):e.push(y>>12|224,y>>6&63|128,y&63|128)}let t=e.length*8;for(e.push(128);e.length%64!==56;)e.push(0);for(let d=0;d<4;d++)e.push(t>>>d*8&255);let r=Math.floor(t/4294967296);for(let d=0;d<4;d++)e.push(r>>>d*8&255);let n=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21],s=new Uint32Array(64);for(let d=0;d<64;d++)s[d]=Math.floor(Math.abs(Math.sin(d+1))*4294967296)>>>0;let i=1732584193,o=4023233417,f=2562383102,l=271733878,p=new Uint32Array(16);for(let d=0;d<e.length;d+=64){for(let h=0;h<16;h++){let L=d+h*4;p[h]=(e[L]|e[L+1]<<8|e[L+2]<<16|e[L+3]<<24)>>>0}let y=i,S=o,T=f,A=l;for(let h=0;h<64;h++){let L,F;h<16?(L=S&T|~S&A,F=h):h<32?(L=A&S|~A&T,F=(5*h+1)%16):h<48?(L=S^T^A,F=(3*h+5)%16):(L=T^(S|~A),F=7*h%16);let V=n[h>>4<<2|h&3],Y=y+L+s[h]+p[F]>>>0;y=A,A=T,T=S,S=S+(Y<<V|Y>>>32-V)>>>0}i=i+y>>>0,o=o+S>>>0,f=f+T>>>0,l=l+A>>>0}let m=d=>{let y="";for(let S=0;S<4;S++)y+=(d>>>S*8&255).toString(16).padStart(2,"0");return y};return m(i)+m(o)+m(f)+m(l)}function R(a,e,t){let r={"Content-Type":e,"Cache-Control":"no-store"};v==="Quantumult X"?E({status:`HTTP/1.1 ${a} OK`,headers:r,body:t}):E({response:{status:a,headers:r,body:t}})}function pe(a,e,t,r){let n=ke[a];return n?JSON.stringify({appKey:ue,appVersion:"*",content:n,createTime:"1711418746773",id:de(a),loadLevel:r||"HIGH",name:a,resourceId:e,type:"STANDARD",version:String(t||"2120261225120000000")}):null}function $e(a){if(!a||typeof a!="object"||String(a.appKey||"")!==ue||!Array.isArray(a.mergedNamespaces))return null;let e={},t=!1;for(let r of a.mergedNamespaces){if(!r||!_[r.name])continue;let n=_[r.name];r.loadLevel="HIGH",r.highLazy=0;let s=r.loadLevel,i=String(r.version||"2120261225120000000"),o=pe(r.name,n,i,s);if(o){let f=de(o);if(r.resourceId=n,r.md5=f,e[n]=[r.name,i,s],Array.isArray(r.candidates))for(let l of r.candidates)!l||typeof l!="object"||(l.resourceId=n,l.version=i,l.md5=f);t=!0}}return t?(z.setItem(le,e),JSON.stringify(a)):null}function Ce(a){let e=a.match(/\/(nscn[a-z]+\.json)(?:\?|$)/i);if(!e||!e[1])return!1;let t=e[1].toLowerCase(),r=z.getItem(le,null),n=fe[t]||"",s="2120261225120000000",i="HIGH";if(r&&typeof r=="object"&&Array.isArray(r[t])&&(n=r[t][0]||n,s=r[t][1]||s,i=r[t][2]||i),!n)return!1;let o=pe(n,t,s,i);return o?(R(200,"application/json; charset=utf-8",o),!0):!1}function Oe(a){if(/^https?:\/\/dorangesource\.alicdn\.com\/nscn[a-z]+\.json(\?|$)/i.test(a))return Ce(a);if(/\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.index\.cn\//i.test(a))return R(200,"application/json; charset=utf-8",'{"api":"mtop.cainiao.guoguo.nbnetflow.ads.index.cn","data":{"result":[]},"ret":["SUCCESS::\u8C03\u7528\u6210\u529F"],"v":"1.0"}'),!0;if(/\/gw\/mtop\.cainiao\.adkeyword\.get\.cn\//i.test(a))return R(200,"application/json; charset=utf-8",'{"api":"mtop.cainiao.adkeyword.get.cn","data":{"result":{"adHotKeywords":[]}},"ret":["SUCCESS::\u8C03\u7528\u6210\u529F"],"v":"1.0"}'),!0;if(/\/gw\/mtop\.cainiao\.tdbuyer\.agent\.activity\.title\.config\.cn\//i.test(a))return R(200,"application/json; charset=utf-8",'{"api":"mtop.cainiao.tdbuyer.agent.activity.title.config.cn","data":{"data":[]},"ret":["SUCCESS::\u8C03\u7528\u6210\u529F"],"v":"1.0"}'),!0;if(/\/gw\/mtop\.cainiao\.app\.home\.v90\.bottom\.area\//i.test(a))return R(200,"application/json; charset=utf-8",'{"api":"mtop.cainiao.app.home.v90.bottom.area","data":{"operation_bottom_list":[]},"ret":["SUCCESS::\u8C03\u7528\u6210\u529F"],"v":"1.0"}'),!0;let e=a.match(/\/gw\/(mtop\.cainiao\.app\.home\.tabbar\.marketing\.get\.cn|mtop\.cainiao\.nbpushcenter\.package\.homepage\.pop\.cn|mtop\.cnactivitycenter\.feedsactivity\.queryexpandprogress\.cn)\//i);if(e)return R(200,"application/json; charset=utf-8",JSON.stringify({api:e[1].toLowerCase(),data:{},ret:["SUCCESS::\u8C03\u7528\u6210\u529F"],v:"1.0"})),!0;let t=a.match(/\/gw\/(mtop\.cainiao\.guoguo\.ads\.(?:expose\.mreply|expose\.reply|click\.reply|close\.reply)\.cn)\//i);return t?(R(200,"application/json; charset=utf-8",JSON.stringify({api:t[1].toLowerCase(),data:{result:!0},ret:["SUCCESS::\u8C03\u7528\u6210\u529F"],v:"1.0"})),!0):!1}function H(a){return!a||typeof a!="object"?"":a.pitId!==void 0&&a.pitId!==null&&String(a.pitId)!==""?String(a.pitId):typeof a.adUtArgs=="string"&&a.adUtArgs.includes("#")?a.adUtArgs.split("#")[0]:""}function ge(a){if(!a||typeof a!="object")return!1;let e=a.materialContentMapper;if(!e||typeof e!="object")return!1;if(e.bizType==="popup"||e.subBizType==="couponPopup"||e.subBizType==="venueMultiPool"||e.showType==="checkboxSelectAlert"||e.alertMode||e.activityId==="feedsRedPacketActivity"||e.showInfo&&(e.showInfo.rewardFloat||e.showInfo.rewardBottomFloatBar||e.showInfo.homeTopFloat))return!0;let t=JSON.stringify(e);return!!/领取裹酱|领裹酱|裹酱待领取|今日过期/.test(t)}function ye(a){if(!Array.isArray(a))return null;let e=[],t=!1;for(let r of a){if(!r||typeof r!="object")continue;let n=r.materialContentMapper;n&&typeof n=="object"&&n.forbidSplashAdInfo&&typeof n.forbidSplashAdInfo=="object"?(n.forbidSplashAdInfo.forbid="true",e.push(r),t=!0):n&&typeof n=="object"&&n.adxContentTag==="invalid_preloaded_ads"&&e.push(r)}return t||e.push({id:"69791",pitId:"553",materialContentMapper:{forbidSplashAdInfo:{reason:null,forbid:"true",class:"com.cainiao.adx.api.domain.response.ForbidSplashAdInfo"}}}),e}function se(a,e){let t=String(a||"").split("#")[0];if(ne.has(t))return{value:[],changed:!0};if(t==="553"&&Array.isArray(e))return{value:ye(e),changed:!0};if(t==="1789"&&Array.isArray(e)){let r=!1;for(let n of e)n&&n.materialContentMapper&&n.materialContentMapper.biddingSwitch!=="false"&&(n.materialContentMapper.biddingSwitch="false",r=!0);return{value:e,changed:r}}if(t==="1802"&&Array.isArray(e)){let r=!1;for(let n of e)n&&n.materialContentMapper&&n.materialContentMapper.isForbid!=="true"&&(n.materialContentMapper.isForbid="true",r=!0);return{value:e,changed:r}}if(t==="2643"&&Array.isArray(e)){let r=!1;for(let n of e)n&&n.materialContentMapper&&n.materialContentMapper.clientBiddingEnabled!=="false"&&(n.materialContentMapper.clientBiddingEnabled="false",r=!0);return{value:e,changed:r}}if(Array.isArray(e)&&e.length>0){let r=e.filter(n=>{let s=H(n);return!(s&&ne.has(s)||ge(n))});if(r.length!==e.length)return{value:r,changed:!0}}return{value:e,changed:!1}}function xe(a){let e=a.data;if(!e||typeof e!="object")return!1;let t=!1;if(Array.isArray(e.result)){if(e.result.length===0)return!1;let r=H(e.result[0]);if(r==="553")return e.result=ye(e.result),!0;let n=se(r,e.result);return n.changed&&(e.result=n.value,t=!0),t}for(let r of Object.keys(e)){let n=se(r,e[r]);n.changed&&(e[r]=n.value,t=!0)}return t}function Te(a){let e=a.data;if(!e||typeof e!="object"||!Array.isArray(e.result)||e.result.length===0)return!1;let t=H(e.result[0]);if(t==="2834")return!1;if(t==="1781"){let n=!1;for(let s of e.result){let i=s&&s.materialContentMapper;i&&typeof i=="object"&&i.tagName&&(i.tagName="",n=!0)}return n}if(ie.has(t))return e.result=[],!0;let r=e.result.filter(n=>{let s=H(n);return!(s&&ie.has(s)||ge(n))});return r.length!==e.result.length?(e.result=r,!0):!1}function oe(a,e,t){let r=String(a||"").trim().toLowerCase(),n=String(e||"").trim(),s=String(t||"").toLowerCase();for(let i of be)if(r&&i.keys.includes(r)||n&&i.titles.includes(n)||i.urlMatch&&s.includes(i.urlMatch))return i.k;return"iconOther"}function ce(a,e,t){if(!a||typeof a!="object")return!1;let r=String(e||"").trim().toLowerCase(),n=String(t||"").trim();if(!(r==="gjjf"||n==="\u88F9\u9171"||n==="\u88F9\u9171\u79EF\u5206"))return!1;let i=!1;for(let o of["imageUrl","icon","lottieUrl","apngUrl","dynamicIcon","gifUrl"])o in a&&(o==="imageUrl"||o==="icon"?a[o]!==ae&&(a[o]=ae,i=!0):a[o]&&(delete a[o],i=!0));return i}function Ie(a,e){let t=a.data;if(!t||typeof t!="object")return!1;let r=!1;if(Array.isArray(t.data)){let s=t.data.length;return t.data=t.data.filter(i=>{if(!i||typeof i!="object")return!0;let o=String(i.key||""),f=String(i.config&&i.config.type||"");if(o==="todo"||f==="banner_area_2025"||o==="newcomer"||f==="new_user_award_2025")return!1;if((o==="header"||f==="search_2025")&&i.data&&typeof i.data=="object"){let l=i.data.search&&i.data.search.data&&i.data.search.data.data;if(l&&Array.isArray(l.items)&&l.items.length>0){let p=l.items.find(m=>m&&m.materialContentMapper&&String(m.materialContentMapper.promotionHintText||"").includes("\u8BF7\u8F93\u5165\u8981\u67E5\u8BE2\u7684\u8FD0\u5355\u53F7"))||l.items[0];p&&p.materialContentMapper&&(p.materialContentMapper.promotionHintText="\u8BF7\u8F93\u5165\u8981\u67E5\u8BE2\u7684\u8FD0\u5355\u53F7",p.materialContentMapper.hintText="\u8BF7\u8F93\u5165\u8981\u67E5\u8BE2\u7684\u8FD0\u5355\u53F7"),l.items=p?[p]:[],r=!0}}if((o==="app"||f==="icons_2025")&&i.data&&typeof i.data=="object"){let l=i.data.bubble&&i.data.bubble.data&&i.data.bubble.data.data;l&&Array.isArray(l.items)&&l.items.length>0&&(l.items=[],r=!0);let p=i.data.icon&&i.data.icon.data&&i.data.icon.data.data;if(p&&Array.isArray(p.items)){let S=p.items.length;p.items=p.items.filter(T=>{if(!T||typeof T!="object")return!1;let A=T.materialContentMapper||{},h=oe(A.key,A.title,A.linkUrl);return e[h]?!1:(ce(A,A.key,A.title)&&(r=!0),!0)}),p.items.length!==S&&(r=!0)}let m=i.data.more&&i.data.more.data&&i.data.more.data.data;m&&Array.isArray(m.items)&&e.iconMore&&m.items.length>0&&(m.items=[],r=!0);let d=p&&Array.isArray(p.items)?p.items.length:0,y=m&&Array.isArray(m.items)?m.items.length:0;if(d===0&&y===0)return!1}return!0}),t.data.length!==s&&(r=!0),r}let n=t.data;if(!n||typeof n!="object")return!1;if(n.data&&typeof n.data=="object"&&(n.data.mainSearch&&n.data.mainSearch.bizData&&Array.isArray(n.data.mainSearch.bizData.searchContents)&&n.data.mainSearch.bizData.searchContents.length>0&&(n.data.mainSearch.bizData.searchContents=[],r=!0),Array.isArray(n.data.operationList))){let s=n.data.operationList.length;n.data.operationList=n.data.operationList.filter(i=>{if(!i||typeof i!="object")return!0;let o=String(i.type||"");if(o==="new_user_award")return!1;if((o==="kingkong"||o==="icons")&&i.bizData&&Array.isArray(i.bizData.items)){let f=i.bizData.items.length;if(i.bizData.items=i.bizData.items.filter(l=>{if(!l||typeof l!="object")return!1;let p=oe(l.key,l.title,l.linkUrl);return e[p]?!1:("bubbleText"in l&&(delete l.bubbleText,r=!0),"bubbleAdUtArgs"in l&&(delete l.bubbleAdUtArgs,r=!0),ce(l,l.key,l.title)&&(r=!0),!0)}),i.bizData.items.length!==f&&(r=!0),i.bizData.items.length===0)return!1}return!0}),n.data.operationList.length!==s&&(r=!0)}if(n.modalList&&n.modalList.data&&n.modalList.data.data&&Array.isArray(n.modalList.data.data.items)&&n.modalList.data.data.items.length>0&&(n.modalList.data.data.items=[],r=!0),n.header&&n.order){for(let s of["activity","banner"])s in n&&(delete n[s],r=!0);if(n.wallet&&n.wallet.data&&n.wallet.data.data&&typeof n.wallet.data.data=="object"&&"green"in n.wallet.data.data&&(delete n.wallet.data.data.green,r=!0),n.vip&&n.vip.data&&n.vip.data.data&&typeof n.vip.data.data=="object"){let s=n.vip.data.data;Array.isArray(s.cardShowItems)&&s.cardShowItems.length>0&&(s.cardShowItems=[],r=!0),Array.isArray(s.memberGrowthValueBubbles)&&s.memberGrowthValueBubbles.length>0&&(s.memberGrowthValueBubbles=[],r=!0)}}return r}function ve(a){let e=a.data&&a.data.components;if(!Array.isArray(e))return!1;let t=!1;for(let r of e)if(!(!r||typeof r!="object"))if(r.key==="topBanner"||r.key==="middleBanner"||r.key==="pit"){if(r.visible!=="hidden"&&(r.visible="hidden",t=!0),r.key==="pit"&&r.config&&typeof r.config=="object")for(let n of Object.keys(r.config))r.config[n]&&typeof r.config[n]=="object"&&r.config[n].visible!=="hidden"&&(r.config[n].visible="hidden",t=!0)}else r.key==="serviceItem"&&r.config&&typeof r.config=="object"?r.config.exaltedCornerTag!=="hide"&&(r.config.exaltedCornerTag="hide",t=!0):r.key==="estimateBar"&&r.config&&typeof r.config=="object"?"strategy"in r.config&&(delete r.config.strategy,t=!0):r.key==="discount"&&r.config&&typeof r.config=="object"&&r.config.newbieDiscount!==!1&&(r.config.newbieDiscount=!1,t=!0);return t}function Me(a){let e=a.data;if(!e||typeof e!="object")return!1;let t=!1;return Array.isArray(e.middleBannerTextList)&&e.middleBannerTextList.length>0&&(e.middleBannerTextList=[],t=!0),e.middleBannerContentType&&(e.middleBannerContentType="",t=!0),e.couponTipText&&(e.couponTipText="",t=!0),t}function Le(a){let e=a.data&&a.data.result;if(!Array.isArray(e))return!1;let t=!1;for(let r of e){if(!r||typeof r!="object")continue;let n=r.subSendServiceMap;if(!(!n||typeof n!="object"))for(let s of Object.keys(n)){let i=n[s];if(Array.isArray(i))for(let o of i)o&&typeof o=="object"&&o.tag&&(o.tag="",t=!0)}}return t}function Be(a){let e=a.data;return!e||typeof e!="object"?!1:Array.isArray(e.data)&&e.data.length>0?(e.data=[],!0):!1}function Ee(a,e,t){if(/^https?:\/\/page\.cainiao\.com\/mcn\/union-post(\/index\.html)?(\?|#|$)/i.test(a))return e.includes("</head>")&&!e.includes('id="cn-clean-css"')?e.replace("</head>",`${we}</head>`):null;let r;try{r=JSON.parse(e)}catch{return null}return!r||typeof r!="object"?null:/^https?:\/\/dorangesource\.alicdn\.com\/im[a-z0-9]+\.json(\?|$)/i.test(a)?$e(r):/\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.(mshow|show|batch\.show\.v2)(\.cn)?\//i.test(a)?xe(r)?JSON.stringify(r):null:/\/gw\/mtop\.cainiao\.guoguo\.tdwxgateway\.ads\.show\.cn\//i.test(a)?Te(r)?JSON.stringify(r):null:/\/gw\/mtop\.cainiao\.app\.e2e\.engine\.page\.fetch(\.cn)?\//i.test(a)?Ie(r,t)?JSON.stringify(r):null:/\/gw\/mtop\.cainiao\.tdbuyer\.cvr\.user\.strategy\.cn\//i.test(a)?ve(r)?JSON.stringify(r):null:/\/gw\/mtop\.cainiao\.tdservicedisplay\.service\.list\.discount\.cn\//i.test(a)?Me(r)?JSON.stringify(r):null:/\/gw\/mtop\.cainiao\.tdbuyer\.cusmer\.group\.international\.get\.global\.cn\//i.test(a)?Le(r)?JSON.stringify(r):null:/\/gw\/mtop\.cainiao\.school\.homedelivery\.app\.home\.entry\.bubble\.cn\//i.test(a)&&Be(r)?JSON.stringify(r):null}(function(){try{let e=typeof $request<"u"&&$request.url?$request.url:"";if(!e){E({});return}if(typeof $response>"u"){Oe(e)||E({});return}let t=typeof $response<"u"?$response.body:null;if(!t||typeof t!="string"){E({});return}let r=Ae(),n=Ee(e,t,r);E(n!==null?{body:n}:{})}catch(e){C.error(e),E({})}})();})();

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
            trailerView(result, "h2_trailers", target.responseTrailers, config.phase === 'response' && config.responseBody);
        if (own(value, target.responseStatus)) {
            result["status"] = status(value[target.responseStatus]);
            if ("status" !== target.responseStatus)
                delete result[target.responseStatus];
        }
        const data = binaryBody(value);
        {
            if (data !== undefined && (typeof result.body !== 'string')) {
                const body = bytes(data);
                result.body = config.to === 'qx' && true && true && (config.phase === (requestRole ? 'request' : 'response') || requestRole && config.phase === 'echo')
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
        if (!synthetic && config.phase === 'request' && false && own(out, 'path')) {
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
            if (config.phase === 'response' && !config.responseBody && !synthetic)
                delete out.body;
            if (own(out, 'h2_trailers') && true && config.phase === 'response' && config.responseBody && !synthetic)
                out.trailers = out.h2_trailers;
            for (const key of ['h2_trailers', 'node', 'policy'])
                delete out[key];
            if (own(out, 'trailers')) {
                if (config.phase === 'response' && config.responseBody && !synthetic && out.trailers !== undefined)
                    out.trailers = trailers(out.trailers);
                else
                    delete out.trailers;
            }
        }
        for (const key of Object.keys(out))
            if (!['url', 'headers', 'body', 'bodyBytes', 'status', 'abort', ...(config.to === 'qx' && config.phase === 'request' && !synthetic ? ['path'] : []), ...(config.to === 'loon' ? ['h2_trailers'] : []), ...(config.to === 'surge' ? ['trailers'] : [])].includes(key)) {
                if (config.to === 'qx')
                    delete out[key];
                else
                    fail('unmapped completion field: ' + key);
            }
        if (target.completion.synthetic === 'flat')
            delete out.abort;
        if (target.completion.synthetic === 'flat' && !synthetic && config.phase === 'response' && own(out, 'headers') && !own(out, 'body') && !own(out, 'bodyBytes') && config.responseBody) {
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
        if (['task', 'network', 'generic'].includes(config.phase))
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
        else if (config.phase === 'echo' && (value && typeof value === 'object' && (own(value, 'status') || own(value, 'statusCode'))))
            synthetic = true;
        const out = message(payload, synthetic);
        if (synthetic) {
            if (target.completion.synthetic === 'flat') {
                if (config.phase !== 'echo')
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
            const name = "Cainiao.js";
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
    ;
    const script = Object.assign({}, host.script, { name: "Cainiao.js" });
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
if(({"request":["qx","surge"],"response":["qx","surge"]}[__rtHost.response===undefined?'request':'response']||[]).includes(__rtTarget)){return (function(nativeDone,run){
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
