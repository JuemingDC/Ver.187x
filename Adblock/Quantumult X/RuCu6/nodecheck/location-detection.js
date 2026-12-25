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
})((undefined),{TextDecoder:typeof TextDecoder==='undefined'?undefined:TextDecoder}),response:typeof $response==='undefined'?undefined:$response,done:$done,http:typeof $httpClient==='undefined'?undefined:$httpClient,task:typeof $task==='undefined'?undefined:$task,environment:typeof $environment==='undefined'?undefined:$environment,global:globalThis};
const __rtContexts={"task":{"qx":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"statusCode","responseTrailers":null,"scriptStartTime":"absent","binaryField":"bodyBytes","store":{"style":"prefs","read":"valueForKey","write":"setValueForKey","remove":"removeValueForKey","undefinedDeletes":false},"http":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"notification":{"root":"$notify","open":"open-url","media":"media-url","action":null,"openAction":null,"stringLink":false,"delay":false},"completion":{"statusEncoding":"line","synthetic":"flat"},"argument":"absent"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"to":"qx"},"surge":{"apiPlan":{"source":{"responseStatus":"status","responseTrailers":"h2_trailers","scriptStartTime":"date","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":true},"http":{"responseTrailers":"h2_trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"node","timeoutMs":1,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":true}},"notification":{"root":"$notification.post","open":"openUrl","media":"mediaUrl","action":null,"openAction":null,"stringLink":true,"delay":true},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"typed"},"target":{"responseStatus":"status","responseTrailers":"trailers","scriptStartTime":"epoch-seconds","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":false},"http":{"responseTrailers":"trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"policy","timeoutMs":1000,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":false}},"notification":{"root":"$notification.post","open":"url","media":"media-url","action":"action","openAction":"open-url","stringLink":false,"delay":false},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"string"},"qxHttp":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"methods":["get","post","put","delete","head","options","patch"]},"to":"surge"}}},__rtConfig=__rtContexts[__rtHost.request===undefined&&__rtHost.response===undefined?'task':(__rtHost.response===undefined?'request':'response')]?.[__rtTarget];
if(!__rtConfig)throw new Error('Unregistered HTTP source/target declaration');


const __rtRunSource=(0,function(__rtScope){return(function($environment,$httpClient,$done){
/* WayX: author source */
/* 测试 api
 * 地理位置查询
 * 感谢并修改自https://raw.githubusercontent.com/KOP-XIAO/QuantumultX/master/Scripts/geo_location.js
 * 脚本功能：检查节点的地理位置
 * 原作者：XIAO_KOP
 */

// $environment.params with input params
console.log($environment.params);
var url = "http://ip-api.com/json/";

/**
 * build 411 版本后 添加$environment.params.nodeInfo对象，表示简单的节点信息
 * 注意：由于安全限制，nodeInfo对象中仅有一下信息
 {
    address = "example.com";
    name = "节点名称";
    port = 12443;
    tls = 1;
    type = Vmess;
}
 */
var inputParams = $environment.params;
var nodeName = inputParams.node;

/**
 * node: Specify network activity on this node
 */
var requestParams = {
  url: url,
  node: nodeName
};

var message = "";
const paras = ["query", "as", "org", "isp", "countryCode", "city", "lon", "lat"];
const paran = ["远端IP地址", "远端IP ASN", "ASN所属机构", "远端ISP", "远端IP地区", "远端IP城市", "远端经度", "远端纬度"];

$httpClient.get(requestParams, (error, response, data) => {
  if (error) {
    message = "</br></br>🔴 查询超时";
    message =
      `<p style="text-align: center; font-family: -apple-system; font-size: large; font-weight: bold;">` + message + `</p>`;
    $done({ title: "  地理位置查询", htmlMessage: message });
  } else {
    console.log(data);
    message = data ? json2info(data, paras) : "";
    $done({ title: "  地理位置查询", htmlMessage: message });
  }
});

function json2info(cnt, paras) {
  var res = "-------------------------------";
  cnt = JSON.parse(cnt);
  console.log(cnt);
  for (i = 0; i < paras.length; i++) {
    cnt[paras[i]] =
      paras[i] == "countryCode" ? cnt[paras[i]] + " ⟦" + flags.get(cnt[paras[i]].toUpperCase()) + "⟧" : cnt[paras[i]];
    res = cnt[paras[i]]
      ? res +
        "</br><b>" +
        "<font  color=>" +
        paran[i] +
        "</font> : " +
        "</b>" +
        "<font  color=>" +
        cnt[paras[i]] +
        "</font></br>"
      : res;
  }
  res =
    res +
    "-------------------------------" +
    "</br>" +
    "<font color=#6959CD>" +
    "<b>节点</b> ➟ " +
    $environment.params.node +
    "</font>";
  res = `<p style="text-align: center; font-family: -apple-system; font-size: large; font-weight: thin">` + res + `</p>`;
  return res;
}

var flags = new Map([
  ["AC", "🇦🇨"],
  ["AE", "🇦🇪"],
  ["AF", "🇦🇫"],
  ["AI", "🇦🇮"],
  ["AL", "🇦🇱"],
  ["AM", "🇦🇲"],
  ["AQ", "🇦🇶"],
  ["AR", "🇦🇷"],
  ["AS", "🇦🇸"],
  ["AT", "🇦🇹"],
  ["AU", "🇦🇺"],
  ["AW", "🇦🇼"],
  ["AX", "🇦🇽"],
  ["AZ", "🇦🇿"],
  ["BA", "🇧🇦"],
  ["BB", "🇧🇧"],
  ["BD", "🇧🇩"],
  ["BE", "🇧🇪"],
  ["BF", "🇧🇫"],
  ["BG", "🇧🇬"],
  ["BH", "🇧🇭"],
  ["BI", "🇧🇮"],
  ["BJ", "🇧🇯"],
  ["BM", "🇧🇲"],
  ["BN", "🇧🇳"],
  ["BO", "🇧🇴"],
  ["BR", "🇧🇷"],
  ["BS", "🇧🇸"],
  ["BT", "🇧🇹"],
  ["BV", "🇧🇻"],
  ["BW", "🇧🇼"],
  ["BY", "🇧🇾"],
  ["BZ", "🇧🇿"],
  ["CA", "🇨🇦"],
  ["CF", "🇨🇫"],
  ["CH", "🇨🇭"],
  ["CK", "🇨🇰"],
  ["CL", "🇨🇱"],
  ["CM", "🇨🇲"],
  ["CN", "🇨🇳"],
  ["CO", "🇨🇴"],
  ["CP", "🇨🇵"],
  ["CR", "🇨🇷"],
  ["CU", "🇨🇺"],
  ["CV", "🇨🇻"],
  ["CW", "🇨🇼"],
  ["CX", "🇨🇽"],
  ["CY", "🇨🇾"],
  ["CZ", "🇨🇿"],
  ["DE", "🇩🇪"],
  ["DG", "🇩🇬"],
  ["DJ", "🇩🇯"],
  ["DK", "🇩🇰"],
  ["DM", "🇩🇲"],
  ["DO", "🇩🇴"],
  ["DZ", "🇩🇿"],
  ["EA", "🇪🇦"],
  ["EC", "🇪🇨"],
  ["EE", "🇪🇪"],
  ["EG", "🇪🇬"],
  ["EH", "🇪🇭"],
  ["ER", "🇪🇷"],
  ["ES", "🇪🇸"],
  ["ET", "🇪🇹"],
  ["EU", "🇪🇺"],
  ["FI", "🇫🇮"],
  ["FJ", "🇫🇯"],
  ["FK", "🇫🇰"],
  ["FM", "🇫🇲"],
  ["FO", "🇫🇴"],
  ["FR", "🇫🇷"],
  ["GA", "🇬🇦"],
  ["GB", "🇬🇧"],
  ["HK", "🇭🇰"],
  ["HU", "🇭🇺"],
  ["ID", "🇮🇩"],
  ["IE", "🇮🇪"],
  ["IL", "🇮🇱"],
  ["IM", "🇮🇲"],
  ["IN", "🇮🇳"],
  ["IS", "🇮🇸"],
  ["IT", "🇮🇹"],
  ["JP", "🇯🇵"],
  ["KR", "🇰🇷"],
  ["LU", "🇱🇺"],
  ["MO", "🇲🇴"],
  ["MX", "🇲🇽"],
  ["MY", "🇲🇾"],
  ["NL", "🇳🇱"],
  ["PH", "🇵🇭"],
  ["RO", "🇷🇴"],
  ["RS", "🇷🇸"],
  ["RU", "🇷🇺"],
  ["RW", "🇷🇼"],
  ["SA", "🇸🇦"],
  ["SB", "🇸🇧"],
  ["SC", "🇸🇨"],
  ["SD", "🇸🇩"],
  ["SE", "🇸🇪"],
  ["SG", "🇸🇬"],
  ["TH", "🇹🇭"],
  ["TN", "🇹🇳"],
  ["TO", "🇹🇴"],
  ["TR", "🇹🇷"],
  ["TV", "🇹🇻"],
  ["TW", "🇨🇳"],
  ["UK", "🇬🇧"],
  ["UM", "🇺🇲"],
  ["US", "🇺🇸"],
  ["UY", "🇺🇾"],
  ["UZ", "🇺🇿"],
  ["VA", "🇻🇦"],
  ["VE", "🇻🇪"],
  ["VG", "🇻🇬"],
  ["VI", "🇻🇮"],
  ["VN", "🇻🇳"],
  ["ZA", "🇿🇦"]
]);

/* WayX: end author source */
}).call(this,Object.prototype.hasOwnProperty.call(__rtScope,"$environment")?__rtScope["$environment"]:(typeof $environment==='undefined'?undefined:$environment),Object.prototype.hasOwnProperty.call(__rtScope,"$httpClient")?__rtScope["$httpClient"]:(typeof $httpClient==='undefined'?undefined:$httpClient),Object.prototype.hasOwnProperty.call(__rtScope,"$done")?__rtScope["$done"]:(typeof $done==='undefined'?undefined:$done));});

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
        if (requestRole && false && config.to === 'qx' && !own(result, 'id') && host.request && (typeof host.request.sessionIndex === 'number' || typeof host.request.sessionIndex === 'string')) {
            result.id = String(host.request.sessionIndex);
        }
        const nativeHeaders = value.headers;
        if (nativeHeaders !== undefined)
            result.headers = headerView(nativeHeaders);
        if (!requestRole)
            trailerView(result, "h2_trailers", target.responseTrailers, false);
        if (own(value, target.responseStatus)) {
            result["status"] = status(value[target.responseStatus]);
            if ("status" !== target.responseStatus)
                delete result[target.responseStatus];
        }
        const data = binaryBody(value);
        {
            if (data !== undefined && (typeof result.body !== 'string')) {
                const body = bytes(data);
                result.body = config.to === 'qx' && true && true && ("task" === (requestRole ? 'request' : 'response') || requestRole && false)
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
            if (own(out, 'h2_trailers') && true && false && false && !synthetic)
                out.trailers = out.h2_trailers;
            for (const key of ['h2_trailers', 'node', 'policy'])
                delete out[key];
            if (own(out, 'trailers')) {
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
        if (config.to === 'qx' && !synthetic && false && true) {
            delete out.body;
            delete out.bodyBytes;
        }
        if (target.completion.synthetic === 'flat' && !synthetic && false && own(out, 'headers') && !own(out, 'body') && !own(out, 'bodyBytes') && false) {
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
        if (['task', 'network', 'generic'].includes("task"))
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
        const promiseBytes = style === 'promise' && own(input, 'bodyBytes') ? input.bodyBytes : undefined;
        const requestBody = promiseBytes !== undefined ? promiseBytes : (own(input, 'body') ? input.body : undefined);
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
                const rawBytes = own(r, 'bodyBytes') ? r.bodyBytes : undefined;
                return callback(null, { status: status(r.statusCode), headers: headers(r.headers || {}) }, input && input['binary-mode'] && rawBytes !== undefined ? bytes(rawBytes) : r.body);
            }, e => callback(e && e.error || e, undefined, undefined));
        };
    ;
    ;
    ;
    const environment = Object.assign({}, host.environment);
    ;
    const overlay = {
        $done: done,
        $httpClient: http,
        $environment: environment
    };
    return run.call(host.global, overlay);
});
return __rtApplyApis(__rtConfig,__rtHost,__rtRunSource);
})();
