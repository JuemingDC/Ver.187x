/* SPDX-License-Identifier: GPL-3.0-only; ScriptHub derivative. */
/* Adapter: GPL-3.0-only; derived from ScriptHub b943361f11be5795b3eb10f9cc4e5497642922fc. See vendor/script-hub/NOTICE.md. */
(function(){
const __rtTarget="qx";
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
})((undefined),{TextDecoder:typeof TextDecoder==='undefined'?undefined:TextDecoder}),response:typeof $response==='undefined'?undefined:$response,done:$done,task:typeof $task==='undefined'?undefined:$task,prefs:typeof $prefs==='undefined'?undefined:$prefs,notifyQx:typeof $notify==='undefined'?undefined:$notify,environment:typeof $environment==='undefined'?undefined:$environment,script:typeof $script==='undefined'?undefined:$script,compression:undefined,aes:undefined,global:globalThis,setTimeout:typeof setTimeout==='undefined'?undefined:setTimeout,url:undefined};
const __rtContexts={"request":{"qx":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"statusCode","responseTrailers":null,"scriptStartTime":"absent","binaryField":"bodyBytes","store":{"style":"prefs","read":"valueForKey","write":"setValueForKey","remove":"removeValueForKey","undefinedDeletes":false},"http":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"notification":{"root":"$notify","open":"open-url","media":"media-url","action":null,"openAction":null,"stringLink":false,"delay":false},"completion":{"statusEncoding":"line","synthetic":"flat"},"argument":"absent"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"phase":"request","responseBody":false}},"response":{"qx":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"statusCode","responseTrailers":null,"scriptStartTime":"absent","binaryField":"bodyBytes","store":{"style":"prefs","read":"valueForKey","write":"setValueForKey","remove":"removeValueForKey","undefinedDeletes":false},"http":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"notification":{"root":"$notify","open":"open-url","media":"media-url","action":null,"openAction":null,"stringLink":false,"delay":false},"completion":{"statusEncoding":"line","synthetic":"flat"},"argument":"absent"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"phase":"response","responseBody":true}}},__rtConfig=__rtContexts[__rtHost.response===undefined?'request':'response']?.[__rtTarget];
if(!__rtConfig)throw new Error('Unregistered HTTP source/target declaration');


const __rtRunSource=(0,function(__rtScope){with(__rtScope){return(function(){
/* WayX: author source */
(()=>{var ie=Object.defineProperty;var W=r=>{throw TypeError(r)};var oe=(r,e,t)=>e in r?ie(r,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):r[e]=t;var h=(r,e,t)=>oe(r,typeof e!="symbol"?e+"":e,t),D=(r,e,t)=>e.has(r)||W("Cannot "+t);var p=(r,e,t)=>(D(r,e,"read from private field"),t?t.call(r):e.get(r)),I=(r,e,t)=>e.has(r)?W("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(r):e.set(r,t),M=(r,e,t,a)=>(D(r,e,"write to private field"),a?a.call(r,t):e.set(r,t),t),z=(r,e,t)=>(D(r,e,"access private method"),t);var A=(function(){switch(!0){case(typeof $task<"u"||typeof $prefs<"u"):return"Quantumult X";case typeof $loon<"u":return"Loon";case typeof $rocket<"u":return"Shadowrocket";case typeof Egern<"u":return"Egern";case!!(typeof $environment<"u"&&$environment?.["surge-version"]):return"Surge";case!!(typeof $environment<"u"&&$environment?.["stash-version"]):return"Stash";case typeof Cloudflare<"u":return"Worker";case!!(typeof process<"u"&&process?.versions?.node):return"Node.js";default:return}})();var k,E,N,b,s=class s{static error(...e){if(!(p(s,b)<1)){switch(A){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":case"Quantumult X":default:e=e.map(t=>`\u274C ${t}`);break;case"Worker":case"Node.js":e=e.map(t=>`\u274C ${t?.stack??t}`);break}s.log(...e)}}static info(...e){p(s,b)<3||(e=e.map(t=>`\u2139\uFE0F ${t}`),s.log(...e))}static get logLevel(){switch(p(s,b)){case 0:return"OFF";case 1:return"ERROR";case 2:return"WARN";case 3:default:return"INFO";case 4:return"DEBUG";case 5:return"ALL"}}static set logLevel(e){switch(typeof e){case"string":e=e.toLowerCase();break;case"number":break;default:e="warn";break}switch(e){case 0:case"off":M(s,b,0);break;case 1:case"error":M(s,b,1);break;case 2:case"warn":case"warning":default:M(s,b,2);break;case 3:case"info":M(s,b,3);break;case 4:case"debug":M(s,b,4);break;case 5:case"all":M(s,b,5);break}}static warn(...e){p(s,b)<2||(e=e.map(t=>`\u26A0\uFE0F ${t}`),s.log(...e))}};k=new WeakMap,E=new WeakMap,N=new WeakMap,b=new WeakMap,I(s,k,new Map([])),I(s,E,[]),I(s,N,new Map([])),h(s,"clear",()=>{}),h(s,"count",(e="default")=>{switch(p(s,k).has(e)){case!0:p(s,k).set(e,p(s,k).get(e)+1);break;case!1:p(s,k).set(e,0);break}s.log(`${e}: ${p(s,k).get(e)}`)}),h(s,"countReset",(e="default")=>{switch(p(s,k).has(e)){case!0:p(s,k).set(e,0),s.log(`${e}: ${p(s,k).get(e)}`);break;case!1:s.warn(`Counter "${e}" doesn\u2019t exist`);break}}),h(s,"debug",(...e)=>{p(s,b)<4||(e=e.map(t=>`\u{1F171}\uFE0F ${t}`),s.log(...e))}),h(s,"exception",(...e)=>s.error(...e)),h(s,"group",e=>p(s,E).unshift(e)),h(s,"groupEnd",()=>p(s,E).shift()),I(s,b,3),h(s,"log",(...e)=>{p(s,b)!==0&&(e=e.flatMap(t=>{switch(typeof t){case"object":return[JSON.stringify(t)];case"bigint":case"number":case"boolean":return[t.toString()];case"string":return t.split(/\r?\n/u);default:return[t]}}),p(s,E).forEach(t=>{e=e.map(a=>`  ${a}`),e.unshift(`\u25BC ${t}:`)}),e=["",...e],console.log(e.join(`
`)))}),h(s,"time",(e="default")=>p(s,N).set(e,Date.now())),h(s,"timeEnd",(e="default")=>p(s,N).delete(e)),h(s,"timeLog",(e="default")=>{let t=p(s,N).get(e);t?s.log(`${e}: ${Date.now()-t}ms`):s.warn(`Timer "${e}" doesn\u2019t exist`)});var m=s;var P,G,x=class x{static escape(e){let t={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};return e.replace(/[&<>"']/g,a=>t[a])}static get(e={},t="",a=void 0){Array.isArray(t)||(t=x.toPath(t));let n=t.reduce((i,o)=>Object(i)[o],e);return n===void 0?a:n}static merge(e,...t){var a,n;if(e==null)return e;for(let i of t)if(i!=null)for(let o of Object.keys(i)){let d=i[o],f=e[o];switch(!0){case(z(a=x,P,G).call(a,d)&&z(n=x,P,G).call(n,f)):e[o]=x.merge(f,d);break;case(d instanceof Map&&f instanceof Map):if(d.size>0)for(let[u,S]of d)f.set(u,S);break;case(d instanceof Set&&f instanceof Set):if(d.size>0)for(let u of d)f.add(u);break;case(d instanceof Map&&d.size===0&&f!==void 0):case(d instanceof Set&&d.size===0&&f!==void 0):break;case d!==void 0:e[o]=d;break}}return e}static omit(e={},t=[]){return Array.isArray(t)||(t=[t.toString()]),t.forEach(a=>x.unset(e,a)),e}static pick(e={},t=[]){Array.isArray(t)||(t=[t.toString()]);let a=Object.entries(e).filter(([n,i])=>t.includes(n));return Object.fromEntries(a)}static set(e,t,a){return Array.isArray(t)||(t=x.toPath(t)),t.slice(0,-1).reduce((n,i,o)=>Object(n[i])===n[i]?n[i]:n[i]=/^\d+$/.test(t[o+1])?[]:{},e)[t[t.length-1]]=a,e}static toPath(e){return e.replace(/\[(\d+)\]/g,".$1").split(".").filter(Boolean)}static unescape(e){let t={"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'"};return e.replace(/&amp;|&lt;|&gt;|&quot;|&#39;/g,a=>t[a])}static unset(e={},t=""){return Array.isArray(t)||(t=x.toPath(t)),t.reduce((n,i,o)=>o===t.length-1?(delete n[i],!0):Object(n)[i],e)}};P=new WeakSet,G=function(e){if(e===null||typeof e!="object")return!1;let t=Object.getPrototypeOf(e);return t===null||t===Object.prototype},I(x,P);var T=x;var K={100:"Continue",101:"Switching Protocols",102:"Processing",103:"Early Hints",200:"OK",201:"Created",202:"Accepted",203:"Non-Authoritative Information",204:"No Content",205:"Reset Content",206:"Partial Content",207:"Multi-Status",208:"Already Reported",226:"IM Used",300:"Multiple Choices",301:"Moved Permanently",302:"Found",304:"Not Modified",307:"Temporary Redirect",308:"Permanent Redirect",400:"Bad Request",401:"Unauthorized",402:"Payment Required",403:"Forbidden",404:"Not Found",405:"Method Not Allowed",406:"Not Acceptable",407:"Proxy Authentication Required",408:"Request Timeout",409:"Conflict",410:"Gone",411:"Length Required",412:"Precondition Failed",413:"Content Too Large",414:"URI Too Long",415:"Unsupported Media Type",416:"Range Not Satisfiable",417:"Expectation Failed",418:"I'm a teapot",421:"Misdirected Request",422:"Unprocessable Entity",423:"Locked",424:"Failed Dependency",425:"Too Early",426:"Upgrade Required",428:"Precondition Required",429:"Too Many Requests",431:"Request Header Fields Too Large",451:"Unavailable For Legal Reasons",500:"Internal Server Error",501:"Not Implemented",502:"Bad Gateway",503:"Service Unavailable",504:"Gateway Timeout",505:"HTTP Version Not Supported",506:"Variant Also Negotiates",507:"Insufficient Storage",508:"Loop Detected",510:"Not Extended",511:"Network Authentication Required"};function C(r={}){switch(A){case"Surge":r.policy&&T.set(r,"headers.X-Surge-Policy",r.policy),m.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${new Date().getTime()/1e3-$script.startTime} \u79D2`),$done(r);break;case"Loon":r.policy&&(r.node=r.policy),m.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`),$done(r);break;case"Stash":r.policy&&T.set(r,"headers.X-Stash-Selected-Proxy",encodeURI(r.policy)),m.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`),$done(r);break;case"Egern":m.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(r);break;case"Shadowrocket":m.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(r);break;case"Quantumult X":switch(r.policy&&T.set(r,"opts.policy",r.policy),r=T.pick(r,["status","url","headers","body","bodyBytes"]),typeof r.status){case"number":r.status=`HTTP/1.1 ${r.status} ${K[r.status]}`;break;case"string":case"undefined":break;default:throw new TypeError(`${Function.name}: \u53C2\u6570\u7C7B\u578B\u9519\u8BEF, status \u5FC5\u987B\u4E3A\u6570\u5B57\u6216\u5B57\u7B26\u4E32`)}r.body instanceof ArrayBuffer?(r.bodyBytes=r.body,delete r.body):ArrayBuffer.isView(r.body)?(r.bodyBytes=r.body.buffer.slice(r.body.byteOffset,r.body.byteLength+r.body.byteOffset),delete r.body):r.body&&delete r.bodyBytes,m.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(r);break;case"Worker":m.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");break;case"Node.js":m.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),process.exit(1);break;default:m.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");break}}var R,c=class c{static getItem(e,t=null){let a=t;switch(e.startsWith("@")){case!0:{let{key:n,path:i}=e.match(p(c,R))?.groups;e=n;let o=c.getItem(e,{});typeof o!="object"&&(o={}),a=T.get(o,i);try{a=JSON.parse(a)}catch{}break}default:switch(A){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":a=$persistentStore.read(e);break;case"Quantumult X":a=$prefs.valueForKey(e);break;case"Worker":c.data=c.data??{},a=c.data[e];break;case"Node.js":c.data=c.nodeBackend.load(c.dataFile),a=c.data?.[e];break;default:a=c.data?.[e]||null;break}try{a=JSON.parse(a)}catch{}break}return a??t}static setItem(e=new String,t=new String){let a=!1;switch(typeof t==="object"?t=JSON.stringify(t):t=String(t),e.startsWith("@")){case!0:{let{key:n,path:i}=e.match(p(c,R))?.groups;e=n;let o=c.getItem(e,{});typeof o!="object"&&(o={}),T.set(o,i,t),a=c.setItem(e,o);break}default:switch(A){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":a=$persistentStore.write(t,e);break;case"Quantumult X":a=$prefs.setValueForKey(t,e);break;case"Worker":c.data=c.data??{},c.data[e]=t,a=!0;break;case"Node.js":c.data=c.nodeBackend.load(c.dataFile),c.data[e]=t,c.nodeBackend.write(c.dataFile,c.data),a=!0;break;default:a=c.data?.[e]||null;break}break}return a}static removeItem(e){let t=!1;switch(e.startsWith("@")){case!0:{let{key:a,path:n}=e.match(p(c,R))?.groups;e=a;let i=c.getItem(e);typeof i!="object"&&(i={}),T.unset(i,n),t=c.setItem(e,i);break}default:switch(A){case"Surge":t=$persistentStore.write(null,e);break;case"Loon":case"Stash":case"Egern":case"Shadowrocket":t=!1;break;case"Quantumult X":t=$prefs.removeValueForKey(e);break;case"Worker":c.data=c.data??{},delete c.data[e],t=!0;break;case"Node.js":c.data=c.nodeBackend.load(c.dataFile),delete c.data[e],c.nodeBackend.write(c.dataFile,c.data),t=!0;break;default:t=!1;break}break}return t}static clear(){let e=!1;switch(A){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":e=!1;break;case"Quantumult X":e=$prefs.removeAllValues();break;case"Worker":c.data={},e=!0;break;case"Node.js":c.data=c.nodeBackend.load(c.dataFile),c.data={},c.nodeBackend.write(c.dataFile,c.data),e=!0;break;default:e=!1;break}return e}};R=new WeakMap,h(c,"data",null),h(c,"dataFile","box.dat"),h(c,"nodeBackend",null),I(c,R,/^@(?<key>[^.]+)(?:\.(?<path>.*))?$/);var U=c;var V="23050476",Z="Cainiao.Clean.OrangeMeta.v1",_="https://gw.alicdn.com/imgextra/i4/O1CN01qBWzQQ1uGAruk8xYt_!!6000000006009-2-tps-136-136.png",q={launch_splash:"nscnsplash.json",HomeBirdMarketing:"nscnhbm.json"},ee={};for(let[r,e]of Object.entries(q))ee[e]=r;var se={launch_splash:{RTB_timeout_in_millisecond:"0",ad_shake_range:"999",ad_slide_distance:"9999",block_ads_user_ids:"[]",block_splash_ads_by_call_app_values:"[]",dismiss_button_position:"2",dual_side_trigger_angle_threshold_x:"999",dual_side_trigger_angle_threshold_y:"999",dual_side_trigger_angle_threshold_z:"999",fullscreen_slide_horizontal_distance:"9999",fullscreen_slide_right_distance:"9999",fullscreen_slide_up_distance:"9999",ignores_axis_z:"true",is_4G_5G_download_video_enabled:"false",is_csj_sdk_enabled:"false",is_ylh_sdk_enabled:"false",little_handle:'{"enabled":false}',min_free_disk_space_ratio_download_video:"1",min_interval_between_two_shows:"999999999",min_interval_between_two_shows_by_request:"true",stealth_jump_monitor_enabled:"false",trigger_angle_threshold_x:"999",trigger_angle_threshold_y:"999",trigger_angle_threshold_z:"999"},HomeBirdMarketing:{double11HRG:'{"hasActivity":false}',useVolans:"false"}},X=new Set(["10","52","177","328","366","469","481","498","615","618","894","899","1018","1028","1137","1332","1371","1372","1431","1498","1555","1562","1788","1827","1893","2090","2114","2117","2163","2189","2190","2351","2373","2415","2466","2467","2468","2485","2491","2506","2575","2621","2714","2719","2721","2756"]),Q=new Set(["629","1852","1933","1938","2069","2656","2660","2740","2748","2787","2788","2794","2823","2832","2833"]),ce='<style id="cn-clean-css">[class*="portal-ai-entry-container"],[class*="portal-marketing-tiles"],[class*="ai-send-float"],[class*="right-corner-tag-hot"]{display:none!important}</style>';function te(r){let e=[];for(let l=0;l<r.length;l++){let g=r.charCodeAt(l);g<128?e.push(g):g<2048?e.push(g>>6|192,g&63|128):(g&64512)===55296&&l+1<r.length&&(r.charCodeAt(l+1)&64512)===56320?(g=65536+((g&1023)<<10)+(r.charCodeAt(++l)&1023),e.push(g>>18|240,g>>12&63|128,g>>6&63|128,g&63|128)):e.push(g>>12|224,g>>6&63|128,g&63|128)}let t=e.length*8;for(e.push(128);e.length%64!==56;)e.push(0);for(let l=0;l<4;l++)e.push(t>>>l*8&255);let a=Math.floor(t/4294967296);for(let l=0;l<4;l++)e.push(a>>>l*8&255);let n=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21],i=new Uint32Array(64);for(let l=0;l<64;l++)i[l]=Math.floor(Math.abs(Math.sin(l+1))*4294967296)>>>0;let o=1732584193,d=4023233417,f=2562383102,u=271733878,S=new Uint32Array(16);for(let l=0;l<e.length;l+=64){for(let y=0;y<16;y++){let v=l+y*4;S[y]=(e[v]|e[v+1]<<8|e[v+2]<<16|e[v+3]<<24)>>>0}let g=o,w=d,L=f,O=u;for(let y=0;y<64;y++){let v,F;y<16?(v=w&L|~w&O,F=y):y<32?(v=O&w|~O&L,F=(5*y+1)%16):y<48?(v=w^L^O,F=(3*y+5)%16):(v=L^(w|~O),F=7*y%16);let J=n[y>>4<<2|y&3],H=g+v+i[y]+S[F]>>>0;g=O,O=L,L=w,w=w+(H<<J|H>>>32-J)>>>0}o=o+g>>>0,d=d+w>>>0,f=f+L>>>0,u=u+O>>>0}let $=l=>{let g="";for(let w=0;w<4;w++)g+=(l>>>w*8&255).toString(16).padStart(2,"0");return g};return $(o)+$(d)+$(f)+$(u)}function B(r,e,t){let a={"Content-Type":e,"Cache-Control":"no-store"};A==="Quantumult X"?C({status:`HTTP/1.1 ${r} OK`,headers:a,body:t}):C({response:{status:r,headers:a,body:t}})}function ae(r,e,t,a){let n=se[r];return n?JSON.stringify({appKey:V,appVersion:"*",content:n,createTime:"1711418746773",id:te(r),loadLevel:a||"HIGH",name:r,resourceId:e,type:"STANDARD",version:String(t||"2120261225120000000")}):null}function de(r){if(!r||typeof r!="object"||String(r.appKey||"")!==V||!Array.isArray(r.mergedNamespaces))return null;let e={},t=!1;for(let a of r.mergedNamespaces){if(!a||!q[a.name])continue;let n=q[a.name];a.loadLevel="HIGH",a.highLazy=0;let i=a.loadLevel,o=String(a.version||"2120261225120000000"),d=ae(a.name,n,o,i);if(d){let f=te(d);if(a.resourceId=n,a.md5=f,e[n]=[a.name,o,i],Array.isArray(a.candidates))for(let u of a.candidates)!u||typeof u!="object"||(u.resourceId=n,u.version=o,u.md5=f);t=!0}}return t?(U.setItem(Z,e),JSON.stringify(r)):null}function fe(r){let e=r.match(/\/(nscn[a-z]+\.json)(?:\?|$)/i);if(!e||!e[1])return!1;let t=e[1].toLowerCase(),a=U.getItem(Z,null),n=ee[t]||"",i="2120261225120000000",o="HIGH";if(a&&typeof a=="object"&&Array.isArray(a[t])&&(n=a[t][0]||n,i=a[t][1]||i,o=a[t][2]||o),!n)return!1;let d=ae(n,t,i,o);return d?(B(200,"application/json; charset=utf-8",d),!0):!1}function ue(r){if(/^https?:\/\/dorangesource\.alicdn\.com\/nscn[a-z]+\.json(\?|$)/i.test(r))return fe(r);if(/\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.index\.cn\//i.test(r))return B(200,"application/json; charset=utf-8",'{"api":"mtop.cainiao.guoguo.nbnetflow.ads.index.cn","data":{"result":[]},"ret":["SUCCESS::\u8C03\u7528\u6210\u529F"],"v":"1.0"}'),!0;if(/\/gw\/mtop\.cainiao\.adkeyword\.get\.cn\//i.test(r))return B(200,"application/json; charset=utf-8",'{"api":"mtop.cainiao.adkeyword.get.cn","data":{"result":{"adHotKeywords":[]}},"ret":["SUCCESS::\u8C03\u7528\u6210\u529F"],"v":"1.0"}'),!0;if(/\/gw\/mtop\.cainiao\.tdbuyer\.agent\.activity\.title\.config\.cn\//i.test(r))return B(200,"application/json; charset=utf-8",'{"api":"mtop.cainiao.tdbuyer.agent.activity.title.config.cn","data":{"data":[]},"ret":["SUCCESS::\u8C03\u7528\u6210\u529F"],"v":"1.0"}'),!0;if(/\/gw\/mtop\.cainiao\.app\.home\.v90\.bottom\.area\//i.test(r))return B(200,"application/json; charset=utf-8",'{"api":"mtop.cainiao.app.home.v90.bottom.area","data":{"operation_bottom_list":[]},"ret":["SUCCESS::\u8C03\u7528\u6210\u529F"],"v":"1.0"}'),!0;let e=r.match(/\/gw\/(mtop\.cainiao\.app\.home\.tabbar\.marketing\.get\.cn|mtop\.cainiao\.nbpushcenter\.package\.homepage\.pop\.cn|mtop\.cnactivitycenter\.feedsactivity\.queryexpandprogress\.cn)\//i);if(e)return B(200,"application/json; charset=utf-8",JSON.stringify({api:e[1].toLowerCase(),data:{},ret:["SUCCESS::\u8C03\u7528\u6210\u529F"],v:"1.0"})),!0;let t=r.match(/\/gw\/(mtop\.cainiao\.guoguo\.ads\.(?:expose\.mreply|expose\.reply|click\.reply|close\.reply)\.cn)\//i);return t?(B(200,"application/json; charset=utf-8",JSON.stringify({api:t[1].toLowerCase(),data:{result:!0},ret:["SUCCESS::\u8C03\u7528\u6210\u529F"],v:"1.0"})),!0):!1}function j(r){return!r||typeof r!="object"?"":r.pitId!==void 0&&r.pitId!==null&&String(r.pitId)!==""?String(r.pitId):typeof r.adUtArgs=="string"&&r.adUtArgs.includes("#")?r.adUtArgs.split("#")[0]:""}function re(r){if(!r||typeof r!="object")return!1;if(r.pitTypeName==="bannerDTO"||String(r.reportId||"").startsWith("guo_ld_banner"))return!0;let e=r.materialContentMapper;if(!e||typeof e!="object")return!1;if(e.bizType==="popup"||e.subBizType==="couponPopup"||e.subBizType==="venueMultiPool"||e.showType==="checkboxSelectAlert"||e.alertMode||e.activityId==="feedsRedPacketActivity"||e.bannerAdsLogo||e.dialogMainTitle||e.showInfo&&(e.showInfo.rewardFloat||e.showInfo.rewardBottomFloatBar||e.showInfo.homeTopFloat)||e.eventName==="guojiang")return!0;let t=JSON.stringify(e);return!!/新人送裹酱|送裹酱|领取裹酱|领裹酱|裹酱待领取|\+\d+裹酱|今日过期/.test(t)}function ne(r){if(!Array.isArray(r))return null;let e=[],t=!1;for(let a of r){if(!a||typeof a!="object")continue;let n=a.materialContentMapper;n&&typeof n=="object"&&n.forbidSplashAdInfo&&typeof n.forbidSplashAdInfo=="object"?(n.forbidSplashAdInfo.forbid="true",e.push(a),t=!0):n&&typeof n=="object"&&n.adxContentTag==="invalid_preloaded_ads"&&e.push(a)}return t||e.push({id:"69791",pitId:"553",materialContentMapper:{forbidSplashAdInfo:{reason:null,forbid:"true",class:"com.cainiao.adx.api.domain.response.ForbidSplashAdInfo"}}}),e}function Y(r,e){let t=String(r||"").split("#")[0];if(X.has(t))return{value:[],changed:!0};if(t==="553"&&Array.isArray(e))return{value:ne(e),changed:!0};if(t==="1789"&&Array.isArray(e)){let a=!1;for(let n of e)n&&n.materialContentMapper&&n.materialContentMapper.biddingSwitch!=="false"&&(n.materialContentMapper.biddingSwitch="false",a=!0);return{value:e,changed:a}}if(t==="1802"&&Array.isArray(e)){let a=!1;for(let n of e)n&&n.materialContentMapper&&n.materialContentMapper.isForbid!=="true"&&(n.materialContentMapper.isForbid="true",a=!0);return{value:e,changed:a}}if(t==="2643"&&Array.isArray(e)){let a=!1;for(let n of e)n&&n.materialContentMapper&&n.materialContentMapper.clientBiddingEnabled!=="false"&&(n.materialContentMapper.clientBiddingEnabled="false",a=!0);return{value:e,changed:a}}if(Array.isArray(e)&&e.length>0){let a=e.filter(n=>{let i=j(n);return!(i&&X.has(i)||re(n))});if(a.length!==e.length)return{value:a,changed:!0}}return{value:e,changed:!1}}function le(r){let e=r.data;if(!e||typeof e!="object")return!1;let t=!1;if(Array.isArray(e.result)){if(e.result.length===0)return!1;let a=j(e.result[0]);if(a==="553")return e.result=ne(e.result),!0;let n=Y(a,e.result);return n.changed&&(e.result=n.value,t=!0),t}for(let a of Object.keys(e)){let n=Y(a,e[a]);n.changed&&(e[a]=n.value,t=!0)}return t}function pe(r){let e=r.data;if(!e||typeof e!="object"||!Array.isArray(e.result)||e.result.length===0)return!1;let t=j(e.result[0]);if(t==="2834")return!1;if(t==="1781"){let n=!1;for(let i of e.result){let o=i&&i.materialContentMapper;o&&typeof o=="object"&&o.tagName&&(o.tagName="",n=!0)}return n}if(Q.has(t))return e.result=[],!0;let a=e.result.filter(n=>{let i=j(n);return!(i&&Q.has(i)||re(n))});return a.length!==e.result.length?(e.result=a,!0):!1}function ge(r,e,t){if(!r||typeof r!="object")return!1;let a=String(e||"").trim().toLowerCase(),n=String(t||"").trim();if(!(a==="gjjf"||n==="\u88F9\u9171"||n==="\u88F9\u9171\u79EF\u5206"))return!1;let o=!1;for(let d of["imageUrl","icon","lottieUrl","apngUrl","dynamicIcon","gifUrl"])d in r&&(d==="imageUrl"||d==="icon"?r[d]!==_&&(r[d]=_,o=!0):r[d]&&(delete r[d],o=!0));return o}function ye(r){let e=r.data;if(!e||typeof e!="object")return!1;let t=!1;if(Array.isArray(e.data)){let n=e.data.length;return e.data=e.data.filter(i=>{if(!i||typeof i!="object")return!0;let o=String(i.key||""),d=String(i.config&&i.config.type||"");if(o==="todo"||d==="banner_area_2025"||o==="newcomer"||d==="new_user_award_2025")return!1;if((o==="header"||d==="search_2025")&&i.data&&typeof i.data=="object"){let f=i.data.search&&i.data.search.data&&i.data.search.data.data;if(f&&Array.isArray(f.items)&&f.items.length>0){let u=f.items.find(S=>S&&S.materialContentMapper&&String(S.materialContentMapper.promotionHintText||"").includes("\u8BF7\u8F93\u5165\u8981\u67E5\u8BE2\u7684\u8FD0\u5355\u53F7"))||f.items[0];u&&u.materialContentMapper&&(u.materialContentMapper.promotionHintText="\u8BF7\u8F93\u5165\u8981\u67E5\u8BE2\u7684\u8FD0\u5355\u53F7",u.materialContentMapper.hintText="\u8BF7\u8F93\u5165\u8981\u67E5\u8BE2\u7684\u8FD0\u5355\u53F7"),f.items=u?[u]:[],t=!0}}if((o==="app"||d==="icons_2025")&&i.data&&typeof i.data=="object"){let f=i.data.bubble&&i.data.bubble.data&&i.data.bubble.data.data;f&&Array.isArray(f.items)&&f.items.length>0&&(f.items=[],t=!0);let u=i.data.icon&&i.data.icon.data&&i.data.icon.data.data;if(u&&Array.isArray(u.items))for(let S of u.items){let $=S&&S.materialContentMapper;$&&ge($,$.key,$.title)&&(t=!0)}}return!0}),e.data.length!==n&&(t=!0),t}let a=e.data;if(!a||typeof a!="object")return!1;if(a.data&&typeof a.data=="object"&&(a.data.mainSearch&&a.data.mainSearch.bizData&&Array.isArray(a.data.mainSearch.bizData.searchContents)&&a.data.mainSearch.bizData.searchContents.length>0&&(a.data.mainSearch.bizData.searchContents=[],t=!0),Array.isArray(a.data.operationList))){let n=a.data.operationList.length;a.data.operationList=a.data.operationList.filter(i=>{if(!i||typeof i!="object")return!0;let o=String(i.type||"");if(o==="icons"||o==="new_user_award")return!1;if(o==="kingkong"&&i.bizData&&Array.isArray(i.bizData.items))for(let d of i.bizData.items)!d||typeof d!="object"||("bubbleText"in d&&(delete d.bubbleText,t=!0),"bubbleAdUtArgs"in d&&(delete d.bubbleAdUtArgs,t=!0));return!0}),a.data.operationList.length!==n&&(t=!0)}if(a.modalList&&a.modalList.data&&a.modalList.data.data&&Array.isArray(a.modalList.data.data.items)&&a.modalList.data.data.items.length>0&&(a.modalList.data.data.items=[],t=!0),a.header&&a.order){for(let n of["activity","banner"])n in a&&(delete a[n],t=!0);if(a.wallet&&a.wallet.data&&a.wallet.data.data&&typeof a.wallet.data.data=="object"&&"green"in a.wallet.data.data&&(delete a.wallet.data.data.green,t=!0),a.vip&&a.vip.data&&a.vip.data.data&&typeof a.vip.data.data=="object"){let n=a.vip.data.data;Array.isArray(n.cardShowItems)&&n.cardShowItems.length>0&&(n.cardShowItems=[],t=!0),Array.isArray(n.memberGrowthValueBubbles)&&n.memberGrowthValueBubbles.length>0&&(n.memberGrowthValueBubbles=[],t=!0)}}return t}function he(r){let e=r.data&&r.data.components;if(!Array.isArray(e))return!1;let t=!1;for(let a of e)if(!(!a||typeof a!="object"))if(a.key==="topBanner"||a.key==="middleBanner"||a.key==="pit"){if(a.visible!=="hidden"&&(a.visible="hidden",t=!0),a.key==="pit"&&a.config&&typeof a.config=="object")for(let n of Object.keys(a.config))a.config[n]&&typeof a.config[n]=="object"&&a.config[n].visible!=="hidden"&&(a.config[n].visible="hidden",t=!0)}else a.key==="serviceItem"&&a.config&&typeof a.config=="object"?a.config.exaltedCornerTag!=="hide"&&(a.config.exaltedCornerTag="hide",t=!0):a.key==="estimateBar"&&a.config&&typeof a.config=="object"?"strategy"in a.config&&(delete a.config.strategy,t=!0):a.key==="discount"&&a.config&&typeof a.config=="object"&&a.config.newbieDiscount!==!1&&(a.config.newbieDiscount=!1,t=!0);return t}function be(r){let e=r.data;if(!e||typeof e!="object")return!1;let t=!1;return Array.isArray(e.middleBannerTextList)&&e.middleBannerTextList.length>0&&(e.middleBannerTextList=[],t=!0),e.middleBannerContentType&&(e.middleBannerContentType="",t=!0),e.couponTipText&&(e.couponTipText="",t=!0),t}function me(r){let e=r.data&&r.data.result;if(!Array.isArray(e))return!1;let t=!1;for(let a of e){if(!a||typeof a!="object")continue;let n=a.subSendServiceMap;if(!(!n||typeof n!="object"))for(let i of Object.keys(n)){let o=n[i];if(Array.isArray(o))for(let d of o)d&&typeof d=="object"&&d.tag&&(d.tag="",t=!0)}}return t}function we(r){let e=r.data;return!e||typeof e!="object"?!1:Array.isArray(e.data)&&e.data.length>0?(e.data=[],!0):!1}function Se(r){let e=r.data&&r.data.uiProtocolData;if(!e||typeof e!="object")return!1;let t=!1;if(Array.isArray(e.body)){for(let a of e.body)if(!(!a||!Array.isArray(a.group)))for(let n of a.group){if(!n||typeof n!="object"||!n.data||typeof n.data!="object")continue;let i=n.data.labelText;if(i&&typeof i=="object"){let o=JSON.stringify(i);(o.includes("\u65E7\u7269\u56DE\u6536")||o.includes("\u65E7\u8863\u56DE\u6536")||o.includes("cainiao-huishou"))&&(delete n.data.labelText,t=!0)}}}return t}function Ae(r,e){if(/^https?:\/\/page\.cainiao\.com\/mcn\/union-post(\/index\.html)?(\?|#|$)/i.test(r))return e.includes("</head>")&&!e.includes('id="cn-clean-css"')?e.replace("</head>",`${ce}</head>`):null;let t;try{t=JSON.parse(e)}catch{return null}return!t||typeof t!="object"?null:/^https?:\/\/dorangesource\.alicdn\.com\/im[a-z0-9]+\.json(\?|$)/i.test(r)?de(t):/\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.(mshow|show|batch\.show\.v2)(\.cn)?\//i.test(r)?le(t)?JSON.stringify(t):null:/\/gw\/mtop\.cainiao\.guoguo\.tdwxgateway\.ads\.show\.cn\//i.test(r)?pe(t)?JSON.stringify(t):null:/\/gw\/mtop\.cainiao\.app\.e2e\.engine\.page\.fetch(\.cn)?\//i.test(r)?ye(t)?JSON.stringify(t):null:/\/gw\/mtop\.cainiao\.tdbuyer\.cvr\.user\.strategy\.cn\//i.test(r)?he(t)?JSON.stringify(t):null:/\/gw\/mtop\.cainiao\.tdservicedisplay\.service\.list\.discount\.cn\//i.test(r)?be(t)?JSON.stringify(t):null:/\/gw\/mtop\.cainiao\.tdbuyer\.cusmer\.group\.international\.get\.global\.cn\//i.test(r)?me(t)?JSON.stringify(t):null:/\/gw\/mtop\.cainiao\.school\.homedelivery\.app\.home\.entry\.bubble\.cn\//i.test(r)?we(t)?JSON.stringify(t):null:/\/gw\/mtop\.cainiao\.lde\.detail\.ordercode\.mailno\.rescode\.get\.cn\//i.test(r)&&Se(t)?JSON.stringify(t):null}(function(){try{let e=typeof $request<"u"&&$request.url?$request.url:"";if(!e){C({});return}if(typeof $response>"u"){ue(e)||C({});return}let t=typeof $response<"u"?$response.body:null;if(!t||typeof t!="string"){C({});return}let a=Ae(e,t);C(a!==null?{body:a}:{})}catch(e){m.error(e),C({})}})();})();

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
    const binaryBody = value => { const field = "bodyBytes", alternate = field === 'body' ? 'bodyBytes' : 'body'; return binary(value[field]) ? value[field] : binary(value[alternate]) ? value[alternate] : undefined; };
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
    const headerView = value => headers(value);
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
        if (requestRole && false && true && !own(result, 'id') && host.request && typeof host.request.sessionIndex === 'string') {
            result.id = host.request.sessionIndex;
        }
        const nativeHeaders = value.headers;
        if (nativeHeaders !== undefined)
            result.headers = headerView(nativeHeaders);
        if (!requestRole)
            trailerView(result, "h2_trailers", null, config.phase === 'response' && config.responseBody);
        if (own(value, "statusCode")) {
            result["status"] = status(value["statusCode"]);
            delete result["statusCode"];
        }
        const data = binaryBody(value);
        {
            if (data !== undefined && (typeof result.body !== 'string')) {
                const body = bytes(data);
                result.body = (config.phase === (requestRole ? 'request' : 'response') || requestRole && config.phase === 'echo')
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
            ;
        }
        if (own(out, 'statusCode') && !own(out, 'status'))
            out.status = out.statusCode;
        delete out.statusCode;
        if (own(out, 'status'))
            out.status = statusLine(out.status);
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
            {
                out.bodyBytes = buffer(out.body);
                delete out.body;
            }
        }
        ;
        for (const key of Object.keys(out))
            if (!['url', 'headers', 'body', 'bodyBytes', 'status', 'abort', ...(config.phase === 'request' && !synthetic ? ['path'] : []), ...([]), ...([])].includes(key)) {
                delete out[key];
            }
        delete out.abort;
        if (!synthetic && config.phase === 'response' && own(out, 'headers') && !own(out, 'body') && !own(out, 'bodyBytes') && config.responseBody) {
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
            {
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
                req["bodyBytes"] = buffer(requestBody);
            else
                req.body = requestBody;
        }
        const mapped = {};
        for (const semantic of ['redirect', 'cookie', 'tls'])
            mapped[target.http[semantic]] = own(options, http[semantic]) ? options[http[semantic]] : http.defaults[semantic];
        if (own(options, http.policy)) {
            const policyValue = options[http.policy];
            if (policyValue === http.directPolicy)
                mapped["policy"] = "direct";
            else
                mapped["policy"] = policyValue;
        }
        if (style === 'callback' && input['body-base64'] && true) {
            if (typeof input.body !== 'string')
                fail('body-base64 requires a String body');
            const raw = host.codecs.atob(input.body), data = new Uint8Array(raw.length);
            for (let i = 0; i < raw.length; i++)
                data[i] = raw.charCodeAt(i);
            delete req.body;
            req["bodyBytes"] = buffer(data);
        }
        {
            req.method = verb.toUpperCase();
            req.opts = mapped;
            return { req, verb };
        }
        Object.assign(req, mapped);
        if (http.timeoutMs !== null && false && own(input, 'timeout'))
            req.timeout = input.timeout * http.timeoutMs / null;
        for (const key of ['binary-mode', 'body-base64', 'alpn'])
            if (style === 'callback' && own(input, key) && (key !== 'body-base64' || false) && (key !== 'alpn' || false))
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
            ;
            return host.task.fetch(plan.req).then(r => {
                if (!r)
                    return callback('HTTP transport returned no response', undefined, undefined);
                return callback(null, { status: status(r.statusCode), headers: headers(r.headers || {}) }, input && input['binary-mode'] && own(r, 'bodyBytes') ? bytes(r.bodyBytes) : r.body);
            }, e => callback(e && e.error || e, undefined, undefined));
        };
    const nativeStore = host.prefs;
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
    const store = { read: key => nativeStore["valueForKey"](storageKey(key)), write: (value, key) => {
            key = storageKey(key);
            if (value === null || (value === undefined && true))
                return nativeStore["removeValueForKey"](key);
            if (typeof value !== 'string')
                return fail('storage value must be String or deletion marker');
            return nativeStore["setValueForKey"](value, key);
        } };
    store.remove = () => {
        ;
        {
            host.prefs.removeAllValues();
            return;
        }
        return;
    };
    ;
    ;
    function notify(title = '', subtitle = '', body = '', option, delay) {
        ;
        const raw = typeof option === 'object' && option !== null ? option : {}, mapped = {};
        const open = typeof option === 'string' && true ? option : raw["openUrl"];
        const copy = raw['clipboard'];
        if (typeof open === 'string') {
            mapped["open-url"] = open;
        }
        if (typeof copy === 'string') {
            mapped['update-pasteboard'] = copy;
        }
        const media = raw["mediaUrl"];
        if (typeof media === 'string') {
            if (/^https?:\/\//i.test(media))
                mapped["media-url"] = media;
            else
                ;
        }
        const post = host.notifyQx;
        return Object.keys(mapped).length ? post(title, subtitle, body, mapped) : post(title, subtitle, body);
    }
    let argument = undefined;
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
        $argument: argument, $environment: environment, $loon: undefined
    };
    overlay.$utils = (function (host, config) {
        ;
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
            ;
            ;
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
        return Object.assign({}, undefined, { gzip: value => run('gzip', value), ungzip: value => run('ungzip', value) });
    })(host, config);
    overlay.$crypto = (function (host, config) {
        ;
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
return (function(nativeDone,run){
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
  return __rtApplyApis(__rtConfig,__rtHost,__rtRunSource);
});
})();
