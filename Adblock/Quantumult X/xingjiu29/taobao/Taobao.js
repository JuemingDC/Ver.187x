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
const __rtContexts={"request":{"qx":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"statusCode","responseTrailers":null,"scriptStartTime":"absent","binaryField":"bodyBytes","store":{"style":"prefs","read":"valueForKey","write":"setValueForKey","remove":"removeValueForKey","undefinedDeletes":false},"http":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"notification":{"root":"$notify","open":"open-url","media":"media-url","action":null,"openAction":null,"stringLink":false,"delay":false},"completion":{"statusEncoding":"line","synthetic":"flat"},"argument":"absent"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"phase":"request"}},"response":{"qx":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"statusCode","responseTrailers":null,"scriptStartTime":"absent","binaryField":"bodyBytes","store":{"style":"prefs","read":"valueForKey","write":"setValueForKey","remove":"removeValueForKey","undefinedDeletes":false},"http":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"notification":{"root":"$notify","open":"open-url","media":"media-url","action":null,"openAction":null,"stringLink":false,"delay":false},"completion":{"statusEncoding":"line","synthetic":"flat"},"argument":"absent"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"phase":"response"}}},__rtConfig=__rtContexts[__rtHost.response===undefined?'request':'response']?.[__rtTarget];
if(!__rtConfig)throw new Error('Unregistered HTTP source/target declaration');


const __rtRunSource=(0,function(__rtScope){with(__rtScope){return(function(){
/* WayX: author source */
(()=>{var ie=Object.defineProperty;var Q=n=>{throw TypeError(n)};var re=(n,t,e)=>t in n?ie(n,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):n[t]=e;var _=(n,t,e)=>re(n,typeof t!="symbol"?t+"":t,e),B=(n,t,e)=>t.has(n)||Q("Cannot "+e);var y=(n,t,e)=>(B(n,t,"read from private field"),e?e.call(n):t.get(n)),T=(n,t,e)=>t.has(n)?Q("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(n):t.set(n,e),$=(n,t,e,r)=>(B(n,t,"write to private field"),r?r.call(n,e):t.set(n,e),e),z=(n,t,e)=>(B(n,t,"access private method"),e);var v=(function(){switch(!0){case(typeof $task<"u"||typeof $prefs<"u"):return"Quantumult X";case typeof $loon<"u":return"Loon";case typeof $rocket<"u":return"Shadowrocket";case typeof Egern<"u":return"Egern";case!!(typeof $environment<"u"&&$environment?.["surge-version"]):return"Surge";case!!(typeof $environment<"u"&&$environment?.["stash-version"]):return"Stash";case typeof Cloudflare<"u":return"Worker";case!!(typeof process<"u"&&process?.versions?.node):return"Node.js";default:return}})();var k,N,M,g,d=class d{static error(...t){if(!(y(d,g)<1)){switch(v){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":case"Quantumult X":default:t=t.map(e=>`\u274C ${e}`);break;case"Worker":case"Node.js":t=t.map(e=>`\u274C ${e?.stack??e}`);break}d.log(...t)}}static info(...t){y(d,g)<3||(t=t.map(e=>`\u2139\uFE0F ${e}`),d.log(...t))}static get logLevel(){switch(y(d,g)){case 0:return"OFF";case 1:return"ERROR";case 2:return"WARN";case 3:default:return"INFO";case 4:return"DEBUG";case 5:return"ALL"}}static set logLevel(t){switch(typeof t){case"string":t=t.toLowerCase();break;case"number":break;default:t="warn";break}switch(t){case 0:case"off":$(d,g,0);break;case 1:case"error":$(d,g,1);break;case 2:case"warn":case"warning":default:$(d,g,2);break;case 3:case"info":$(d,g,3);break;case 4:case"debug":$(d,g,4);break;case 5:case"all":$(d,g,5);break}}static warn(...t){y(d,g)<2||(t=t.map(e=>`\u26A0\uFE0F ${e}`),d.log(...t))}};k=new WeakMap,N=new WeakMap,M=new WeakMap,g=new WeakMap,T(d,k,new Map([])),T(d,N,[]),T(d,M,new Map([])),_(d,"clear",()=>{}),_(d,"count",(t="default")=>{switch(y(d,k).has(t)){case!0:y(d,k).set(t,y(d,k).get(t)+1);break;case!1:y(d,k).set(t,0);break}d.log(`${t}: ${y(d,k).get(t)}`)}),_(d,"countReset",(t="default")=>{switch(y(d,k).has(t)){case!0:y(d,k).set(t,0),d.log(`${t}: ${y(d,k).get(t)}`);break;case!1:d.warn(`Counter "${t}" doesn\u2019t exist`);break}}),_(d,"debug",(...t)=>{y(d,g)<4||(t=t.map(e=>`\u{1F171}\uFE0F ${e}`),d.log(...t))}),_(d,"exception",(...t)=>d.error(...t)),_(d,"group",t=>y(d,N).unshift(t)),_(d,"groupEnd",()=>y(d,N).shift()),T(d,g,3),_(d,"log",(...t)=>{y(d,g)!==0&&(t=t.flatMap(e=>{switch(typeof e){case"object":return[JSON.stringify(e)];case"bigint":case"number":case"boolean":return[e.toString()];case"string":return e.split(/\r?\n/u);default:return[e]}}),y(d,N).forEach(e=>{t=t.map(r=>`  ${r}`),t.unshift(`\u25BC ${e}:`)}),t=["",...t],console.log(t.join(`
`)))}),_(d,"time",(t="default")=>y(d,M).set(t,Date.now())),_(d,"timeEnd",(t="default")=>y(d,M).delete(t)),_(d,"timeLog",(t="default")=>{let e=y(d,M).get(t);e?d.log(`${t}: ${Date.now()-e}ms`):d.warn(`Timer "${t}" doesn\u2019t exist`)});var b=d;var R,F,S=class S{static escape(t){let e={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};return t.replace(/[&<>"']/g,r=>e[r])}static get(t={},e="",r=void 0){Array.isArray(e)||(e=S.toPath(e));let s=e.reduce((a,i)=>Object(a)[i],t);return s===void 0?r:s}static merge(t,...e){var r,s;if(t==null)return t;for(let a of e)if(a!=null)for(let i of Object.keys(a)){let c=a[i],o=t[i];switch(!0){case(z(r=S,R,F).call(r,c)&&z(s=S,R,F).call(s,o)):t[i]=S.merge(o,c);break;case(c instanceof Map&&o instanceof Map):if(c.size>0)for(let[u,l]of c)o.set(u,l);break;case(c instanceof Set&&o instanceof Set):if(c.size>0)for(let u of c)o.add(u);break;case(c instanceof Map&&c.size===0&&o!==void 0):case(c instanceof Set&&c.size===0&&o!==void 0):break;case c!==void 0:t[i]=c;break}}return t}static omit(t={},e=[]){return Array.isArray(e)||(e=[e.toString()]),e.forEach(r=>S.unset(t,r)),t}static pick(t={},e=[]){Array.isArray(e)||(e=[e.toString()]);let r=Object.entries(t).filter(([s,a])=>e.includes(s));return Object.fromEntries(r)}static set(t,e,r){return Array.isArray(e)||(e=S.toPath(e)),e.slice(0,-1).reduce((s,a,i)=>Object(s[a])===s[a]?s[a]:s[a]=/^\d+$/.test(e[i+1])?[]:{},t)[e[e.length-1]]=r,t}static toPath(t){return t.replace(/\[(\d+)\]/g,".$1").split(".").filter(Boolean)}static unescape(t){let e={"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'"};return t.replace(/&amp;|&lt;|&gt;|&quot;|&#39;/g,r=>e[r])}static unset(t={},e=""){return Array.isArray(e)||(e=S.toPath(e)),e.reduce((s,a,i)=>i===e.length-1?(delete s[a],!0):Object(s)[a],t)}};R=new WeakSet,F=function(t){if(t===null||typeof t!="object")return!1;let e=Object.getPrototypeOf(t);return e===null||e===Object.prototype},T(S,R);var P=S;var Y={100:"Continue",101:"Switching Protocols",102:"Processing",103:"Early Hints",200:"OK",201:"Created",202:"Accepted",203:"Non-Authoritative Information",204:"No Content",205:"Reset Content",206:"Partial Content",207:"Multi-Status",208:"Already Reported",226:"IM Used",300:"Multiple Choices",301:"Moved Permanently",302:"Found",304:"Not Modified",307:"Temporary Redirect",308:"Permanent Redirect",400:"Bad Request",401:"Unauthorized",402:"Payment Required",403:"Forbidden",404:"Not Found",405:"Method Not Allowed",406:"Not Acceptable",407:"Proxy Authentication Required",408:"Request Timeout",409:"Conflict",410:"Gone",411:"Length Required",412:"Precondition Failed",413:"Content Too Large",414:"URI Too Long",415:"Unsupported Media Type",416:"Range Not Satisfiable",417:"Expectation Failed",418:"I'm a teapot",421:"Misdirected Request",422:"Unprocessable Entity",423:"Locked",424:"Failed Dependency",425:"Too Early",426:"Upgrade Required",428:"Precondition Required",429:"Too Many Requests",431:"Request Header Fields Too Large",451:"Unavailable For Legal Reasons",500:"Internal Server Error",501:"Not Implemented",502:"Bad Gateway",503:"Service Unavailable",504:"Gateway Timeout",505:"HTTP Version Not Supported",506:"Variant Also Negotiates",507:"Insufficient Storage",508:"Loop Detected",510:"Not Extended",511:"Network Authentication Required"};function w(n={}){switch(v){case"Surge":n.policy&&P.set(n,"headers.X-Surge-Policy",n.policy),b.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${new Date().getTime()/1e3-$script.startTime} \u79D2`),$done(n);break;case"Loon":n.policy&&(n.node=n.policy),b.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`),$done(n);break;case"Stash":n.policy&&P.set(n,"headers.X-Stash-Selected-Proxy",encodeURI(n.policy)),b.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`),$done(n);break;case"Egern":b.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(n);break;case"Shadowrocket":b.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(n);break;case"Quantumult X":switch(n.policy&&P.set(n,"opts.policy",n.policy),n=P.pick(n,["status","url","headers","body","bodyBytes"]),typeof n.status){case"number":n.status=`HTTP/1.1 ${n.status} ${Y[n.status]}`;break;case"string":case"undefined":break;default:throw new TypeError(`${Function.name}: \u53C2\u6570\u7C7B\u578B\u9519\u8BEF, status \u5FC5\u987B\u4E3A\u6570\u5B57\u6216\u5B57\u7B26\u4E32`)}n.body instanceof ArrayBuffer?(n.bodyBytes=n.body,delete n.body):ArrayBuffer.isView(n.body)?(n.bodyBytes=n.body.buffer.slice(n.body.byteOffset,n.body.byteLength+n.body.byteOffset),delete n.body):n.body&&delete n.bodyBytes,b.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(n);break;case"Worker":b.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");break;case"Node.js":b.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),process.exit(1);break;default:b.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");break}}var O={hide_home_icon_bar:!0,tab_hide_shangou:!1,tab_hide_chaojilijian:!0,tab_hide_shengqianzhou:!0,tab_hide_unknown:!0,tab_hide_guobu:!0,tab_hide_double12:!0,tab_hide_fliggy:!0,tab_hide_chuanda:!0,tab_hide_jujia:!0,tab_hide_meishi:!0,tab_hide_shuma:!0,tab_hide_xinpin:!0,tab_hide_yundong:!0,tab_hide_meizhuang:!0,tab_hide_huwai:!0,tab_hide_muying:!0,tab_hide_qiche:!0,tab_hide_yuanchandi:!0,tab_hide_shepin:!0,tab_hide_chaowan:!0,tab_hide_shuangdan:!0,tab_hide_chongwu:!0,mine_hide_coupon_card:!0},I=Object.keys(O),se=new Set(["\u795E\u5E97\u699C","TopPicks","Top Picks","\u6DD8\u91D1\u5E01","\u98DE\u732A\u65C5\u884C","\u7269\u6D41\u4E2D\u5FC3","\u770B\u77ED\u5267","AI\u966A\u4F60\u901B","Bonus","\u77ED\u5267","\u6DD8\u5B9D\u79D2\u6740","\u6DD8\u5B9D\u76F4\u64AD","\u5927\u724C\u8865\u8D34","\u6DD8\u5DE5\u5382","\u82AD\u82AD\u519C\u573A"]),ae=["O1CN01XiFCojoDqHJ2ulb4"];function j(n,t){if(typeof n=="boolean")return n;if(n==null||n==="")return t;let e=String(n).trim().toLowerCase();return e===""||e.startsWith("{{{")?t:e==="true"||e==="1"||e==="yes"||e==="on"?!0:e==="false"||e==="0"||e==="no"||e==="off"?!1:t}function ce(){let n={...O};if(typeof $argument>"u"||$argument===null||$argument==="")return n;if(Array.isArray($argument)){for(let r=0;r<I.length&&r<$argument.length;r++){let s=I[r];n[s]=j($argument[r],O[s])}return n}if(typeof $argument=="object"){for(let r of I)r in $argument&&(n[r]=j($argument[r],O[r]));return n}let t=String($argument).trim();if(!t)return n;if(t.startsWith("[")&&t.endsWith("]")){let r=t.slice(1,-1).split(",");for(let s=0;s<I.length&&s<r.length;s++){let a=I[s];n[a]=j(r[s].trim().replace(/^["']|["']$/g,""),O[a])}return n}let e=t.replace(/^\{|\}$/g,"");for(let r of e.split(/[&,]/)){let s=r.indexOf("=");if(s<=0)continue;let a=r.slice(0,s).trim(),i=r.slice(s+1).trim();try{a=decodeURIComponent(a)}catch{}try{i=decodeURIComponent(i)}catch{}i=i.replace(/^["']|["']$/g,""),a in O&&(n[a]=j(i,O[a]))}return n}function Z(n){let t=JSON.stringify(n),e={"Content-Type":"application/json; charset=utf-8"};v==="Quantumult X"?w({status:"HTTP/1.1 200 OK",headers:e,body:t}):w({response:{status:200,headers:e,body:t}})}function U(n){let t=typeof $request<"u"&&$request&&$request.headers||{};for(let e in t)if(String(e).toLowerCase()===n)return String(t[e]||"");return""}function oe(){try{let n=U("x-region-channel").toUpperCase(),t=U("x-app-i18n").toUpperCase();return n.includes("GLOBAL")||t.includes("GLOBAL")}catch{return!1}}function ue(n){try{return unescape(encodeURIComponent(n)).length}catch{let t=0;for(let e=0;e<n.length;e++){let r=n.charCodeAt(e);r<128?t+=1:r<2048?t+=2:r>=55296&&r<=56319?(t+=4,e++):t+=3}return t}}function A(n,t=1600){let e="";function r(s,a){if(!(!s||a>7||e.length>=t)){if(typeof s=="string")s.length>0&&s.length<240&&(e+=s+" ");else if(Array.isArray(s)){let i=Math.min(s.length,10);for(let c=0;c<i;c++)if(r(s[c],a+1),e.length>=t)return}else if(typeof s=="object"){for(let i in s)if(e+=i+":",r(s[i],a+1),e.length>=t)return}}}return r(n,0),e}function C(n,t){if(!n||t.size===0)return n;if(Array.isArray(n))return n.filter(e=>!(typeof e=="string"&&t.has(e))).map(e=>C(e,t));if(typeof n=="object"){let e={};for(let r in n)t.has(r)||(e[r]=C(n[r],t));return e}return n}function le(n,t){if(!n||typeof n!="object")return!1;let e=String(n.tabId||"").toLowerCase(),r=String(n.text||"").trim();return e==="subscribe"||e==="recommend"||r==="\u5173\u6CE8"||r==="\u63A8\u8350"?!1:e==="eleme"||r.includes("\u95EA\u8D2D")?t.tab_hide_shangou:e==="1000000100073960527"||r.includes("\u8D85\u7EA7\u7ACB\u51CF")?t.tab_hide_chaojilijian:e==="1000000100101101527"||r.includes("\u7701\u94B1\u5468")?t.tab_hide_shengqianzhou:e==="zhengfubutie"||r==="\u56FD\u8865"?t.tab_hide_guobu:r.includes("\u53CC12")||r.includes("\u53CC11")||r.includes("\u5927\u4FC3")||e==="1000000100100614527"?t.tab_hide_double12:e==="fliggy"||r==="\u98DE\u732A"?t.tab_hide_fliggy:e==="pindao_0005"||r==="\u7A7F\u642D"?t.tab_hide_chuanda:e==="pindao_0002"||r==="\u5C45\u5BB6"?t.tab_hide_jujia:e==="pindao_meishi"||r==="\u7F8E\u98DF"?t.tab_hide_meishi:e==="pindao_0010"||r==="\u6570\u7801"?t.tab_hide_shuma:e==="newarrival"||r==="\u65B0\u54C1"?t.tab_hide_xinpin:e==="pindao_0004"||r==="\u8FD0\u52A8"?t.tab_hide_yundong:e==="pindao_0006"||r==="\u7F8E\u5986"?t.tab_hide_meizhuang:e==="pindao_0003"||r==="\u6237\u5916"?t.tab_hide_huwai:e==="pindao_0007"||r==="\u6BCD\u5A74"?t.tab_hide_muying:e==="pindao_car"||r==="\u6C7D\u8F66"?t.tab_hide_qiche:e==="pindao_yuanchandi"||r==="\u539F\u4EA7\u5730"?t.tab_hide_yuanchandi:e==="pindao_luxury"||r==="\u5962\u54C1"?t.tab_hide_shepin:e==="pindao_chaowan"||r==="\u6F6E\u73A9"?t.tab_hide_chaowan:r.includes("\u53CC\u65E6")||r.includes("\u53CC\u65E6\u793C\u9047")?t.tab_hide_shuangdan:e.includes("chongwu")||e.includes("pet")||r==="\u5BA0\u7269"?t.tab_hide_chongwu:t.tab_hide_unknown}function de(n,t){if(!n||!n.content||!n.content.tabs||typeof n.content.tabs!="object")return!1;let e=n.content.tabs,r=Object.keys(e).sort((c,o)=>Number(c)-Number(o)),s=[],a=!1;for(let c of r){let o=e[c];le(o,t)?a=!0:s.push(o)}if(!a)return!1;let i={};for(let c=0;c<s.length;c++)i[String(c)]=s[c];return n.content.tabs=i,!0}function fe(n){if(!n||typeof n!="object")return!1;let t=!1;if(n.content&&n.content.searchText&&typeof n.content.searchText=="object"){let r=n.content.searchText;for(let s in r){let a=r[s];!a||typeof a!="object"||(typeof a.displayText=="string"&&a.displayText.length>0&&(a.displayText="",t=!0),typeof a.searchText=="string"&&a.searchText.length>0&&(a.searchText="",t=!0),typeof a.searchTextConfig=="string"&&a.searchTextConfig.length>2&&(a.searchTextConfig="{}",t=!0))}}function e(r,s){if(!(!r||s>7||typeof r!="object")){if(Array.isArray(r)){for(let a=0;a<r.length;a++)e(r[a],s+1);return}for(let a in r){let i=a.toLowerCase();i==="displaytext"||i==="defaultword"||i==="placeholder"||i==="showtext"||i==="hint"||i==="shadeword"||i==="tagtext"?typeof r[a]=="string"&&r[a].length>0&&(r[a]="",t=!0):typeof r[a]=="object"&&e(r[a],s+1)}}}return e(n,0),t}function pe(n){let t=String(n&&n.template&&n.template.name||"").toLowerCase();return t.includes("homeintl")||t.includes("_intl")}function D(n,t){if(!n||t>14||typeof n!="object")return!1;let e=!1;if(Array.isArray(n)){for(let r=0;r<n.length;r++)D(n[r],t+1)&&(e=!0);return e}for(let r in n){let s=n[r],a=r.toLowerCase();typeof s=="string"?(a==="searchtext"||a==="displaytext")&&s.length>0?(n[r]="",e=!0):a==="searchtextconfig"&&s.length>2&&(n[r]="{}",e=!0):s&&typeof s=="object"&&D(s,t+1)&&(e=!0)}return e}function he(n,t){let e=n&&n.subSection,r=e&&e.tabBar,s=r&&r.item;if(!s||typeof s!="object"||Array.isArray(s))return!1;let a=Object.keys(s).sort((u,l)=>Number(u)-Number(l)),i=[],c=!1;for(let u of a){let l=s[u],p=l&&l.content||{},f=String(p.title||p.selectTitle||""),h=String(p.bizCode||"").toLowerCase(),m=f.includes("\u63A8\u8350")||f.includes("\u5173\u6CE8")||h.includes("tuijian")||h.includes("subscribe"),x=f.includes("\u95EA\u8D2D")||h.includes("eleme");m||x&&!t.tab_hide_shangou||!m&&!x&&!t.tab_hide_unknown?i.push(l):c=!0}if(!c)return!1;let o={};for(let u=0;u<i.length;u++)o[String(u)]=i[u];return r.item=o,!0}function ye(n){let t=n&&n.subSection;if(!t)return!1;let e=!1;t.intl_tuijian&&t.intl_tuijian.subSection&&t.intl_tuijian.subSection.searchBox&&D(t.intl_tuijian.subSection.searchBox,0)&&(e=!0);for(let r in t){if(r==="tabBar")continue;let s=t[r];s&&typeof s=="object"&&s.subSection&&s.subSection.searchBox&&D(s.subSection.searchBox,0)&&(e=!0)}return e}function ne(n){let t=!1;function e(a){return a.smartContent&&typeof a.smartContent=="object"&&typeof a.smartContent.title=="string"?a.smartContent.title:typeof a.title=="string"?a.title:a[0]&&typeof a[0]=="object"&&typeof a[0].title=="string"?a[0].title:""}function r(a){let i=e(a);if(i&&se.has(i))return!0;try{let c=JSON.stringify(a);if(c.length<=8e4){for(let o of ae)if(c.includes(o))return!0}}catch{}return!1}function s(a,i){if(!(!a||typeof a!="object"||i>12)){if(Array.isArray(a)){for(let c=a.length-1;c>=0;c--){let o=a[c];if(o&&typeof o=="object"&&r(o)){a.splice(c,1),t=!0;continue}s(o,i+1)}return}for(let c in a)s(a[c],i+1)}}return s(n,0),t}function me(n,t){if(!n||typeof n!="object")return!1;let e=String(n.sectionBizCode||"").toLowerCase();if(e==="categorytab"||e==="dxsearchbar"||e==="mainandsubseparator")return!1;let r=String(n.template&&n.template.name||"").toLowerCase();if(r.includes("tx_feed_ad")||r.includes("feed_ad")||r.includes("brand_ad")||r.includes("item_common_ip_image")||r.includes("marketing_ip_card")||r.includes("wind_vane")||r.includes("rank_card")||r.includes("billboard")||r.includes("feedback_collection"))return!0;let s=n.args&&typeof n.args=="object"?n.args:null;if(s){let c=String(s.utLogMapEdge&&s.utLogMapEdge.feedsType||"").toUpperCase();if(c==="MARKET_ACTIVITY"||c==="AD_TX_ITEM"||c==="AD_ITEM"||c.startsWith("AD_")||typeof s.pid=="string"&&s.pid.startsWith("mm_"))return!0;if(typeof s.utLogMap=="string"&&s.utLogMap.length>0){let o=s.utLogMap;if(o.includes("ad_bidid")||o.includes("k2brand")||o.includes("quanzhantui_ad")||o.includes("%22x_ad%22%3A%221%22")||o.includes('"x_ad":"1"'))return!0}}if(e.includes("ad_")||e.includes("_ad")||e.includes("brand_banner")||e.includes("marketing_card")||e.includes("rank")||e.includes("billboard")||t.hide_home_icon_bar&&(e.includes("icon_and_miniapp")||e.includes("kingkong")||e.includes("icon_slider"))||e.includes("recommend_gongge")||e.includes("gongge_uone")||e.includes("gongge")||e.includes("zhuhuichang")||e.includes("recommend_zhengshi")||e.includes("huichang")||e.includes("coupon")||e.includes("bottomfloat")||e.includes("poplayer")||e.includes("floatbar"))return!0;let a=e.startsWith("home_")&&e.includes("guess"),i=A(n,a?700:1200);return i.includes("\u70ED\u9500\u699C")&&i.includes("\u597D\u8BC4\u699C")||i.includes("\u4F60\u53EF\u80FD\u559C\u6B22\uFF1A")||i.includes("\u4F60\u53EF\u80FD\u559C\u6B22:")||i.includes("\u5929\u732B\u8D85\u7EA7\u65B0\u54C1")||i.includes("\u8D85\u7EA7\u54C1\u724C\u65E5")?!0:a?!!(i.includes('"x_ad":"1"')||i.includes("TMALL")&&!i.includes("\xA5")&&!i.includes("\uFFE5")&&!i.includes("\u5DF2\u552E")):i.includes("\u5DF2\u552E")||i.includes("\u4EBA\u4ED8\u6B3E")||i.includes("\u4EBA\u6536\u8D27")?!1:!!(i.includes("\u6DD8\u5B9D\u76F4\u64AD")&&(i.includes("\u6DD8\u5B9D\u79D2\u6740")||i.includes("\u767E\u4EBF\u8865\u8D34")||i.includes("\u76F4\u64AD\u6709\u597D\u4EF7"))||i.includes("\u9891\u9053\u4E13\u4EAB\u7EA2\u5305")||i.includes("\u6D88\u8D39\u5238")&&(i.includes("\u53BB\u4F7F\u7528")||i.includes("\u7ACB\u5373\u4F7F\u7528")||i.includes("\u4EC5\u5269")||i.includes("\u5F85\u4F7F\u7528")||i.includes("\u53E0\u52A0"))||i.includes("\u7ACB\u5373\u4F7F\u7528")&&(i.includes("\xA5")||i.includes("\uFFE5"))||i.includes("\u5916\u5356\u7EA2\u5305"))}function ge(n){if(typeof n!="string"||!n.includes("newdetail.taobao.com"))return null;let t=n.match(/(?:[?&])(?:id|itemid|item_id)=(\d+)/i);return t?`https://item.taobao.com/item.htm?id=${t[1]}`:null}function E(n,t){if(!n||t>8||typeof n!="object")return!1;let e=!1;if(Array.isArray(n)){for(let r=0;r<n.length;r++)E(n[r],t+1)&&(e=!0);return e}for(let r in n){let s=n[r];if(typeof s=="string"&&(r==="targetUrl"||r==="url")&&s.includes("newdetail.taobao.com")){let a=ge(s);a&&(n[r]=a,e=!0)}else s&&typeof s=="object"&&E(s,t+1)&&(e=!0)}return e}function J(n){if(!n||typeof n!="object")return!1;let t=!1,e=n.topViewSplashSection;return e&&typeof e=="object"&&(Array.isArray(e.sections)&&e.sections.length>0&&(e.sections=[],t=!0),Array.isArray(e.sectionList)&&e.sectionList.length>0&&(e.sectionList=[],t=!0),e.subSection&&typeof e.subSection=="object"&&Object.keys(e.subSection).length>0&&(e.subSection={},t=!0)),t}function be(n,t,e,r){let s=!1,a=t.includes("newdetail.taobao.com");if(n&&n.data&&n.data.containers&&typeof n.data.containers=="object"){let i=n.data.containers;for(let c in i){let o=i[c];if(!(!o||typeof o!="object")){for(let u of["base","delta"]){let l=o[u];if(!l||typeof l!="object")continue;J(l)&&(s=!0),Array.isArray(l.homePagePopDatas)&&l.homePagePopDatas.length>0&&(l.homePagePopDatas=[],s=!0);for(let f of["popDatas","popData","floatBar","bottomBar","couponFloat","poplayer","overlays"])l[f]&&(delete l[f],s=!0);if(l.ext&&typeof l.ext=="object"){l.ext.hasCouponSectionBizCode&&(delete l.ext.hasCouponSectionBizCode,s=!0);for(let f in l.ext)f.endsWith("BackHomeExtPop")&&l.ext[f]!=="false"&&(l.ext[f]="false",s=!0)}if(r&&l.passParams&&typeof l.passParams=="object"&&l.passParams["tabbar#list"]){let f=l.passParams["tabbar#list"];typeof f=="string"&&f.length>2?(l.passParams["tabbar#list"]="[]",s=!0):Array.isArray(f)&&f.length>0&&(l.passParams["tabbar#list"]=[],s=!0)}if(!Array.isArray(l.sections))continue;let p=[];for(let f=0;f<l.sections.length;f++){let h=l.sections[f],m=String(h&&h.sectionBizCode||"").toLowerCase(),x=r&&pe(h);if(x&&(m==="bigsales"||m.startsWith("bigsales")||m==="newbox"||m.startsWith("newbox"))){s=!0;continue}if(x&&(m.startsWith("icon_convert_slide")||m.includes("icon_slider")||m.includes("slider_icons"))){s=!0;continue}if(m==="categorytab"){de(h,e)&&(s=!0),p.push(h);continue}if(m==="dxsearchbar"||m.includes("searchbar")){fe(h)&&(s=!0),x&&(he(h,e)&&(s=!0),ye(h)&&(s=!0)),p.push(h);continue}if(me(h,e)){s=!0;continue}a&&E(h,0)&&(s=!0),p.push(h)}l.sections=p}if(J(o)&&(s=!0),o.ext&&typeof o.ext=="object")for(let u of["pop","pops","popData","floatBar","bottomBar","couponFloat","poplayer","overlays"])o.ext[u]&&(delete o.ext[u],s=!0)}}}if(n&&n.data&&typeof n.data=="object"){J(n.data)&&(s=!0);for(let i of["pop","pops","popData","floatBar","bottomBar","couponFloat","poplayer","overlays"])n.data[i]&&(delete n.data[i],s=!0)}return r&&ne(n)&&(s=!0),s}function q(n,t){if(!n)return!1;let e=String(n).toLowerCase();return e.includes("gameepoch")||e==="gamemodule"||t.mine_hide_coupon_card&&e.includes("couponcard")||e.includes("basementtip")||e.includes("recommend")||e.includes("guessyoulike")||e.includes("community")}function H(n,t){if(!n||t>6||typeof n!="object")return!1;let e=!1;if(Array.isArray(n)){for(let r=0;r<n.length;r++)H(n[r],t+1)&&(e=!0);return e}for(let r of Object.keys(n)){let s=r.toLowerCase();s==="guidebars"||s==="topguide"||s==="bottomguide"||s==="guidebar"||s==="noticebar"?Array.isArray(n[r])&&n[r].length>0?(n[r]=[],e=!0):n[r]&&!Array.isArray(n[r])&&(delete n[r],e=!0):typeof n[r]=="object"&&H(n[r],t+1)&&(e=!0)}return e}function _e(n,t,e){if(!n||!n.data||typeof n.data!="object")return!1;let r=!1,s=n.data;if(s.pagebackContext&&Array.isArray(s.pagebackContext.components)){let a=s.pagebackContext.components.length;s.pagebackContext.components=s.pagebackContext.components.filter(i=>!q(i,t)),s.pagebackContext.components.length!==a&&(r=!0)}if(Array.isArray(s.hierarchy)){let a=[];for(let i=0;i<s.hierarchy.length;i++){let c=s.hierarchy[i];if(Array.isArray(c)){let o=c.filter(u=>{let l=typeof u=="string"?u:u&&(u.moduleName||u.name)||"";return!q(l,t)});o.length!==c.length&&(r=!0),o.length>0&&a.push(o)}else{let o=typeof c=="string"?c:c&&(c.moduleName||c.name)||"";q(o,t)?r=!0:a.push(c)}}a.length!==s.hierarchy.length&&(r=!0),s.hierarchy=a}if(s.hierarchyData&&typeof s.hierarchyData=="object"){let a=s.hierarchyData;if(a.basementTip&&a.basementTip.fields&&a.basementTip.fields.nativeBasementData){let i=a.basementTip.fields.nativeBasementData;Array.isArray(i.dataList)&&i.dataList.length>0&&(i.dataList=[],r=!0)}for(let i of Object.keys(a)){let c=i.toLowerCase(),o=a[i];if(!t.mine_hide_coupon_card&&c.includes("couponcard"))continue;if(e&&(c.startsWith("promotioncardmodule")||c.startsWith("appmodule"))){delete a[i],r=!0;continue}if(q(i,t)){delete a[i],r=!0;continue}if((c==="headermodule"||c.includes("benefitmodule"))&&o&&o.fields&&typeof o.fields=="object"){H(o.fields,0)&&(r=!0);continue}let u=A(o,900);u.includes("\u6211\u7684\u8BA2\u5355")||u.includes("\u5F85\u4ED8\u6B3E")||u.includes("\u5F85\u6536\u8D27")||u.includes("\u5FEB\u9012")&&u.includes("\u6536\u85CF")&&u.includes("\u8DB3\u8FF9")||(u.includes("\u6E38\u620F\u4E2D\u5FC3")||u.includes("\u8BD5\u7528\u9886\u53D6")||u.includes("\u5929\u5929\u9886\u73B0\u91D1")||u.includes("\u82AD\u82AD\u519C\u573A")||u.includes("\u6210\u5C31\u4E2D\u5FC3")||t.mine_hide_coupon_card&&(u.includes("\u9886\u5238\u4E2D\u5FC3")||u.includes("\u5E97\u94FA\u4F18\u60E0\u5238")||u.includes("\u767E\u4EBF\u8865\u8D34\u7EA2\u5305")||u.includes("\u53BB\u9886\u53D6"))||u.includes("\u731C\u4F60\u559C\u6B22")||u.includes("\u793E\u533A\u5E7F\u573A"))&&(delete a[i],r=!0)}}if(s.global&&typeof s.global=="object")for(let a of["secScreen","secondFloor","basement","basementConfig","recommend"])s.global[a]&&(delete s.global[a],r=!0);if(s.data&&typeof s.data=="object"){let a=new Set;for(let i in s.data){let c=i.toLowerCase();if(c.includes("order")||c.includes("header")||c.includes("user")||c.includes("tool")||!t.mine_hide_coupon_card&&c.includes("couponcard"))continue;if(e&&(c.startsWith("promotioncardmodule")||c.startsWith("appmodule"))){delete s.data[i],a.add(i),r=!0;continue}let o=A(s.data[i],700);(q(i,t)||o.includes("\u6E38\u620F\u4E2D\u5FC3")||o.includes("\u8BD5\u7528\u9886\u53D6")||o.includes("\u82AD\u82AD\u519C\u573A")||t.mine_hide_coupon_card&&(o.includes("\u9886\u5238\u4E2D\u5FC3")||o.includes("\u5E97\u94FA\u4F18\u60E0\u5238")||o.includes("\u767E\u4EBF\u8865\u8D34\u7EA2\u5305"))||o.includes("\u6D88\u8D39\u5238\u5F85\u4F7F\u7528")||o.includes("\u731C\u4F60\u559C\u6B22")||o.includes("\u793E\u533A\u5E7F\u573A"))&&(delete s.data[i],a.add(i),r=!0)}a.size>0&&s.hierarchy&&s.hierarchy.structure&&(s.hierarchy.structure=C(s.hierarchy.structure,a))}return e&&ne(n)&&(r=!0),r}function ke(n){if(!n||!n.data||typeof n.data!="object")return!1;let t=!1,e=n.data;if(e.global&&e.global.controlParas&&typeof e.global.controlParas=="object"){let s=e.global.controlParas;s.recomm&&s.recomm.num!==0&&(s.recomm.num=0,t=!0),s.itemRecommendUrl&&(s.itemRecommendUrl="",t=!0)}let r=e.data&&typeof e.data=="object"?e.data:null;if(r){let s=new Set;for(let a in r){let i=a.toLowerCase();if(i.startsWith("item_")||i.startsWith("shop_")||i.startsWith("submit")||i.startsWith("header")||i.startsWith("tab")||i.startsWith("footer")||i.startsWith("bundle")||i.startsWith("group"))continue;let c=A(r[a],700);if(i.includes("banner")||i.includes("coupon")||i.includes("notice")||i.includes("tip")||i.includes("recommend")||i.includes("guess")||c.includes("\u5238\u5F85\u9886\u53D6")||c.includes("\u5BB6\u7535\u6570\u7801\u5238")||c.includes("\u9886")&&c.includes("\u5143")&&c.includes("\u5238")){if(c.includes("\u7ED3\u7B97")||c.includes("\u5168\u9009")||c.includes("\u5408\u8BA1")||c.includes("\u8D2D\u7269\u8F66\u7ADF\u7136\u662F\u7A7A\u7684"))continue;delete r[a],s.add(a),t=!0}}s.size>0&&e.hierarchy&&e.hierarchy.structure&&(e.hierarchy.structure=C(e.hierarchy.structure,s))}return t}function ee(n){if(!n||typeof n!="object")return!1;let t=!1;if(n.global&&n.global.data&&typeof n.global.data=="object"){let e=n.global.data;if("detail3FloatView"in e&&(delete e.detail3FloatView,t=!0),e.skuV3Data&&typeof e.skuV3Data=="object"&&e.skuV3Data.data&&typeof e.skuV3Data.data=="object"){let r=e.skuV3Data,s=r.data,a=new Set;for(let i of Object.keys(s)){let c=i.toLowerCase(),o=String(s[i]&&s[i].type||"").toLowerCase();(c==="skunewusp"||c==="usp"||c==="uspcard"||c==="retrievebubble"||o.includes("carousel_overlay")||o.includes("newbuy_carousel")||o.includes("close_retention_bubble"))&&(delete s[i],a.add(i),t=!0)}a.size>0&&r.hierarchy&&r.hierarchy.structure&&(r.hierarchy.structure=C(r.hierarchy.structure,a))}}if(n.data&&typeof n.data=="object"){let e=n.data,r=e.detail4GoodsTag;if(r&&r.fields&&Array.isArray(r.fields.tags)){let a=r.fields.tags.length;r.fields.tags=r.fields.tags.filter(i=>!i||typeof i!="object"?!0:!(i.type==="itemAddCartPopulation"||i.actionParams&&i.actionParams.selectData&&i.actionParams.selectData.exParams&&i.actionParams.selectData.exParams.bizChannel==="DetailSP")),r.fields.tags.length!==a&&(t=!0)}let s=new Set;for(let a of Object.keys(e)){let i=a.toLowerCase(),c=String(e[a]&&e[a].type||"").toLowerCase();(i==="skunewusp"||i==="detail3floatview"||c.includes("carousel_overlay"))&&(delete e[a],s.add(a),t=!0)}s.size>0&&n.hierarchy&&n.hierarchy.structure&&(n.hierarchy.structure=C(n.hierarchy.structure,s))}return t}function te(n){if(!n||!n.data||typeof n.data!="object")return!1;let t=!1;if(Array.isArray(n.data.apiStack))for(let e=0;e<n.data.apiStack.length;e++){let r=n.data.apiStack[e];r&&r.data&&ee(r.data)&&(t=!0)}return ee(n.data)&&(t=!0),t}function Ae(n){if(!n||!n.data||typeof n.data!="object")return!1;let t=!1,e=n.data,r=e.data&&typeof e.data=="object"?e.data:null;if(r){let s=new Set;for(let a of Object.keys(r)){let i=a.toLowerCase();if(i.startsWith("item_")||i.startsWith("shop_")||i.startsWith("submit")||i.startsWith("payment")||i.startsWith("address")||i.startsWith("delivery")||i.startsWith("sku"))continue;let c=String(r[a]&&r[a].type||"").toLowerCase();(i==="uspcard"||i==="usp"||i==="skunewusp"||i==="retrievebubble"||i==="conditionsalecard"||i.includes("conditionsalecard")||i.includes("buyoneitemswindow")||i.includes("buyonebusiness")||i.includes("tiesale")||i.includes("shunshoumai")||c.includes("newbuy_carousel")||c.includes("sku_v3_carousel_overlay")||c.includes("close_retention_bubble")||c.includes("tie_sale")||c.includes("buyone")||c.includes("usp")||c.includes("retention"))&&(delete r[a],s.add(a),t=!0)}s.size>0&&e.hierarchy&&e.hierarchy.structure&&(e.hierarchy.structure=C(e.hierarchy.structure,s))}return t}function V(n,t){if(!n||t>7||typeof n!="object")return!1;let e=!1;if(Array.isArray(n)){for(let r=0;r<n.length;r++)V(n[r],t+1)&&(e=!0);return e}typeof n.searchText=="string"&&typeof n.showText=="string"&&n.showText.length>0&&(n.searchText="",n.showText="",e=!0);for(let r in n)n[r]&&typeof n[r]=="object"&&V(n[r],t+1)&&(e=!0);return e}function Se(n){if(!n||!n.data||typeof n.data!="object")return!1;let t=!1,e=n.data,r=e.data&&typeof e.data=="object"?e.data:null;if(r){let s=new Set;for(let a of Object.keys(r)){let i=a.toLowerCase();if(i.includes("search")||i.includes("header")){V(r[a],0)&&(t=!0);continue}if(i==="miniapp_xsd_kingkong_new"||i.includes("kingkong")||i.includes("filter")||i.includes("tab"))continue;if(i==="frontend_float_template"||i==="miniapp_xsd_super_subsidy_new"||i==="channel_banner_scene"||i.includes("float_template")||i.includes("super_subsidy")||i.includes("lowprice")||i.includes("low_price")||i.includes("popup")||i.includes("pop_banner")||i.includes("banner")&&!i.includes("shop")){delete r[a],s.add(a),t=!0;continue}if(i.includes("shop_list")&&r[a]&&r[a].fields&&typeof r[a].fields=="object"){let o=r[a].fields;for(let u of["list","items"]){if(!Array.isArray(o[u]))continue;let l=o[u].length;o[u]=o[u].filter(p=>{let f=A(p,700);if(f.includes("\u5929\u5929\u62BD15\u5143")||f.includes("\u514D\u5355\u7EA2\u5305")||f.includes("\u8003\u8BD5\u5B63")||f.includes("\u8D85\u4F4E\u4EF7\u7CBE\u9009"))return!1;let h=String(p&&p.bizCode||"").toLowerCase();if(h==="banner"||h.includes("recommend_banner"))return!1;let m=p&&p.fields&&p.fields.contentList;if(Array.isArray(m)){for(let L of m)if(L&&L.feedbackDTO&&String(L.feedbackDTO.spaceCode||"").toUpperCase()==="ALSC_ELEINDEX_RECOMMEND_BANNER")return!1}let x=p&&p.Self;if(Array.isArray(x)){let L=!1,X=!1;for(let K of x){let W=String(K&&K.bizCode||"").toLowerCase();W==="banner"&&(L=!0),(W.includes("shop")||W.includes("coupon")||W.includes("cell"))&&(X=!0)}if(L&&!X)return!1}return!0}),o[u].length!==l&&(t=!0)}continue}let c=A(r[a],700);c.includes("\u8D77\u9001")&&c.includes("\u6708\u552E")||(c.includes("\u4ECA\u65E5\u514D\u5355")||c.includes("\u5929\u5929\u62BD15\u5143")||c.includes("\u514D\u5355\u7EA2\u5305")||c.includes("\u8D85\u4F4E\u4EF7\u7CBE\u9009")||c.includes("\u6362\u5B63\u611F\u5192")||c.includes("\u6D41\u611F\u53D1\u70E7")||c.includes("\u9886\u6D41\u611F\u5B88\u62A4\u5238")||c.includes("\u7206\u54C1\u56E2")&&c.includes("\u514D\u51D1\u5355"))&&(delete r[a],s.add(a),t=!0)}s.size>0&&e.hierarchy&&e.hierarchy.structure&&(e.hierarchy.structure=C(e.hierarchy.structure,s))}if(Array.isArray(e.sections)){let s=e.sections.length;e.sections=e.sections.filter(a=>{let i=A(a,600);return i.includes("\u8D77\u9001")&&i.includes("\u6708\u552E")?!0:!(i.includes("\u4ECA\u65E5\u514D\u5355")||i.includes("\u5929\u5929\u62BD15\u5143")||i.includes("\u514D\u5355\u7EA2\u5305")||i.includes("\u8D85\u4F4E\u4EF7\u7CBE\u9009")||i.includes("\u6362\u5B63\u611F\u5192")||i.includes("\u6D41\u611F\u53D1\u70E7")||i.includes("\u7206\u54C1\u56E2")&&i.includes("\u514D\u51D1\u5355"))}),e.sections.length!==s&&(t=!0)}return t}function xe(n){if(!n||!n.data||typeof n.data!="object")return!1;let t=!1,e=n.data;if(Array.isArray(e.model)){let r=e.model.length;e.model=e.model.filter(s=>{if(!s||typeof s!="object")return!0;let a=String(s.name||""),i=String(s.description||""),c=String(s.oriId||""),o=String(s.bizType||"");return!(c==="1770349410617"||o==="20441"||a.includes("AI\u8D2D\u7269\u52A9\u624B")||a.includes("AI\u52A9\u624B")||i.includes("\u5343\u95EEAgent"))}),e.model.length!==r&&(t=!0)}if(Array.isArray(e.dataProtocols)){let r=e.dataProtocols.length;e.dataProtocols=e.dataProtocols.filter(s=>{let a=A(s,600);return!(a.includes("1770349410617")||a.includes("20441")||a.includes("AI\u8D2D\u7269\u52A9\u624B")||a.includes("AI\u52A9\u624B"))}),e.dataProtocols.length!==r&&(t=!0)}if(e.serverStatus&&typeof e.serverStatus.platformCrowdConfig=="string")try{let r=JSON.parse(e.serverStatus.platformCrowdConfig);if(r&&Array.isArray(r.skeleton)){let s=r.skeleton.length;r.skeleton=r.skeleton.filter(a=>{let i=A(a,400);return!(i.includes("AI\u52A9\u624B")||i.includes("AI\u8D2D\u7269\u52A9\u624B")||i.includes("20441"))}),r.skeleton.length!==s&&(e.serverStatus.platformCrowdConfig=JSON.stringify(r),t=!0)}}catch{}return t}function we(n){let t=n&&n.data;if(!t||typeof t!="object")return!1;if(t.picUrl="",t.iconStreams="[]",t.topRight={},t.recReason="",t.recReasonPic="",t.displayVideoIcon="false",t.liveAnimation="false",t.live="false",t.admissibleTriggers=[],Array.isArray(t.topTabConfigs))for(let e of t.topTabConfigs)e&&e.options&&e.options.badge&&(e.options.badge={});return!0}function Ce(n){let t=n&&n.data;if(!t||typeof t!="object")return!1;let e=!1;return t.schemeMapCache&&typeof t.schemeMapCache=="object"&&Object.keys(t.schemeMapCache).length>0&&(t.schemeMapCache={},e=!0),Array.isArray(t.globalPriority)&&t.globalPriority.length>0&&(t.globalPriority=[],e=!0),t.policies&&typeof t.policies=="object"&&Object.keys(t.policies).length>0&&(t.policies={},e=!0),e}function G(n,t,e){let r=n.includes(`\r
`)?`\r
`:`
`,s=r+r,a=n.split(s),i=!1,c=-1;for(let o=0;o<a.length;o++){let u=a[o];if(!u)continue;if(u.includes("event: trailer")||u.includes("event:trailer")){c=o;continue}let l=u.split(r);for(let p=0;p<l.length;p++)if(l[p].startsWith("data:")){let f=l[p].slice(5).trim();if(f.startsWith("{")){if(e&&!e(f))continue;try{let h=JSON.parse(f);t(h)&&(l[p]="data: "+JSON.stringify(h),i=!0)}catch{}}}a[o]=l.join(r)}if(!i)return null;if(c>=0){let o=a.slice(0,c).join(s)+s,u=ue(o),l=a[c].split(r);for(let p=0;p<l.length;p++)if(l[p].startsWith("data:")){let f=l[p].slice(5).trim();try{let h=JSON.parse(f);h&&typeof h["x-bin-length"]<"u"&&(h["x-bin-length"]=String(u),l[p]="data: "+JSON.stringify(h))}catch{}}a[c]=l.join(r)}return a.join(s)}function Le(n){if(n.includes("mtop.relationrecommend.newfacerecommend.recommend")){let e=typeof $request<"u"&&typeof $request.body=="string"?$request.body:"";try{e.includes("%")&&(e=decodeURIComponent(e))}catch{}let r=e.match(/recommend_(?:orderlist|orderdetail|pay_success|collection|cart|my_taobao|waitpay)[a-z0-9_]*/gi);if(r&&r.length>0){let s={},a=new Set;for(let i of r)a.has(i)||(a.add(i),s[i]={base:{sections:[],pageParams:{isLastPage:"y"}}});return Z({api:"mtop.relationrecommend.newfacerecommend.recommend",data:{containers:s},ret:["SUCCESS::\u8C03\u7528\u6210\u529F"],v:"1.0"}),!0}}return n.includes("poplayer.template.alibaba.com")||n.includes("mtop.taobao.wireless.home.splash.awesome.get")||n.includes("mtop.taobao.homepage.miniapp.secondfloor.getconfig")||n.includes("mtop.taobao.auge.delivery.private.popup.control")||n.includes("mtop.taobao.social.pop.get")||n.includes("mtop.taobao.detail.assistant.float.get")||n.includes("mtop.taobao.wireless.home.pop.fatigue.record")||n.includes("mtop.alsc.upp.tbet.")||n.includes("mtop.cainiao.pickup.")||n.includes("mtop.cnmd.")||n.includes("mtop.cnt.reply.taouser.expose.mreply")||n.includes("mtop.cainiao.nbnetflow.reply.taouser.expose.mreply")||n.includes("mtop.com.cainiao.pickup.user.queryusergrowthadvertise")?(Z({}),!0):!1}function Te(n,t,e,r){let s=i=>{try{let c=JSON.parse(t);return i(c)?JSON.stringify(c):null}catch{return null}},a=t.startsWith("id:")||t.includes(`
event:`)||t.includes(`\r
event:`);if(n.includes("mtop.taobao.wireless.home.awesome.recommend"))return s(i=>{if(!i||!i.data||!i.data.containers||typeof i.data.containers!="object")return!1;let c=!1;for(let o in i.data.containers){let u=o.toLowerCase();if(u.includes("cart")||u.includes("orderlist")||u.includes("orderdetail")||u.includes("pay_success")||u.includes("collection")||u.includes("my_taobao")||u.includes("waitpay")||u.includes("order")){let l=i.data.containers[o];l&&l.base&&(l.base.sections=[],l.base.pageParams&&(l.base.pageParams.isLastPage="y"),c=!0),l&&l.delta&&(l.delta.sections=[],c=!0)}}return c});if(n.includes("mtop.taobao.wireless.home.")||n.includes("newface.awesome")||n.includes("newface.stream")){let i=c=>be(c,t,e,r);return a?G(t,i):s(i)}if(n.includes("mtop.taobao.reborn.mclaren")||n.includes("mtop.taobao.mclaren.menue")||n.includes("mtop.taobao.volvo.mytaobao")){let i=c=>_e(c,e,r);return a?G(t,i):s(i)}if(n.includes("mtop.guge.guangguang.redpoint"))return s(we);if(n.includes("mtop.taobao.upp.service.gateway")||n.includes("mtop.taobao.mp.ucp.forward.gateway"))return s(Ce);if(n.includes("mtop.taobao.regera.searchbar.get"))return s(i=>i&&i.data&&i.data.searchBox?D(i.data.searchBox,0):!1);if(n.includes("mtop.trade.query.bag")||n.includes("mtop.trade.update.bag"))return s(ke);if(n.includes("mtop.relationrecommend.newfacerecommend.recommend"))return t.includes("recommend_orderlist")||t.includes("recommend_orderdetail")||t.includes("recommend_pay_success")||t.includes("recommend_collection")||t.includes("recommend_cart")||t.includes("recommend_my_taobao")||t.includes("recommend_waitpay")||t.includes("recommend_order")?s(i=>{if(!i||!i.data||!i.data.containers||typeof i.data.containers!="object")return!1;let c=!1;for(let o of Object.keys(i.data.containers)){let u=o.toLowerCase();if(u.includes("orderlist")||u.includes("orderdetail")||u.includes("pay_success")||u.includes("collection")||u.includes("cart")||u.includes("my_taobao")||u.includes("waitpay")||u.includes("order")){let l=i.data.containers[o];l&&l.base&&(l.base.sections=[],l.base.pageParams&&(l.base.pageParams.isLastPage="y"),c=!0),l&&l.delta&&(l.delta.sections=[],c=!0)}}return c}):t.includes("newdetail.taobao.com")||t.includes("\u4F60\u53EF\u80FD\u559C\u6B22")?s(i=>{let c=E(i,0);if(i&&i.data&&i.data.containers&&typeof i.data.containers=="object")for(let o in i.data.containers){let u=i.data.containers[o];if(u){for(let l of["base","delta"])if(u[l]&&Array.isArray(u[l].sections)){let p=u[l].sections.length;u[l].sections=u[l].sections.filter(f=>{let h=A(f,600);return!(h.includes("\u4F60\u53EF\u80FD\u559C\u6B22\uFF1A")||h.includes("\u4F60\u53EF\u80FD\u559C\u6B22:"))}),u[l].sections.length!==p&&(c=!0)}}}return c}):null;if(n.includes("mtop.relationrecommend.wirelessrecommend.recommend/2.0/"))return t.includes("hintq_rolling")?s(i=>i&&i.data&&i.data.result&&i.data.result.result&&Array.isArray(i.data.result.result.hintq_rolling)&&i.data.result.result.hintq_rolling.length>0?(i.data.result.result.hintq_rolling=[],!0):!1):null;if(n.includes("mtop.relationrecommend.wirelessrecommend.recommend/1.0/"))return t.includes("searchdoor")?s(i=>{if(!i||!i.data||!Array.isArray(i.data.result))return!1;let c=!1;for(let o of i.data.result)if(o&&Array.isArray(o.searchdoor)){let u=o.searchdoor.length;o.searchdoor=o.searchdoor.filter(l=>String(l&&l.tItemType||"").toLowerCase().includes("history")),o.searchdoor.length!==u&&(c=!0)}return c}):t.includes("\u770B\u4E86\u53C8\u770B")?s(i=>!i||!i.data||typeof i.data!="object"?!1:(i.data.result=[],i.data.data={},!0)):null;if(n.includes("mtop.taobao.detail.data.get")){let i=c=>c.includes("detail3FloatView")||c.includes('"bizChannel":"DetailSP"')||c.includes('"type":"itemAddCartPopulation"')||c.includes("skuNewUsp")||c.includes("carousel_overlay")||c.includes("close_retention_bubble");return i(t)?a?G(t,te,i):s(te):null}return n.includes("mtop.taobao.newbuy.data.adjust")||n.includes("mtop.taobao.newbuy.data.build")||n.includes("mtop.trade.order.build")?s(Ae):n.includes("waimai-guide.ele.me/gw/mtop.alsc.")?s(Se):n.includes("mtop.taobao.bentley.plugin.account.batch")||n.includes("mtop.taobao.wireless.amp.imba.sync.rebase")||n.includes("mtop.taobao.alimp.bentley.msg.deliver")?s(xe):n.includes("mtop.taobao.shot.resources.load")?!t.includes("newAdvertisingSlot")&&!t.includes("\u8D2D\u7269\u6E05\u5355")&&!t.includes("\u8D62666\u5143\u7EA2\u5305")?null:s(i=>{if(!i||!i.data||!i.data.value||typeof i.data.value!="object")return!1;let c=!1;for(let o of Object.keys(i.data.value)){let u=i.data.value[o];if(!(!u||!Array.isArray(u.subContainerList)))for(let l of u.subContainerList){if(!l||!Array.isArray(l.resourceList))continue;let p=l.resourceList.length;l.resourceList=l.resourceList.filter(f=>{if(!f||typeof f!="object")return!0;if(f.componentCode==="newAdvertisingSlot")return!1;let h=A(f,400);return!(h.includes("\u8D2D\u7269\u6E05\u5355")||h.includes("\u8D62666\u5143\u7EA2\u5305"))}),l.resourceList.length!==p&&(c=!0)}}return c}):n.includes("mtop.trade.receipt.rendersimplepaysuccess")?s(i=>{if(!i||!i.data||typeof i.data!="object")return!1;if(i.data.recommend&&typeof i.data.recommend=="object"){let c=i.data.recommend,o=typeof c.shield=="string"?"true":!0,u=!1;return c.shield!==o&&(c.shield=o,u=!0),c.params&&typeof c.params=="object"&&Object.keys(c.params).length>0&&(c.params={},u=!0),u}return!1}):null}(function(){try{let t=typeof $request<"u"&&$request&&$request.url?String($request.url):"";if(!t){w({});return}let e=t.toLowerCase();if(typeof $response>"u"||!$response){Le(e)||w({});return}let r=$response.body;if(!r||typeof r!="string"){w({});return}let s=ce(),a=Te(e,r,s,oe());w(a!==null?{body:a}:{})}catch(t){b.error(t),w({})}})();})();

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
        const sessionId = raw => {
            if (typeof raw === 'number' && Number.isFinite(raw))
                return raw;
            if (typeof raw !== 'string' || !raw)
                return undefined;
            if (/^\d+$/.test(raw)) {
                const n = Number(raw);
                if (Number.isSafeInteger(n))
                    return n;
            }
            let h = 2166136261;
            for (let i = 0; i < raw.length; i++) {
                h ^= raw.charCodeAt(i);
                h = Math.imul(h, 16777619);
            }
            return h >>> 0;
        };
        ;
        if (requestRole && false && true && !own(result, 'id') && host.request && (typeof host.request.sessionIndex === 'number' || typeof host.request.sessionIndex === 'string')) {
            result.id = String(host.request.sessionIndex);
        }
        const nativeHeaders = value.headers;
        if (nativeHeaders !== undefined)
            result.headers = headerView(nativeHeaders);
        if (!requestRole)
            trailerView(result, "h2_trailers", null, config.phase === 'response' && true);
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
    const finish = (...args) => { completed = true; return host.done(...args); };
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
        if (!synthetic && config.phase === 'response' && false) {
            delete out.body;
            delete out.bodyBytes;
        }
        if (!synthetic && config.phase === 'response' && own(out, 'headers') && !own(out, 'body') && !own(out, 'bodyBytes') && true) {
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
            return value === undefined ? finish() : finish(value);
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
        const promiseBytes = style === 'promise' && own(input, 'bodyBytes') ? input.bodyBytes : undefined;
        const requestBody = promiseBytes !== undefined ? promiseBytes : (own(input, 'body') ? input.body : undefined);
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
                const rawBytes = own(r, 'bodyBytes') ? r.bodyBytes : undefined;
                return callback(null, { status: status(r.statusCode), headers: headers(r.headers || {}) }, input && input['binary-mode'] && rawBytes !== undefined ? bytes(rawBytes) : r.body);
            }, e => callback(e && e.error || e, undefined, undefined));
        };
    const nativeStore = host.prefs;
    const storageKey = key => {
        if (key === undefined) {
            const name = "Taobao.js";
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
        const coerce = v => (v === undefined || v === null ? '' : String(v));
        const t = coerce(title), s = coerce(subtitle), b = coerce(body);
        return Object.keys(mapped).length ? post(t, s, b, mapped) : post(t, s, b);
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
    const script = Object.assign({}, host.script, { name: "Taobao.js" });
    if (script && script.startTime !== undefined) {
        const t = script.startTime;
        script.startTime = t instanceof Date ? t : new Date(t * 1000);
    }
    const environment = Object.assign({}, host.environment);
    ;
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
    try{if(typeof console!=='undefined'&&typeof console.log==='function')console.log('[CONV] HTTP script failed; '+(attempted?'completion already submitted':'passing through unchanged')+': '+(error&&typeof error==='object'&&'stack'in error&&error.stack?error.stack:error&&typeof error==='object'&&'message'in error&&error.message?error.message:String(error)));}catch{}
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
