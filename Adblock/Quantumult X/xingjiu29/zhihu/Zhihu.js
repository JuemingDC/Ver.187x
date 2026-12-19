/* SPDX-License-Identifier: GPL-3.0-only; ScriptHub derivative. */
/* Adapter: GPL-3.0-only; derived from ScriptHub b943361f11be5795b3eb10f9cc4e5497642922fc. See vendor/script-hub/NOTICE.md. */
(function(){
const __rtTarget=typeof $loon==='string'?'loon':typeof $task!=='undefined'&&typeof $task.fetch==='function'?'qx':typeof $environment!=='undefined'&&$environment['surge-version']?'surge':null;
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
})((undefined),{TextDecoder:typeof TextDecoder==='undefined'?undefined:TextDecoder}),response:typeof $response==='undefined'?undefined:$response,done:$done,task:typeof $task==='undefined'?undefined:$task,http:typeof $httpClient==='undefined'?undefined:$httpClient,prefs:typeof $prefs==='undefined'?undefined:$prefs,store:typeof $persistentStore==='undefined'?undefined:$persistentStore,notifyQx:typeof $notify==='undefined'?undefined:$notify,notify:typeof $notification==='undefined'?undefined:$notification,argument:typeof $argument==='undefined'?undefined:$argument,environment:typeof $environment==='undefined'?undefined:$environment,script:typeof $script==='undefined'?undefined:$script,loon:typeof $loon==='undefined'?undefined:$loon,utils:typeof $utils==='undefined'?undefined:$utils,compression:undefined,crypto:typeof $crypto==='undefined'?undefined:$crypto,aes:undefined,global:globalThis,setTimeout:typeof setTimeout==='undefined'?undefined:setTimeout,url:undefined};
const __rtContexts={"request":{"qx":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"statusCode","responseTrailers":null,"scriptStartTime":"absent","binaryField":"bodyBytes","store":{"style":"prefs","read":"valueForKey","write":"setValueForKey","remove":"removeValueForKey","undefinedDeletes":false},"http":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"notification":{"root":"$notify","open":"open-url","media":"media-url","action":null,"openAction":null,"stringLink":false,"delay":false},"completion":{"statusEncoding":"line","synthetic":"flat"},"argument":"absent"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"to":"qx","phase":"request","responseBody":false,"binaryKnown":true},"surge":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"status","responseTrailers":"trailers","scriptStartTime":"epoch-seconds","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":false},"http":{"responseTrailers":"trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"policy","timeoutMs":1000,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":false}},"notification":{"root":"$notification.post","open":"url","media":"media-url","action":"action","openAction":"open-url","stringLink":false,"delay":false},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"string"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"to":"surge","phase":"request","responseBody":false,"binaryKnown":true}},"response":{"qx":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"statusCode","responseTrailers":null,"scriptStartTime":"absent","binaryField":"bodyBytes","store":{"style":"prefs","read":"valueForKey","write":"setValueForKey","remove":"removeValueForKey","undefinedDeletes":false},"http":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"notification":{"root":"$notify","open":"open-url","media":"media-url","action":null,"openAction":null,"stringLink":false,"delay":false},"completion":{"statusEncoding":"line","synthetic":"flat"},"argument":"absent"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"to":"qx","phase":"response","responseBody":true,"binaryKnown":false},"surge":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"status","responseTrailers":"trailers","scriptStartTime":"epoch-seconds","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":false},"http":{"responseTrailers":"trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"policy","timeoutMs":1000,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":false}},"notification":{"root":"$notification.post","open":"url","media":"media-url","action":"action","openAction":"open-url","stringLink":false,"delay":false},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"string"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"to":"surge","phase":"response","responseBody":true,"binaryKnown":false}}},__rtConfig=__rtContexts[__rtHost.response===undefined?'request':'response']?.[__rtTarget];
if(!__rtConfig)throw new Error('Unregistered HTTP source/target declaration');


const __rtRunSource=(0,function(__rtScope){with(__rtScope){return(function(){
/* WayX: author source */
(()=>{var he=Object.defineProperty;var ae=a=>{throw TypeError(a)};var me=(a,e,r)=>e in a?he(a,e,{enumerable:!0,configurable:!0,writable:!0,value:r}):a[e]=r;var p=(a,e,r)=>me(a,typeof e!="symbol"?e+"":e,r),W=(a,e,r)=>e.has(a)||ae("Cannot "+r);var u=(a,e,r)=>(W(a,e,"read from private field"),r?r.call(a):e.get(a)),k=(a,e,r)=>e.has(a)?ae("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(a):e.set(a,r),T=(a,e,r,t)=>(W(a,e,"write to private field"),t?t.call(a,r):e.set(a,r),r),_=(a,e,r)=>(W(a,e,"access private method"),r);var v=(function(){let e=r=>r in globalThis;switch(!0){case e("$task"):return"Quantumult X";case e("$loon"):return"Loon";case e("$rocket"):return"Shadowrocket";case e("Egern"):return"Egern";case!!globalThis.$environment?.["surge-version"]:return"Surge";case!!globalThis.$environment?.["stash-version"]:return"Stash";case e("Cloudflare"):return"Worker";case!!globalThis.process?.versions?.node:return"Node.js";default:return}})();var A,C,J,b,i=class i{static error(...e){if(!(u(i,b)<1)){switch(v){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":case"Quantumult X":default:e=e.map(r=>`\u274C ${r}`);break;case"Worker":case"Node.js":e=e.map(r=>`\u274C ${r?.stack??r}`);break}i.log(...e)}}static info(...e){u(i,b)<3||(e=e.map(r=>`\u2139\uFE0F ${r}`),i.log(...e))}static get logLevel(){switch(u(i,b)){case 0:return"OFF";case 1:return"ERROR";case 2:return"WARN";case 3:default:return"INFO";case 4:return"DEBUG";case 5:return"ALL"}}static set logLevel(e){switch(typeof e){case"string":e=e.toLowerCase();break;case"number":break;default:e="warn";break}switch(e){case 0:case"off":T(i,b,0);break;case 1:case"error":T(i,b,1);break;case 2:case"warn":case"warning":default:T(i,b,2);break;case 3:case"info":T(i,b,3);break;case 4:case"debug":T(i,b,4);break;case 5:case"all":T(i,b,5);break}}static warn(...e){u(i,b)<2||(e=e.map(r=>`\u26A0\uFE0F ${r}`),i.log(...e))}};A=new WeakMap,C=new WeakMap,J=new WeakMap,b=new WeakMap,k(i,A,new Map([])),k(i,C,[]),k(i,J,new Map([])),p(i,"clear",()=>{}),p(i,"count",(e="default")=>{switch(u(i,A).has(e)){case!0:u(i,A).set(e,u(i,A).get(e)+1);break;case!1:u(i,A).set(e,0);break}i.log(`${e}: ${u(i,A).get(e)}`)}),p(i,"countReset",(e="default")=>{switch(u(i,A).has(e)){case!0:u(i,A).set(e,0),i.log(`${e}: ${u(i,A).get(e)}`);break;case!1:i.warn(`Counter "${e}" doesn\u2019t exist`);break}}),p(i,"debug",(...e)=>{u(i,b)<4||(e=e.map(r=>`\u{1F171}\uFE0F ${r}`),i.log(...e))}),p(i,"exception",(...e)=>i.error(...e)),p(i,"group",e=>u(i,C).unshift(e)),p(i,"groupEnd",()=>u(i,C).shift()),k(i,b,3),p(i,"log",(...e)=>{u(i,b)!==0&&(e=e.flatMap(r=>{switch(typeof r){case"object":return[JSON.stringify(r)];case"bigint":case"number":case"boolean":return[r.toString()];case"string":return r.split(/\r?\n/u);default:return[r]}}),u(i,C).forEach(r=>{e=e.map(t=>`  ${t}`),e.unshift(`\u25BC ${r}:`)}),e=["",...e],console.log(e.join(`
`)))}),p(i,"time",(e="default")=>u(i,J).set(e,Date.now())),p(i,"timeEnd",(e="default")=>u(i,J).delete(e)),p(i,"timeLog",(e="default")=>{let r=u(i,J).get(e);r?i.log(`${e}: ${Date.now()-r}ms`):i.warn(`Timer "${e}" doesn\u2019t exist`)});var y=i;var E,D,x=class x{static escape(e){let r={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};return e.replace(/[&<>"']/g,t=>r[t])}static get(e={},r="",t=void 0){Array.isArray(r)||(r=x.toPath(r));let s=r.reduce((n,c)=>Object(n)[c],e);return s===void 0?t:s}static merge(e,...r){var t,s;if(e==null)return e;for(let n of r)if(n!=null)for(let c of Object.keys(n)){let d=n[c],f=e[c];switch(!0){case(_(t=x,E,D).call(t,d)&&_(s=x,E,D).call(s,f)):e[c]=x.merge(f,d);break;case(d instanceof Map&&f instanceof Map):if(d.size>0)for(let[g,O]of d)f.set(g,O);break;case(d instanceof Set&&f instanceof Set):if(d.size>0)for(let g of d)f.add(g);break;case(d instanceof Map&&d.size===0&&f!==void 0):case(d instanceof Set&&d.size===0&&f!==void 0):break;case d!==void 0:e[c]=d;break}}return e}static omit(e={},r=[]){return Array.isArray(r)||(r=[r.toString()]),r.forEach(t=>x.unset(e,t)),e}static pick(e={},r=[]){Array.isArray(r)||(r=[r.toString()]);let t=Object.entries(e).filter(([s,n])=>r.includes(s));return Object.fromEntries(t)}static set(e,r,t){return Array.isArray(r)||(r=x.toPath(r)),r.slice(0,-1).reduce((s,n,c)=>Object(s[n])===s[n]?s[n]:s[n]=/^\d+$/.test(r[c+1])?[]:{},e)[r[r.length-1]]=t,e}static toPath(e){return e.replace(/\[(\d+)\]/g,".$1").split(".").filter(Boolean)}static unescape(e){let r={"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'"};return e.replace(/&amp;|&lt;|&gt;|&quot;|&#39;/g,t=>r[t])}static unset(e={},r=""){return Array.isArray(r)||(r=x.toPath(r)),r.reduce((s,n,c)=>c===r.length-1?(delete s[n],!0):Object(s)[n],e)}};E=new WeakSet,D=function(e){if(e===null||typeof e!="object")return!1;let r=Object.getPrototypeOf(e);return r===null||r===Object.prototype},k(x,E);var h=x;var ne={100:"Continue",101:"Switching Protocols",102:"Processing",103:"Early Hints",200:"OK",201:"Created",202:"Accepted",203:"Non-Authoritative Information",204:"No Content",205:"Reset Content",206:"Partial Content",207:"Multi-Status",208:"Already Reported",226:"IM Used",300:"Multiple Choices",301:"Moved Permanently",302:"Found",304:"Not Modified",307:"Temporary Redirect",308:"Permanent Redirect",400:"Bad Request",401:"Unauthorized",402:"Payment Required",403:"Forbidden",404:"Not Found",405:"Method Not Allowed",406:"Not Acceptable",407:"Proxy Authentication Required",408:"Request Timeout",409:"Conflict",410:"Gone",411:"Length Required",412:"Precondition Failed",413:"Content Too Large",414:"URI Too Long",415:"Unsupported Media Type",416:"Range Not Satisfiable",417:"Expectation Failed",418:"I'm a teapot",421:"Misdirected Request",422:"Unprocessable Entity",423:"Locked",424:"Failed Dependency",425:"Too Early",426:"Upgrade Required",428:"Precondition Required",429:"Too Many Requests",431:"Request Header Fields Too Large",451:"Unavailable For Legal Reasons",500:"Internal Server Error",501:"Not Implemented",502:"Bad Gateway",503:"Service Unavailable",504:"Gateway Timeout",505:"HTTP Version Not Supported",506:"Variant Also Negotiates",507:"Insufficient Storage",508:"Loop Detected",510:"Not Extended",511:"Network Authentication Required"};function z(a={}){switch(v){case"Surge":a.policy&&h.set(a,"headers.X-Surge-Policy",a.policy),y.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${new Date().getTime()/1e3-$script.startTime} \u79D2`),$done(a);break;case"Loon":a.policy&&(a.node=a.policy),y.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`),$done(a);break;case"Stash":a.policy&&h.set(a,"headers.X-Stash-Selected-Proxy",encodeURI(a.policy)),y.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`),$done(a);break;case"Egern":y.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(a);break;case"Shadowrocket":y.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(a);break;case"Quantumult X":switch(a.policy&&h.set(a,"opts.policy",a.policy),a=h.pick(a,["status","url","headers","body","bodyBytes"]),typeof a.status){case"number":a.status=`HTTP/1.1 ${a.status} ${ne[a.status]}`;break;case"string":case"undefined":break;default:throw new TypeError(`${Function.name}: \u53C2\u6570\u7C7B\u578B\u9519\u8BEF, status \u5FC5\u987B\u4E3A\u6570\u5B57\u6216\u5B57\u7B26\u4E32`)}a.body instanceof ArrayBuffer?(a.bodyBytes=a.body,a.body=void 0):ArrayBuffer.isView(a.body)?(a.bodyBytes=a.body.buffer.slice(a.body.byteOffset,a.body.byteLength+a.body.byteOffset),a.body=void 0):a.body&&(a.bodyBytes=void 0),y.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(a);break;case"Worker":y.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");break;case"Node.js":y.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),process.exit(1);break;default:y.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");break}}var j,o=class o{static getItem(e,r=null){let t=r;switch(e.startsWith("@")){case!0:{let{key:s,path:n}=e.match(u(o,j))?.groups;e=s;let c=o.getItem(e,{});typeof c!="object"&&(c={}),t=h.get(c,n);try{t=JSON.parse(t)}catch{}break}default:switch(v){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":t=$persistentStore.read(e);break;case"Quantumult X":t=$prefs.valueForKey(e);break;case"Worker":o.data=o.data??{},t=o.data[e];break;case"Node.js":o.data=o.nodeBackend.load(o.dataFile),t=o.data?.[e];break;default:t=o.data?.[e]||null;break}try{t=JSON.parse(t)}catch{}break}return t??r}static setItem(e=new String,r=new String){let t=!1;switch(typeof r==="object"?r=JSON.stringify(r):r=String(r),e.startsWith("@")){case!0:{let{key:s,path:n}=e.match(u(o,j))?.groups;e=s;let c=o.getItem(e,{});typeof c!="object"&&(c={}),h.set(c,n,r),t=o.setItem(e,c);break}default:switch(v){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":t=$persistentStore.write(r,e);break;case"Quantumult X":t=$prefs.setValueForKey(r,e);break;case"Worker":o.data=o.data??{},o.data[e]=r,t=!0;break;case"Node.js":o.data=o.nodeBackend.load(o.dataFile),o.data[e]=r,o.nodeBackend.write(o.dataFile,o.data),t=!0;break;default:t=o.data?.[e]||null;break}break}return t}static removeItem(e){let r=!1;switch(e.startsWith("@")){case!0:{let{key:t,path:s}=e.match(u(o,j))?.groups;e=t;let n=o.getItem(e);typeof n!="object"&&(n={}),h.unset(n,s),r=o.setItem(e,n);break}default:switch(v){case"Surge":r=$persistentStore.write(null,e);break;case"Loon":case"Stash":case"Egern":case"Shadowrocket":r=!1;break;case"Quantumult X":r=$prefs.removeValueForKey(e);break;case"Worker":o.data=o.data??{},delete o.data[e],r=!0;break;case"Node.js":o.data=o.nodeBackend.load(o.dataFile),delete o.data[e],o.nodeBackend.write(o.dataFile,o.data),r=!0;break;default:r=!1;break}break}return r}static clear(){let e=!1;switch(v){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":e=!1;break;case"Quantumult X":e=$prefs.removeAllValues();break;case"Worker":o.data={},e=!0;break;case"Node.js":o.data=o.nodeBackend.load(o.dataFile),o.data={},o.nodeBackend.write(o.dataFile,o.data),e=!0;break;default:e=!1;break}return e}};j=new WeakMap,p(o,"data",null),p(o,"dataFile","box.dat"),p(o,"nodeBackend",null),k(o,j,/^@(?<key>[^.]+)(?:\.(?<path>.*))?$/);var $=o;var m,G,ie,oe,H,K,w=class w{static parse(e){let r={};switch(typeof e){case"string":{let t=e.replace(/^\?/,"");if(!t)break;let s=Object.fromEntries(t.split("&").filter(Boolean).map(n=>{var g,O;let[c="",d=""]=n.split("=",2);return[_(g=w,m,K).call(g,c).replace(/\[([^\[\]]+)\]/g,".$1"),_(O=w,m,K).call(O,d).replace(/\"/g,"")]}));Object.keys(s).forEach(n=>h.set(r,n,s[n]));break}case"object":{if(e!==null){let t={};Object.keys(e).forEach(s=>h.set(t,s,e[s])),r=t}break}case"undefined":r={};break}return r}static stringify(e={}){if(!e||typeof e!="object")return"";let r=[];return Object.keys(e).forEach(t=>{var s;return _(s=w,m,G).call(s,e,t,r)}),r.length===0?"":r.map(([t,s])=>{var n,c,d;return`${_(c=w,m,H).call(c,_(n=w,m,ie).call(n,t))}=${_(d=w,m,H).call(d,s)}`}).join("&")}};m=new WeakSet,G=function(e,r,t){var n;let s=h.get(e,r);if(s!==void 0){if(s===null){t.push([r,""]);return}if(Array.isArray(s)){s.forEach((c,d)=>{var f;c!==void 0&&_(f=w,m,G).call(f,e,`${r}[${d}]`,t)});return}if(_(n=w,m,oe).call(n,s)){Object.keys(s).forEach(c=>{var d;return _(d=w,m,G).call(d,e,`${r}.${c}`,t)});return}t.push([r,String(s)])}},ie=function(e){let[r,...t]=h.toPath(e);return t.reduce((s,n)=>/^\d+$/.test(n)?`${s}[${n}]`:`${s}.${n}`,r)},oe=function(e){if(e===null||typeof e!="object"||Array.isArray(e))return!1;let r=Object.getPrototypeOf(e);return r===null||r===Object.prototype},H=function(e){return encodeURIComponent(e)},K=function(e){return decodeURIComponent(e.replace(/\+/g," "))},k(w,m);var F=w;var q="Zhihu.Clean.Settings.v3",X="Zhihu.Clean.LastArg.v3",be="https://www.zhihu.com/zhihu-clean-settings",de="zhihu://hybrid?zh_url=https://www.zhihu.com/zhihu-clean-settings",fe=[{name:"\u9996\u9875",items:[{k:"homeClub",t:"\u9996\u9875\u9876\u90E8\u6D3B\u52A8 Tab",d:"\u9690\u85CF CLUB \u7B49\u6D3B\u52A8\u6807\u7B7E",def:!0},{k:"homeFollow",t:"\u9996\u9875\u9876\u90E8\u300C\u5173\u6CE8\u300DTab",d:"\u9690\u85CF\u9996\u9875\u9876\u90E8\u5173\u6CE8\u6807\u7B7E\uFF08\u9ED8\u8BA4\u4FDD\u7559\uFF09",def:!1},{k:"homeHot",t:"\u9996\u9875\u9876\u90E8\u300C\u70ED\u699C\u300DTab",d:"\u9690\u85CF\u9996\u9875\u9876\u90E8\u70ED\u699C\u6807\u7B7E",def:!0},{k:"homeAudio",t:"\u9996\u9875\u53F3\u4E0A\u89D2\u300C\u542C\u300D\u5165\u53E3",d:"\u5173\u95ED\u9876\u680F\u53F3\u4E0A\u89D2\u542C\u4E66\u5165\u53E3",def:!0}]},{name:"\u641C\u7D22\u9875",items:[{k:"sPreset",t:"\u641C\u7D22\u6846\u9884\u8BBE\u70ED\u8BCD",d:"\u9690\u85CF\u9996\u9875\u4E0E\u641C\u7D22\u6846\u9ED8\u8BA4\u63A8\u8350\u8BCD",def:!0},{k:"sGuess",t:"\u731C\u4F60\u60F3\u641C",d:"\u9690\u85CF\u641C\u7D22\u9875\u731C\u4F60\u60F3\u641C\u5E76\u5173\u95ED\u7F13\u5B58\u9AA8\u67B6\u5C4F",def:!0},{k:"sHot",t:"\u5927\u5BB6\u90FD\u5728\u641C",d:"\u9690\u85CF\u641C\u7D22\u9875\u70ED\u641C\u699C\u5E76\u5173\u95ED\u7F13\u5B58\u9AA8\u67B6\u5C4F",def:!0},{k:"sAI",t:"AI \u641C\u7D22 Tab \u4E0E\u5361\u7247",d:"\u9690\u85CF\u641C\u7D22\u7ED3\u679C\u9875 AI \u6807\u7B7E\u4E0E AI \u5361\u7247",def:!0},{k:"sVoiceHold",t:"\u641C\u7D22\u9875\u300C\u6309\u4F4F\u63D0\u95EE\u300D",d:"\u5173\u95ED\u641C\u7D22\u4E3B\u9875\u8BED\u97F3\u6309\u4F4F\u63D0\u95EE\u6309\u94AE",def:!0},{k:"sVoiceBar",t:"\u300C\u7EE7\u7EED\u63D0\u95EE\u6216\u6309\u4F4F\u8BF4\u8BDD\u300D",d:"\u5173\u95ED\u641C\u7D22\u7ED3\u679C\u5E95\u90E8\u7EE7\u7EED\u63D0\u95EE\u680F",def:!0},{k:"sRelSearch",t:"\u641C\u7D22\u7ED3\u679C\u9875\u300C\u76F8\u5173\u641C\u7D22\u300D",d:"\u9690\u85CF\u641C\u7D22\u7ED3\u679C\u5217\u8868\u4E2D\u7684\u76F8\u5173\u641C\u7D22",def:!0},{k:"sAlsoSearch",t:"\u641C\u7D22\u7ED3\u679C\u9875\u300C\u5927\u5BB6\u8FD8\u641C\u4E86\u300D",d:"\u9690\u85CF\u70B9\u51FB\u7ED3\u679C\u8FD4\u56DE\u540E\u63D2\u5165\u7684\u5927\u5BB6\u8FD8\u641C\u4E86",def:!0},{k:"sRelAnswer",t:"\u56DE\u7B54\u6D41\u300C\u76F8\u5173\u641C\u7D22\u300D",d:"\u9690\u85CF\u56DE\u7B54\u6D41\u63D2\u9875\u4E2D\u7684\u76F8\u5173\u641C\u7D22",def:!0}]},{name:"\u5173\u6CE8\u9875",items:[{k:"flContact",t:"\u901A\u8BAF\u5F55\u670B\u53CB\u6A2A\u5E45",d:"\u9690\u85CF\u300C\u53D1\u73B0\u901A\u8BAF\u5F55\u91CC\u4E5F\u5728\u77E5\u4E4E\u7684\u670B\u53CB\u300D",def:!0},{k:"flRecFollow",t:"\u63A8\u8350\u5173\u6CE8\u5217\u8868",d:"\u9690\u85CF\u5173\u6CE8\u9875\u300C\u63A8\u8350\u5173\u6CE8\u300D\u7B54\u4E3B\u5217\u8868",def:!0},{k:"flRecFeed",t:"\u5173\u6CE8\u9875\u300C\u4E3A\u4F60\u63A8\u8350\u300D",d:"\u9690\u85CF\u5173\u6CE8\u9875\u975E\u5173\u6CE8\u7B54\u4E3B\u63A8\u8350\u5361\u7247",def:!0}]},{name:"\u56DE\u7B54\u4E0E\u8BC4\u8BBA",items:[{k:"ansClub",t:"\u56DE\u7B54\u5E95\u90E8\u300C\u76F8\u5173\u5708\u5B50\u300D",d:"\u9690\u85CF\u56DE\u7B54\u4E0B\u65B9\u7684\u5708\u5B50\u63A8\u8350\u5361\u7247",def:!0},{k:"ansSearch",t:"\u56DE\u7B54\u5E95\u90E8\u641C\u7D22\u8BCD",d:"\u9690\u85CF\u56DE\u7B54\u4E0B\u65B9\u7684\u70ED\u95E8\u641C\u7D22\u8BCD\u80F6\u56CA",def:!0},{k:"ansFloatSearch",t:"\u53F3\u4E0B\u89D2\u60AC\u6D6E\u641C\u7D22\u80F6\u56CA",d:"\u9690\u85CF\u56DE\u7B54/\u6587\u7AE0\u53F3\u4E0B\u89D2\u60AC\u6D6E\u641C\u7D22\u8BCD",def:!0},{k:"ansGift",t:"\u56DE\u7B54\u300C\u9001\u793C\u7269\u300D\u6309\u94AE",d:"\u9690\u85CF\u56DE\u7B54\u5E95\u90E8\u793C\u7269\u6253\u8D4F\u6A21\u5757",def:!0},{k:"ansCol",t:"\u5185\u5BB9\u6240\u5C5E\u4E13\u680F",d:"\u9690\u85CF\u56DE\u7B54\u5E95\u90E8\u6240\u5C5E\u4E13\u680F\u63A8\u8350\u5361\u7247",def:!0},{k:"ansHotCmt",t:"\u5E95\u90E8\u60AC\u6D6E\u70ED\u8BC4",d:"\u9690\u85CF\u56DE\u7B54\u5E95\u90E8\u60AC\u6D6E\u7684\u70ED\u8BC4\u6761",def:!0},{k:"ansAudio",t:"\u56DE\u7B54/\u6587\u7AE0\u300C\u542C\u8FC7\u300D\u8BED\u97F3\u6761",d:"\u9690\u85CF\u56DE\u7B54\u4E0E\u6587\u7AE0\u5185\u7684\u64AD\u5BA2\u542C\u8FC7\u6717\u8BFB\u5165\u53E3",def:!0},{k:"ansAISummary",t:"AI \u603B\u7ED3\u4E0E\u5212\u91CD\u70B9\u5F15\u5BFC",d:"\u5173\u95ED\u6B63\u6587\u5212\u8BCD/\u6BB5\u8BC4/AI \u52A9\u624B\u603B\u7ED3\u63D0\u793A",def:!0},{k:"ansNext",t:"\u6587\u7AE0/\u56DE\u7B54\u4E0B\u65B9\u76F8\u5173\u5E16\u5B50",d:"\u9690\u85CF\u70B9\u5F00\u6587\u7AE0\u6216\u56DE\u7B54\u540E\u4E0B\u65B9\u5168\u90E8\u63A8\u8350\u5E16\u5B50",def:!0},{k:"cmtDiscuss",t:"\u8BC4\u8BBA\u533A\u300C\u5927\u5BB6\u5728\u8BA8\u8BBA\u300D",d:"\u9690\u85CF\u8BC4\u8BBA\u533A\u9876\u90E8\u5927\u5BB6\u5728\u8BA8\u8BBA\u5F15\u5BFC\u6761",def:!0},{k:"cmtAuthor",t:"\u8BC4\u8BBA\u533A\u4F5C\u8005\u5173\u6CE8\u5361",d:"\u9690\u85CF\u8BC4\u8BBA\u533A\u9876\u90E8\u4F5C\u8005\u4FE1\u606F\u5361\u7247",def:!0},{k:"cmtSurvey",t:"\u8BC4\u8BBA\u6C1B\u56F4\u6EE1\u610F\u5EA6\u8C03\u67E5",d:"\u9690\u85CF\u8BC4\u8BBA\u533A\u5E95\u90E8\u8868\u60C5\u6EE1\u610F\u5EA6\u6295\u7968",def:!0}]},{name:"\u6211\u7684\u9875\u9762\uFF08\u6A2A\u6ED1\u5361\uFF09",items:[{k:"mcSvip",t:"\u5F00\u901A\u76D0\u9009\u4F1A\u5458\u5361",d:"\u9690\u85CF\u6A2A\u6ED1\u533A\u300C\u5F00\u901A\u76D0\u9009\u4F1A\u5458\u300D\u5361\u7247",def:!0},{k:"mcKvip",t:"\u5F00\u901A\u77E5\u8BC6\u4F1A\u5458\u5361",d:"\u9690\u85CF\u6A2A\u6ED1\u533A\u300C\u5F00\u901A\u77E5\u8BC6\u4F1A\u5458\u300D\u5361\u7247",def:!0},{k:"mcRecent",t:"\u6A2A\u6ED1\u5361-\u6700\u8FD1\u6D4F\u89C8",d:"\u9690\u85CF\u6A2A\u6ED1\u533A\u300C\u6700\u8FD1\u6D4F\u89C8\u300D\u5361\u7247",def:!0},{k:"mcBookshelf",t:"\u6A2A\u6ED1\u5361-\u6211\u7684\u4E66\u67B6",d:"\u9690\u85CF\u6A2A\u6ED1\u533A\u300C\u6211\u7684\u4E66\u67B6\u300D\u5361\u7247",def:!0},{k:"mcGalaxy",t:"\u6A2A\u6ED1\u5361-\u77E5\u4E4E\u793E\u4EA4\u661F\u7CFB",d:"\u9690\u85CF\u6A2A\u6ED1\u533A\u300C\u77E5\u4E4E\u793E\u4EA4\u661F\u7CFB\u300D\u5361\u7247",def:!0},{k:"mcRing",t:"\u6A2A\u6ED1\u5361-\u5708\u5B50\u5E7F\u573A",d:"\u9690\u85CF\u6A2A\u6ED1\u533A\u300C\u5708\u5B50\u5E7F\u573A\u300D\u5361\u7247",def:!0}]},{name:"\u6211\u7684\u9875\u9762\u6807\u7B7E",items:[{k:"mineInsp",t:"\u6211\u7684\u9875\u300C\u7075\u611F\u300DTab",d:"\u9690\u85CF\u4E2A\u4EBA\u4E3B\u9875\u300C\u7075\u611F\u300D\u6807\u7B7E",def:!0},{k:"mineCreate",t:"\u6211\u7684\u9875\u300C\u521B\u4F5C\u300DTab",d:"\u9690\u85CF\u300C\u521B\u4F5C\u300D\u6807\u7B7E\uFF08\u9ED8\u8BA4\u4FDD\u7559\uFF09",def:!1},{k:"mineComment",t:"\u6211\u7684\u9875\u300C\u8BC4\u8BBA\u300DTab",d:"\u9690\u85CF\u300C\u8BC4\u8BBA\u300D\u6807\u7B7E\uFF08\u9ED8\u8BA4\u4FDD\u7559\uFF09",def:!1},{k:"mineVote",t:"\u6211\u7684\u9875\u300C\u8D5E\u540C\u300DTab",d:"\u9690\u85CF\u300C\u8D5E\u540C\u300D\u6807\u7B7E\uFF08\u9ED8\u8BA4\u4FDD\u7559\uFF09",def:!1},{k:"mineFav",t:"\u6211\u7684\u9875\u300C\u6536\u85CF\u300DTab",d:"\u9690\u85CF\u300C\u6536\u85CF\u300D\u6807\u7B7E\uFF08\u9ED8\u8BA4\u4FDD\u7559\uFF09",def:!1},{k:"mineFollow",t:"\u6211\u7684\u9875\u300C\u5173\u6CE8\u300DTab",d:"\u9690\u85CF\u300C\u5173\u6CE8\u300D\u6807\u7B7E\uFF08\u9ED8\u8BA4\u4FDD\u7559\uFF09",def:!1}]},{name:"\u6211\u7684\u4FA7\u8FB9\u680F\u83DC\u5355",items:[{k:"sbChallenge",t:"\u9876\u90E8-\u6253\u5361\u6311\u6218",d:"\u9690\u85CF\u4FA7\u8FB9\u680F\u9876\u90E8\u300C\u6253\u5361\u6311\u6218\u300D\u5361\u7247",def:!0},{k:"sbCreator",t:"\u9876\u90E8-\u521B\u4F5C\u4E2D\u5FC3",d:"\u9690\u85CF\u4FA7\u8FB9\u680F\u9876\u90E8\u300C\u521B\u4F5C\u4E2D\u5FC3\u300D\u5361\u7247",def:!0},{k:"sbShelf",t:"\u6211\u7684\u4E66\u67B6",d:"\u9690\u85CF\u4FA7\u8FB9\u680F\u300C\u6211\u7684\u4E66\u67B6\u300D",def:!0},{k:"sbWallet",t:"\u6211\u7684\u94B1\u5305",d:"\u9690\u85CF\u4FA7\u8FB9\u680F\u300C\u6211\u7684\u94B1\u5305\u300D",def:!0},{k:"sbCourse",t:"\u6211\u7684\u8BFE\u7A0B",d:"\u9690\u85CF\u4FA7\u8FB9\u680F\u300C\u6211\u7684\u8BFE\u7A0B\u300D",def:!0},{k:"sbYanxuan",t:"\u76D0\u8A00\u4F5C\u8005\u52A9\u624B",d:"\u9690\u85CF\u4FA7\u8FB9\u680F\u300C\u76D0\u8A00\u4F5C\u8005\u52A9\u624B\u300D",def:!0},{k:"sbCoupon",t:"\u8D85\u8D5E\u5305",d:"\u9690\u85CF\u4FA7\u8FB9\u680F\u300C\u8D85\u8D5E\u5305\u300D",def:!0},{k:"sbMall",t:"\u5546\u57CE",d:"\u9690\u85CF\u4FA7\u8FB9\u680F\u300C\u5546\u57CE\u300D",def:!0},{k:"sbVipGift",t:"\u4F1A\u5458\u597D\u793C",d:"\u9690\u85CF\u4FA7\u8FB9\u680F\u300C\u4F1A\u5458\u597D\u793C\u300D",def:!0},{k:"sbConsult",t:"\u4ED8\u8D39\u54A8\u8BE2",d:"\u9690\u85CF\u4FA7\u8FB9\u680F\u300C\u4ED8\u8D39\u54A8\u8BE2\u300D",def:!0},{k:"sbAIWorks",t:"AI Works",d:"\u9690\u85CF\u4FA7\u8FB9\u680F\u300CAI Works\u300D",def:!0},{k:"sbYearly",t:"\u5E74\u5EA6\u76D8\u70B9",d:"\u9690\u85CF\u4FA7\u8FB9\u680F\u300C\u5E74\u5EA6\u76D8\u70B9\u300D",def:!0},{k:"sbCoin",t:"\u91D1\u5E01\u4E2D\u5FC3",d:"\u9690\u85CF\u4FA7\u8FB9\u680F\u300C\u91D1\u5E01\u4E2D\u5FC3\u300D",def:!0},{k:"sbCloud",t:"\u4E91\u7A7A\u95F4",d:"\u9690\u85CF\u4FA7\u8FB9\u680F\u300C\u4E91\u7A7A\u95F4\u300D",def:!0}]}],N={};for(let a of fe)for(let e of a.items)N[e.k]=e.def;var ye={navi_actions:[{token:"scan",action_type:"route",title:"\u626B\u7801",icon:"https://picx.zhimg.com/v2-34c17f573f965b898df5707c2adbcf3b_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-0cac5c4136ff4ffde9375b72be84fd0b_720w.png?source=32738c0c",link:"zhihu://scanner/codereader"},{token:"dark_mode",action_type:"custom",title:"\u591C\u95F4\u6A21\u5F0F",icon:"https://picx.zhimg.com/v2-5a38400157e1f42a50c58ea52a4d7cf0_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-7497405db2995a2acf5834c36a06c3eb_720w.png?source=32738c0c"},{token:"settings",action_type:"route",title:"\u8BBE\u7F6E",icon:"https://pic1.zhimg.com/v2-229dfc56cdd318b1f5c80fd5d9b1d00a_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-17204af212ce3a0aeae153438dfc84d1_720w.png?source=32738c0c",link:"zhihu://settings"}],header_actions:[{token:"parker_challenge",action_type:"route",title:"\u6253\u5361\u6311\u6218",icon:"https://pic1.zhimg.com/v2-63b6da863fbb93c06c86b9c265b3dfff_720w.png?source=32738c0c",night_icon:"https://pic1.zhimg.com/v2-63b6da863fbb93c06c86b9c265b3dfff_720w.png?source=32738c0c",link:"https://www.zhihu.com/parker/campaign/2113636523216323024?zh_hide_nav_bar=true"},{token:"creator_center",action_type:"route",title:"\u521B\u4F5C\u4E2D\u5FC3",icon:"https://pic1.zhimg.com/v2-112cbcfe8cadab72c1611643446f2fe3_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-3af088e21c8a15fb34823e680e14c45d_720w.png?source=32738c0c",link:"zhihu://creator"}],body_actions:[[{token:"shelf",action_type:"route",title:"\u6211\u7684\u4E66\u67B6",icon:"https://pic1.zhimg.com/v2-bafb4135fa5abd856e349704f91c3b7c_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-078447256fc1230d1b8bac5d8d30bbea_720w.png?source=32738c0c",link:"https://zhihu.com/shelf"},{token:"my_wallet",action_type:"route",title:"\u6211\u7684\u94B1\u5305",icon:"https://pic1.zhimg.com/v2-a06825c0a4e18446dbe6366223967e8c_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-bd07dd2e52da744c208a3dbe1d348a0c_720w.png?source=32738c0c",link:"zhihu://my_wallet"},{token:"mykecheng",action_type:"route",title:"\u6211\u7684\u8BFE\u7A0B",icon:"https://pic1.zhimg.com/v2-91958cbe1bfad7c9cff24ba83339e49a_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-04fff0d7493ae40df33087679e1eb3d5_720w.png?source=32738c0c",link:"zhihu://react/open?moduleName=amadeus-rn&pageName=ZxtMyCourse&transition=push"}],[{token:"yanxuan",action_type:"route",title:"\u76D0\u8A00\u4F5C\u8005\u52A9\u624B",icon:"https://picx.zhimg.com/v2-21ecc625da3df593937ac8c9041ee2c4_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-4d31be9cbbdcdce839c96cd038798a2e_720w.png?source=32738c0c",link:"https://www.zhihu.com/fiore/creator/creator-salt?tab=messageReminder"},{token:"coupons",action_type:"route",title:"\u8D85\u8D5E\u5305",icon:"https://pic1.zhimg.com/v2-c1d05f938e219371a310dc35e1f8897f_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-cb44f1ec3da33b83de2a1f06f1563be2_720w.png?source=32738c0c",link:"https://www.zhihu.com/creator/coupons/home"},{token:"mall",action_type:"route",title:"\u5546\u57CE",icon:"https://pica.zhimg.com/v2-1986b127cf312f921e5729778baf9afc_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-72f1e382c231e045183c08e052059291_720w.png?source=32738c0c",link:"https://www.zhihu.com/ecomview/zmall/home?zh_nav_left=back&zh_hide_nav_bar=true"},{token:"vip_gift",action_type:"route",title:"\u4F1A\u5458\u597D\u793C",icon:"https://picx.zhimg.com/v2-6efd291f98be24f4e15502b1cda20412_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-156bafeb399462e30912a07bf4a01fcd_720w.png?source=32738c0c",link:"zhihu://market/home/tab/vip_bussiness"},{token:"paid_consultation",action_type:"route",title:"\u4ED8\u8D39\u54A8\u8BE2",icon:"https://pica.zhimg.com/v2-2dd9dd6f98573088d4b71a11c4a01e53_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-481a9b416535247c559bb95ee102e6e0_720w.png?source=32738c0c",link:"https://www.zhihu.com/zhi/"},{token:"ai_works",action_type:"route",title:"AI Works",icon:"https://picx.zhimg.com/v2-53b45b55b1e2b2edf6c345b04a271085_720w.png?source=32738c0c",night_icon:"https://pic1.zhimg.com/v2-aaca8276dd5b066e9342ccf2ee1b9ecb_720w.png?source=32738c0c",link:"https://www.zhihu.com/project/square?zh_hide_nav_bar=true"}],[{token:"yearly_summary",action_type:"route",title:"\u5E74\u5EA6\u76D8\u70B9",icon:"https://pic1.zhimg.com/v2-d93884d93d6d0ce53c139ebe93733763_720w.png?source=32738c0c",night_icon:"https://pica.zhimg.com/v2-d93884d93d6d0ce53c139ebe93733763_720w.png?source=32738c0c",link:"https://www.zhihu.com/parker/campaign/2109731640176011155?zh_hide_nav_bar=true"},{token:"vip_bussiness",action_type:"route",title:"\u91D1\u5E01\u4E2D\u5FC3",icon:"https://picx.zhimg.com/v2-e167737ccc7377223ba8dc7339479beb_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-dc7d25261fbaee2880c8c27040a05911_720w.png?source=32738c0c",link:"https://www.zhihu.com/crowdtest/rewards?zh_hide_nav_bar=true"},{token:"yunpan",action_type:"route",title:"\u4E91\u7A7A\u95F4",icon:"https://picx.zhimg.com/v2-1c40630bc2eeef89d2ad16229a5e35ab_720w.png?source=32738c0c",night_icon:"https://pica.zhimg.com/v2-d217d44840d5d4cf48edff8047494fc1_720w.png?source=32738c0c",link:"https://www.zhihu.com/10086_cloud_album/index?zh_hide_nav_bar=true&zh_disable_long_click=1"},{token:"feedback_center",action_type:"route",title:"\u8054\u7CFB\u5BA2\u670D",icon:"https://picx.zhimg.com/v2-0d90d6241186eda69d42213a9f19b8c2_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-e9f3f9aab53b9a44d7c8517e51038f9e_720w.png?source=32738c0c",link:"zhihu://hybrid?zh_url=https://www.zhihu.com/appview/help_center?zh_hide_nav_bar=true"}]]},ge={parker_challenge:"sbChallenge",creator_center:"sbCreator"},_e={shelf:"sbShelf",my_wallet:"sbWallet",mykecheng:"sbCourse",yanxuan:"sbYanxuan",coupons:"sbCoupon",mall:"sbMall",vip_gift:"sbVipGift",paid_consultation:"sbConsult",ai_works:"sbAIWorks",yearly_summary:"sbYearly",vip_bussiness:"sbCoin",yunpan:"sbCloud"},we={recent_view:"mcRecent",bookshelf:"mcBookshelf",galaxy:"mcGalaxy",ring:"mcRing"},ke={inspirations:"mineInsp",personalOrigin:"mineCreate",comment:"mineComment",vote:"mineVote",favorite:"mineFav",following:"mineFollow"};function Y(a,e){if(typeof a=="boolean")return a;if(typeof a=="number")return a!==0;if(typeof a=="string"){let r=a.trim().toLowerCase();if(!r||r.startsWith("{{{"))return e;if(r==="true"||r==="1"||r==="on"||r==="yes")return!0;if(r==="false"||r==="0"||r==="off"||r==="no")return!1}return e}function ue(){let a={};if(typeof $argument<"u"&&$argument!==null){let e=null;if(typeof $argument=="string")try{e=$argument.trim().startsWith("{")?JSON.parse($argument):F.parse($argument)}catch{e=F.parse($argument)}else typeof $argument=="object"&&(e=$argument);if(e&&typeof e=="object"){for(let r of Object.keys(N))if(r in e){let t=e[r];if(typeof t=="string"&&t.trim().startsWith("{{{"))continue;a[r]=Y(t,N[r])}}}return a}function V(){let a=ue(),e=$.getItem(X,null),r=$.getItem(q,null),t=r&&typeof r=="object"&&!Array.isArray(r)?{...r}:{},s=e&&typeof e=="object"&&!Array.isArray(e)?{...e}:{},n=!1,c=!1;for(let f of Object.keys(a)){let g=a[f];f in s?s[f]!==g&&(s[f]=g,t[f]=g,n=!0,c=!0):(s[f]=g,n=!0)}n&&$.setItem(X,s),c&&$.setItem(q,t);let d={...N};for(let f of Object.keys(N))f in t?d[f]=Y(t[f],d[f]):f in a&&(d[f]=a[f]);return d}function l(a,e,r){let t={"Content-Type":e,"Cache-Control":"no-store"};v==="Quantumult X"?z({status:a,headers:t,body:r}):z({response:{status:a,headers:t,body:r}})}function le(a,e){let r=JSON.parse(JSON.stringify(a));return Array.isArray(r.header_actions)&&(r.header_actions=r.header_actions.filter(s=>{if(!s||typeof s!="object")return!1;let n=ge[s.token];return!(n&&e[n])})),Array.isArray(r.body_actions)||(r.body_actions=[]),r.body_actions=r.body_actions.map(s=>Array.isArray(s)?s.filter(n=>{if(!n||typeof n!="object")return!1;let c=_e[n.token];return!(c&&e[c])}):s).filter(s=>Array.isArray(s)&&s.length>0),r.body_actions.some(s=>Array.isArray(s)&&s.some(n=>n&&n.token==="zhihu_clean_settings"))||r.body_actions.unshift([{token:"zhihu_clean_settings",action_type:"route",title:"Zhihu",icon:"https://pic1.zhimg.com/v2-229dfc56cdd318b1f5c80fd5d9b1d00a_720w.png?source=32738c0c",night_icon:"https://picx.zhimg.com/v2-17204af212ce3a0aeae153438dfc84d1_720w.png?source=32738c0c",link:de}]),JSON.stringify(r)}function ve(a){let e=JSON.stringify(fe),r=JSON.stringify(a);return`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><title>Zhihu</title><style>:root{--bg:#f2f2f7;--card:#fff;--text:#111;--sub:#6e6e73;--sep:#e5e5ea;--acc:#056de8;--ok:#34c759;--btn:#e8f1fd;--btnt:#056de8}@media(prefers-color-scheme:dark){:root{--bg:#000;--card:#1c1c1e;--text:#f5f5f7;--sub:#98989d;--sep:#2c2c2e;--acc:#4da3ff;--ok:#30d158;--btn:#1d2b3a;--btnt:#66b2ff}}*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}body{margin:0;padding:16px 14px 40px;background:var(--bg);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}header{margin:4px 4px 14px}h1{margin:0;font-size:24px;font-weight:700}.sub{margin:4px 0 0;font-size:12.5px;color:var(--sub);line-height:1.4}.bar{display:flex;gap:8px;margin-bottom:16px}.bar button{flex:1;border:0;border-radius:10px;padding:10px 8px;font-size:13px;font-weight:600;background:var(--btn);color:var(--btnt);cursor:pointer}.sec{margin-bottom:16px}.st{margin:0 8px 6px;font-size:12px;font-weight:600;color:var(--sub)}.card{background:var(--card);border-radius:14px;overflow:hidden}.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-bottom:.5px solid var(--sep)}.row:last-child{border-bottom:0}.rt{font-size:15px;font-weight:500}.rd{margin-top:2px;font-size:12px;color:var(--sub);line-height:1.35}.sw{position:relative;flex:0 0 50px;width:50px;height:30px}.sw input{opacity:0;width:0;height:0}.sl{position:absolute;inset:0;background:#ccc;border-radius:30px;transition:.2s}@media(prefers-color-scheme:dark){.sl{background:#3a3a3c}}.sl:before{content:"";position:absolute;width:26px;height:26px;left:2px;top:2px;background:#fff;border-radius:50%;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:.2s}.sw input:checked+.sl{background:var(--ok)}.sw input:checked+.sl:before{transform:translateX(20px)}.tip{margin:8px 6px 0;font-size:12px;color:var(--sub);line-height:1.5}.toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%) translateY(20px);background:rgba(20,20,22,.9);color:#fff;padding:9px 16px;border-radius:20px;font-size:13px;opacity:0;pointer-events:none;transition:.2s}.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}</style></head><body><header><h1>Zhihu</h1><p class="sub">\u4FEE\u6539\u914D\u7F6E\u540E\u8BF7\u91CD\u542F\u77E5\u4E4E App \u4EE5\u786E\u4FDD\u5168\u90E8\u751F\u6548</p></header><div class="bar"><button onclick="setAll(true)">\u5168\u90E8\u9690\u85CF</button><button onclick="setAll(false)">\u5168\u90E8\u6062\u590D</button><button onclick="resetDef()">\u6062\u590D\u9ED8\u8BA4</button></div><div id="app"></div><p class="tip">\u5F00\u542F\u5F00\u5173 = \u9690\u85CF\uFF0C\u5173\u95ED\u5F00\u5173 = \u6062\u590D\u3002\u4E0E\u63D2\u4EF6/\u6A21\u5757\u53C2\u6570\u53CC\u5411\u540C\u6B65\uFF08\u6700\u540E\u4FEE\u6539\u7684\u4E00\u7AEF\u751F\u6548\uFF09\u3002</p><div class="toast" id="toast"></div><script>const GROUPS=${e};let CFG=${r};function showToast(m){const t=document.getElementById("toast");t.textContent=m;t.classList.add("show");clearTimeout(window._tt);window._tt=setTimeout(()=>t.classList.remove("show"),1800)}function render(){const root=document.getElementById("app");root.innerHTML=GROUPS.map(g=>'<div class="sec"><div class="st">'+g.name+'</div><div class="card">'+g.items.map(it=>'<div class="row"><div><div class="rt">'+it.t+'</div><div class="rd">'+it.d+'</div></div><label class="sw"><input type="checkbox" '+(CFG[it.k]?'checked':'')+' onchange="toggle(\\''+it.k+'\\',this.checked)"><span class="sl"></span></label></div>').join('')+'</div></div>').join('')}async function save(){try{const r=await fetch('/zhihu-clean-settings/save?data='+encodeURIComponent(JSON.stringify(CFG)));if(r.ok)showToast("\u5DF2\u4FDD\u5B58")}catch(e){showToast("\u4FDD\u5B58\u5931\u8D25")}}function toggle(k,v){CFG[k]=!!v;save()}function setAll(v){for(const k of Object.keys(CFG))CFG[k]=v;render();save()}async function resetDef(){try{const r=await fetch('/zhihu-clean-settings/reset');if(r.ok){const j=await r.json();CFG=j.cfg||CFG;render();showToast("\u5DF2\u6062\u590D\u9ED8\u8BA4")}}catch(e){showToast("\u91CD\u7F6E\u5931\u8D25")}}render();<\/script></body></html>`}function Ae(a){if(a.includes("/zhihu-clean-settings/save")){let e=null,r=a.match(/[?&]data=([^&#]+)/);if(r&&r[1])try{e=JSON.parse(decodeURIComponent(r[1]))}catch{try{e=JSON.parse(r[1])}catch{}}if(!e&&typeof $request<"u"&&$request.body)try{e=JSON.parse($request.body)}catch{}let t=V();if(e&&typeof e=="object"){for(let s of Object.keys(N))s in e&&(t[s]=Y(e[s],t[s]));$.setItem(q,t)}return l(200,"application/json; charset=utf-8",JSON.stringify({ok:!0,cfg:t})),!0}if(a.includes("/zhihu-clean-settings/reset")){let e=ue();$.setItem(q,{}),$.removeItem(q),$.setItem(X,e);let r={...N,...e};return l(200,"application/json; charset=utf-8",JSON.stringify({ok:!0,cfg:r})),!0}return l(200,"text/html; charset=utf-8",ve(V())),!0}function I(a,e){let r=0,t=0;for(;e.p<a.length;){let s=a[e.p++];if(r+=(s&127)*Math.pow(2,t),(s&128)===0)break;t+=7}return r}function $e(a,e,r){let t="";for(let s=0;s<r;s++)t+=String.fromCharCode(a[e+s]);return t}function Se(a,e){let r=new Set(["gp_push_guide_4","gp_push_guide_exp"]);e.sVoiceHold&&r.add("dm_voice_search"),e.sVoiceBar&&r.add("dm_s_result_input"),e.sAI&&(r.add("dm_AISearch2"),r.add("dm_ai_search_exp"),r.add("dm_ai_search_ui"),r.add("dm_AIsearchGenv2"),r.add("dm_ai_point"),r.add("dm_ai_kanshan_ui")),e.flRecFeed&&r.add("pd_recmod"),e.ansAISummary&&(r.add("rm_er_pool"),r.add("pd_AI_zhushou"),r.add("pd_AI_zhushou_v2"));let t=new Uint8Array(a),s=!1,n={p:0};for(;n.p<t.length;){let c=I(t,n),d=Math.floor(c/8),f=c&7;if(f===0)I(t,n);else if(f===2){let g=I(t,n),O=n.p+g;if(O>t.length)break;if(d===2){let S={p:n.p},M="",B=-1,Q=-1;for(;S.p<O;){let Z=I(t,S),ee=Math.floor(Z/8),L=Z&7;if(L===0)I(t,S);else if(L===2){let te=I(t,S),U=S.p+te;if(U>O)break;if(ee===1)M=$e(t,S.p,te);else if(ee===2){let R={p:S.p};for(;R.p<U;){let re=I(t,R),pe=Math.floor(re/8),P=re&7;if(P===0)I(t,R);else if(P===2){let se=I(t,R);pe===2&&(B=R.p,Q=se),R.p+=se}else if(P===5)R.p+=4;else if(P===1)R.p+=8;else break}}S.p=U}else if(L===5)S.p+=4;else if(L===1)S.p+=8;else break}M&&r.has(M)&&B>=0&&Q===1&&t[B]!==48&&(t[B]=48,s=!0)}n.p=O}else if(f===5)n.p+=4;else if(f===1)n.p+=8;else break}return{buf:t,changed:s}}function ce(a,e){!a||typeof a!="object"||(e.ansClub&&a.third_business&&typeof a.third_business=="object"&&(delete a.third_business.ring,delete a.third_business.rings),e.ansSearch&&(a.third_business&&typeof a.third_business=="object"&&delete a.third_business.related_queries,a.search_word&&Array.isArray(a.search_word.queries)&&(a.search_word.queries=[])),e.ansFloatSearch&&delete a.float_search_word,e.ansHotCmt&&(delete a.top_hot_comment,delete a.hot_comment),e.ansAudio&&delete a.podcast_audio_enter,e.ansAISummary&&(a.load_er=!1,a.er_tips&&typeof a.er_tips=="object"&&(a.er_tips.is_load_er_cache=!1,a.er_tips.load_http_data=!1),delete a.ai_summary,delete a.magical_summary,delete a.summary_info),e.ansGift&&a.reward_info&&typeof a.reward_info=="object"&&(a.reward_info.is_rewardable=!1,a.reward_info.can_open_reward=!1),a.structured_content&&Array.isArray(a.structured_content.segments)&&(a.structured_content.segments=a.structured_content.segments.filter(r=>{if(!r||r.type!=="card"||!r.card)return!0;let t=r.card.card_type||"",s=typeof r.card.extra_info=="string"?r.card.extra_info:"";return!(e.ansCol&&t==="free_column_card"||e.ansGift&&(s.includes("gift_reward_list_url")||s.includes("gift_count_text")))})))}function xe(a,e){let r=a?.data?.configs;if(!Array.isArray(r))return!1;let t=!1;for(let s of r){if(!s||!s.configKey)continue;let n=s.configKey;n==="is_comment_notification_guide"?(s.status=!1,t=!0):e.homeAudio&&n==="home_tabbar_audio_entry"?(s.status=!1,s.configValue=null,t=!0):(e.sGuess||e.sHot)&&n==="search_main_cache"||e.sAI&&(n==="enable_ai_search"||n==="entity_word_to_ai"||n==="feat_ai_search_login")?(s.status=!1,t=!0):e.sAI&&n==="search_tab_rn"&&s.configValue&&Array.isArray(s.configValue.rnTabTypeList)?(s.configValue.rnTabTypeList=s.configValue.rnTabTypeList.filter(c=>c!=="ai_zhida"),t=!0):e.sVoiceBar&&(n==="search_voice_result_global_ability"||n==="search_session_config")?(s.status=!1,s.configValue&&typeof s.configValue=="object"&&(s.configValue.enable=!1),t=!0):(e.sPreset&&n==="search_preset_word_add_carousel"||e.ansGift&&n==="detail_page_donate_gift"||e.ansHotCmt&&(n==="sc_top_hot_comment_percent"||n==="sc_hot_comment_opt")||e.ansAISummary&&(n==="sc_segcomment_enable"||n==="sc_seglike_enable"||n==="sc_seglike_preload_1"||n==="dev_ai_title"))&&(s.status=!1,t=!0)}return t}function ze(a,e,r){let t;try{t=JSON.parse(e)}catch{return null}if(!t||typeof t!="object")return null;if(/\/commercial_api\/(launch_v2|real_time_launch_v2)(\?|$)/.test(a))return"launch"in t&&(t.launch=JSON.stringify({ads:[]})),"search_eggs"in t&&(t.search_eggs=JSON.stringify({ads:[]})),JSON.stringify(t);if(/\/commercial_api\/banners_v3\/app_topstory_banner(\?|$)/.test(a))return t.banner=JSON.stringify({ads:[]}),JSON.stringify(t);if(/\/commercial_api\/(answer|article)\/\d+\/bottom-v2(\?|$)/.test(a))return JSON.stringify({adjson:JSON.stringify({ads:[]})});if(/\/(commercial_api\/(real_time_second_floor_v2|real_time_pull_refresh_v2|app_float_layer|search_eggs|banners_v3\/app_float_corner)|ad-style-service\/request)(\?|$)/.test(a))return"{}";if(/\/topstory\/recommend(\?|$)/.test(a))return Array.isArray(t.data)&&(t.data=t.data.filter(s=>!s||typeof s!="object"?!0:!(s.adjson||s.ad||s.type==="feed_advert"||typeof s.brief=="string"&&s.brief.includes("feed_advert")))),JSON.stringify(t);if(/\/root\/tab\/v2(\?|$)/.test(a))return Array.isArray(t.tab_list)&&(t.tab_list=t.tab_list.filter(s=>!(!s||r.homeClub&&(s.tab_type==="activity"||s.activity_tab_id)||r.homeFollow&&s.tab_type==="follow"||r.homeHot&&s.tab_type==="hot"))),JSON.stringify(t);if(/\/search\/preset_words(\?|$)/.test(a))return r.sPreset&&(t.preset_words&&Array.isArray(t.preset_words.words)&&(t.preset_words.words=[]),Array.isArray(t.words)&&(t.words=[])),JSON.stringify(t);if(/\/search\/recommend_query\/v2\/tabs(\?|$)/.test(a))return r.sGuess&&(t.data=[]),JSON.stringify(t);if(/\/search\/recommend_query\/v2(\?|$)/.test(a))return r.sGuess&&(t.switch_off=!0,t.recommend_queries&&typeof t.recommend_queries=="object"?t.recommend_queries.queries=[]:t.recommend_queries={queries:[]}),JSON.stringify(t);if(/\/search\/hot_search(\?|$)/.test(a))return r.sHot&&(t.hot_search_queries=[],Array.isArray(t.data)&&(t.data=[])),JSON.stringify(t);if(/\/search\/tabs(\?|$)/.test(a))return r.sAI&&Array.isArray(t.data)&&(t.data=t.data.filter(s=>s&&s.t!=="ai_zhida"&&s.title!=="AI \u641C\u7D22")),JSON.stringify(t);if(/\/api\/v4\/search\/clicked_recommendation(\?|$)/.test(a))return r.sAlsoSearch&&t.data&&Array.isArray(t.data.query_list)&&(t.data.query_list=[]),JSON.stringify(t);if(/\/search_v3(\?|$)/.test(a))return Array.isArray(t.data)&&(t.data=t.data.filter(s=>!s||typeof s!="object"?!0:!(s.type==="search_advert"||s.adjson||s.object?.type==="advert"||s.object?.adjson||r.sRelSearch&&s.type==="relevant_query"||r.sAI&&(s.type==="ai_zhida"||s.object?.type==="ai_zhida")))),JSON.stringify(t);if(/\/people\/sidebar_card(\?|$)/.test(a))return le(t,r);if(/\/unify-consumption\/convenient_entrance_panel(\?|$)/.test(a)){let s=Array.isArray(t.tab_list)?t.tab_list:Array.isArray(t.tabList)?t.tabList:null;return s&&(s.some(c=>c&&c.id==="zhihu_clean_settings")||s.unshift({id:"zhihu_clean_settings",title:"Zhihu",icon:{day:"https://pic1.zhimg.com/v2-229dfc56cdd318b1f5c80fd5d9b1d00a_720w.png?source=32738c0c",night:"https://picx.zhimg.com/v2-17204af212ce3a0aeae153438dfc84d1_720w.png?source=32738c0c"},settings:{need_login:!1},action:{type:"route",url:de}})),JSON.stringify(t)}if(/\/slytherin\/plus_panel_v2(\?|$)/.test(a))return delete t.promotion,JSON.stringify(t);if(/\/event-center\/recommend\/window(\?|$)/.test(a))return t.show_window=!1,JSON.stringify(t);if(/\/(slytherin\/scene\/coupon_countdown|members\/[^/]+\/medal_windows)(\?|$)/.test(a))return t.show=!1,JSON.stringify(t);if(/\/content-promotion\/super-coupon\/remind(\?|$)/.test(a))return t.data&&typeof t.data=="object"&&(t.data.show=!1),JSON.stringify(t);if(/\/unlimited\/go\/my_card\/all(\?|$)/.test(a))return Array.isArray(t.cards)&&(t.cards=t.cards.filter(s=>!(!s||r.mcSvip&&s.card_type==="svip"||r.mcKvip&&s.card_type==="kvip"))),JSON.stringify(t);if(/\/people\/[^/]+\/profile\/tab(\?|$)/.test(a))return Array.isArray(t.tabs_v3)&&(t.tabs_v3=t.tabs_v3.filter(s=>{if(!s)return!1;let n=ke[s.key];return!(n&&r[n])}),t.tabs_v3.length>0&&!t.tabs_v3.some(s=>s.selected)&&(t.tabs_v3[0].selected=!0)),JSON.stringify(t);if(/\/people\/[^/]+\/profile(\?|$)/.test(a))return Array.isArray(t.widgets)&&(t.widgets=t.widgets.filter(s=>{if(!s)return!1;let n=we[s.widget_type];return!(n&&r[n])})),Array.isArray(t.tags)&&(t.tags=t.tags.filter(s=>s&&s.type!=="add_info")),JSON.stringify(t);if(/\/moments\/contacts(\?|$)/.test(a))return r.flContact&&(t.apply_auth_list=[],t.unauthorized_title="",t.sub_title=""),r.flRecFollow&&(t.friend_list=[],t.recommend_follow_text="",t.recommend_follow_more_text=""),r.flContact&&r.flRecFollow&&(t.is_hit_ab=!1),JSON.stringify(t);if(/\/moments_v3(\?|$)/.test(a))return r.flRecFeed&&Array.isArray(t.data)&&(t.data=t.data.filter(s=>!s||typeof s!="object"?!0:!(s.type==="moments_recommend_followed_group"||s.attached_info==="\u7528\u6237\u63A8\u8350\u5361\u7247"||typeof s.group_text=="string"&&s.group_text.includes("\u4E3A\u4F60\u63A8\u8350")))),JSON.stringify(t);if(/\/me\/guides(\?|$)/.test(a))return Array.isArray(t.actions)&&(t.actions=t.actions.filter(s=>!s||typeof s!="object"?!0:!(s.show_page==="push_open"||typeof s.guide_name=="string"&&/^(po_|push)/i.test(s.guide_name)||typeof s.description=="string"&&s.description.includes("\u63A8\u9001\u901A\u77E5")))),JSON.stringify(t);if(/\/guide_center\/strategy(\?|$)/.test(a)){if(Array.isArray(t.data?.strategy_data)){for(let s of t.data.strategy_data)s&&Array.isArray(s.strategy)&&(s.strategy=s.strategy.filter(n=>!n||typeof n!="object"?!0:!(typeof n.group_id=="string"&&n.group_id.includes("push")||typeof n.id=="string"&&n.id.includes("push")||typeof n.trigger_action?.content=="string"&&n.trigger_action.content.includes("\u5F00\u542F\u63A8\u9001\u901A\u77E5"))));t.data.strategy_data=t.data.strategy_data.filter(s=>s&&Array.isArray(s.strategy)&&s.strategy.length>0)}return JSON.stringify(t)}if(/\/(answers|articles)\/v2\/\d+(\?|$)/.test(a))return ce(t,r),JSON.stringify(t);if(/\/next-(content-)?render(\?|$)/.test(a)){if(r.ansNext)return JSON.stringify({paging:{is_end:!0,is_start:!0,next:"",previous:"",totals:0},data:[]});if(Array.isArray(t.data)){t.data=t.data.filter(s=>!s||typeof s!="object"?!0:!(s.type==="ad"||s.adjson||r.sRelAnswer&&(s.type==="related_query"||s.related_queries&&!s.question)));for(let s of t.data)ce(s,r)}return JSON.stringify(t)}return/\/comment_v5\/[^/]+\/\d+\/list-headers(\?|$)/.test(a)?(r.cmtDiscuss&&delete t.continuous_consumption_module,r.cmtAuthor&&delete t.content_author,JSON.stringify(t)):/\/comment_v5\/[^/]+\/\d+\/root_comment(\?|$)/.test(a)?(r.cmtSurvey&&delete t.atmosphere_voting_config,JSON.stringify(t)):/\/api\/cloud\/zhihu\/config\/all(\?|$)/.test(a)?(xe(t,r),JSON.stringify(t)):null}function Oe(a,e){if(/\/people\/sidebar_card(\?|$)/.test(a))return l(200,"application/json; charset=utf-8",le(ye,e)),!0;if(/\/search\/preset_words(\?|$)/.test(a))return e.sPreset?(l(200,"application/json; charset=utf-8",'{"preset_words":{"words":[]},"words":[]}'),!0):!1;if(/\/search\/recommend_query\/v2\/tabs(\?|$)/.test(a))return e.sGuess?(l(200,"application/json; charset=utf-8",'{"data":[]}'),!0):!1;if(/\/search\/recommend_query\/v2(\?|$)/.test(a))return e.sGuess?(l(200,"application/json; charset=utf-8",'{"recommend_queries":{"queries":[],"recommend_hash_id":"","attached_info":""},"offset":0,"search_hash_id":"","switch_off":true}'),!0):!1;if(/\/search\/hot_search(\?|$)/.test(a))return e.sHot?(l(200,"application/json; charset=utf-8",'{"hot_search_queries":[],"request_hash_id":"","attached_info":""}'),!0):!1;if(/\/unlimited\/go\/my_card\/all(\?|$)/.test(a))return e.mcSvip&&e.mcKvip?(l(200,"application/json; charset=utf-8",'{"cards":[]}'),!0):!1;if(/\/guide_center\/strategy(\?|$)/.test(a)){let r=a.match(/[?&]scenes=([^&#]+)/),t=r&&r[1]?decodeURIComponent(r[1]):"all";return l(200,"application/json; charset=utf-8",JSON.stringify({code:200,data:{scene:t,strategy_data:[]},message:""})),!0}return/\/me\/guides(\?|$)/.test(a)?(l(200,"application/json; charset=utf-8",'{"actions":[]}'),!0):/\/commercial_api\/(launch_v2|real_time_launch_v2)(\?|$)/.test(a)?(l(200,"application/json; charset=utf-8",'{"launch":"{\\"ads\\":[]}","search_eggs":"{\\"ads\\":[]}"}'),!0):/\/commercial_api\/banners_v3\/app_topstory_banner(\?|$)/.test(a)?(l(200,"application/json; charset=utf-8",'{"banner":"{\\"ads\\":[]}"}'),!0):/\/commercial_api\/(answer|article)\/\d+\/bottom-v2(\?|$)/.test(a)?(l(200,"application/json; charset=utf-8",'{"adjson":"{\\"ads\\":[]}"}'),!0):/\/(commercial_api\/(real_time_second_floor_v2|real_time_pull_refresh_v2|app_float_layer|search_eggs|banners_v3\/app_float_corner)|ad-style-service\/request|slytherin\/plus_panel_v2)(\?|$)/.test(a)?(l(200,"application/json; charset=utf-8","{}"),!0):/\/slytherin\/scenes\/material(\?|$)/.test(a)?(l(200,"application/json; charset=utf-8",'{"data":null}'),!0):/\/(slytherin\/scene\/coupon_countdown|members\/[^/]+\/medal_windows)(\?|$)/.test(a)?(l(200,"application/json; charset=utf-8",'{"show":false}'),!0):/\/event-center\/recommend\/window(\?|$)/.test(a)?(l(200,"application/json; charset=utf-8",'{"show_window":false}'),!0):/\/content-promotion\/super-coupon\/remind(\?|$)/.test(a)?(l(200,"application/json; charset=utf-8",'{"data":{"show":false}}'),!0):!1}(function(){try{let e=typeof $request<"u"&&$request.url?$request.url:"";if(!e){z({});return}if(e.startsWith(be)){Ae(e);return}let r=V();if(typeof $response>"u"){Oe(e,r)||z({});return}if(/\/lab\/api\/config(\?|$)/.test(e)){let n=typeof $response<"u"?$response.bodyBytes?new Uint8Array($response.bodyBytes):$response.body instanceof Uint8Array?$response.body:$response.body instanceof ArrayBuffer?new Uint8Array($response.body):null:null;if(!n||n.length===0){z({});return}let{buf:c,changed:d}=Se(n,r);z(d?{body:c}:{});return}let t=typeof $response<"u"?$response.body:null;if(!t||typeof t!="string"){z({});return}let s=ze(e,t,r);z(s!==null?{body:s}:{})}catch(e){y.error(e),z({})}})();})();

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
    const statusLine = value => { const code = status(value); return typeof value === 'string' && /^HTTP\/[\d.]+\s+\d{3}\s+\S/.test(value) ? value : 'HTTP/1.1 ' + code + ' ' + ({ 200: 'OK', 201: 'Created', 202: 'Accepted', 204: 'No Content', 206: 'Partial Content', 301: 'Moved Permanently', 302: 'Found', 303: 'See Other', 304: 'Not Modified', 307: 'Temporary Redirect', 308: 'Permanent Redirect', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 408: 'Request Timeout', 409: 'Conflict', 410: 'Gone', 415: 'Unsupported Media Type', 422: 'Unprocessable Entity', 429: 'Too Many Requests', 500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable', 504: 'Gateway Timeout' }[code] || 'Status'); };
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
                result.body = config.to === 'qx' && true && config.binaryKnown !== false && (config.phase === (requestRole ? 'request' : 'response') || requestRole && config.phase === 'echo')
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
    function taskFetch(input) {
        return new Promise((resolve, reject) => {
            let plan;
            try {
                plan = transport(input, 'promise');
            }
            catch (error) {
                reject(error);
                return;
            }
            const normalize = (native, data) => {
                if (!native)
                    return reject({ error: 'HTTP transport returned no response' });
                const out = { statusCode: status(native[target.responseStatus]), headers: headerView(native.headers || {}) };
                if (binary(data)) {
                    out.bodyBytes = buffer(data);
                    if (target.http.style === 'promise' && typeof native.body === 'string')
                        out.body = native.body;
                    else {
                        const type = out.headers['content-type'] || '', match = typeof type === 'string' && /charset\s*=\s*["']?([^;\s"']+)/i.exec(type);
                        const encoding = match ? match[1] : 'utf-8', Decoder = host.codecs.TextDecoder;
                        try {
                            out.body = new Decoder(encoding).decode(bytes(data));
                        }
                        catch (cause) {
                            const error = new Error('HTTP response charset unavailable: ' + encoding);
                            error.code = 'UNSUPPORTED_RESPONSE_CHARSET';
                            error.encoding = encoding;
                            error.cause = cause;
                            throw error;
                        }
                    }
                }
                else
                    out.body = data;
                resolve(out);
            };
            if (target.http.style === 'promise') {
                let promise;
                try {
                    promise = host.task.fetch(plan.req);
                }
                catch (error) {
                    reject(error);
                    return;
                }
                Promise.resolve(promise).then(r => {
                    try {
                        normalize(r, r && (own(r, 'bodyBytes') ? r.bodyBytes : r.body));
                    }
                    catch (error) {
                        reject(error);
                    }
                }, reject);
            }
            else {
                const fn = host.http && host.http[plan.verb];
                if (typeof fn !== 'function') {
                    reject(new TypeError('Native HTTP method unavailable'));
                    return;
                }
                try {
                    fn.call(host.http, plan.req, (error, r, data) => {
                        if (error) {
                            reject({ error });
                            return;
                        }
                        try {
                            normalize(r, data);
                        }
                        catch (e) {
                            reject(e);
                        }
                    });
                }
                catch (error) {
                    reject(error);
                }
            }
        });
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
            const name = "Zhihu.js";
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
    const prefKey = key => typeof key === 'string' ? key : fail('QX storage requires an explicit String key');
    const prefs = { valueForKey: key => store.read(prefKey(key)), setValueForKey: (value, key) => {
            key = prefKey(key);
            if (typeof value !== 'string')
                return fail('QX storage value must be String');
            return store.write(value, key);
        }, removeValueForKey: key => target.store.remove ? nativeStore[target.store.remove](prefKey(key)) : nativeStore[target.store.write](null, prefKey(key)) };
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
    const script = Object.assign({}, host.script, { name: "Zhihu.js" });
    if (script && script.startTime !== undefined) {
        const t = script.startTime;
        script.startTime = t instanceof Date ? t : new Date(t * 1000);
    }
    const environment = Object.assign({}, host.environment);
    const overlay = {
        $request: request, $response: response, $done: done, $script: script,
        $task: config.to === 'qx' || false ? { fetch: taskFetch } : undefined, $httpClient: http,
        $prefs: config.to === 'qx' || false ? prefs : undefined, $persistentStore: store,
        $notify: config.to === 'qx' || false ? notify : undefined, $notification: { post: notify },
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
    const global = new Proxy(host.global, { get: (t, key) => own(overlay, key) ? overlay[key] : Reflect.get(t, key), set: (t, key, value) => own(overlay, key) ? Reflect.set(overlay, key, value) : Reflect.set(t, key, value), has: (t, key) => own(overlay, key) || Reflect.has(t, key) });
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
