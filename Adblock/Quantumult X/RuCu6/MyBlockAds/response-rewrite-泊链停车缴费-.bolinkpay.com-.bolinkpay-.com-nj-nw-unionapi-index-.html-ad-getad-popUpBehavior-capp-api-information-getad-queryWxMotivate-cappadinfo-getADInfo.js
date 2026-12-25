// Converted by: chance
// Converted: 2026-12-25 19:48:36 +08:00
// Category: 去广告
// Source Loon: response if ${url} ~= /^https:\/\/[^\/]+\.bolinkpay\.com\/((nj\/|nw\/)?unionapi\/(index\.html|ad\/(getad|popUpBehavior))|capp\/api\/(information\/(getad|queryWxMotivate)|cappadinfo\/getADInfo))(\?|$)/i && ${response.status} == 200 then script("https://rucu6.pages.dev/Scripts/myblockads.js") with tag="bolink_parking_ads", requires_body=true, binary_body_mode=false
if (typeof $response === 'undefined' || (typeof $task !== 'undefined' && typeof $task?.fetch === 'function' ? $response?.statusCode : $response?.status) !== 200) { $done({}); } else {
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
})((undefined),{TextDecoder:typeof TextDecoder==='undefined'?undefined:TextDecoder}),response:typeof $response==='undefined'?undefined:$response,done:$done,global:globalThis};
const __rtContexts={"response":{"qx":{"apiPlan":{"target":{"responseStatus":"statusCode","responseTrailers":null,"scriptStartTime":"absent","binaryField":"bodyBytes","store":{"style":"prefs","read":"valueForKey","write":"setValueForKey","remove":"removeValueForKey","undefinedDeletes":false},"http":{"responseTrailers":null,"style":"promise","root":"$task.fetch","optionsRoot":"opts","redirect":"redirection","cookie":"auto-cookie","tls":"skip-cert-verify","policy":"policy","timeoutMs":null,"directPolicy":"direct","defaults":{"redirect":true,"cookie":false,"tls":false}},"notification":{"root":"$notify","open":"open-url","media":"media-url","action":null,"openAction":null,"stringLink":false,"delay":false},"completion":{"statusEncoding":"line","synthetic":"flat"},"argument":"absent"}},"to":"qx"},"surge":{"apiPlan":{"target":{"responseStatus":"status","responseTrailers":"trailers","scriptStartTime":"epoch-seconds","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":false},"http":{"responseTrailers":"trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"policy","timeoutMs":1000,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":false}},"notification":{"root":"$notification.post","open":"url","media":"media-url","action":"action","openAction":"open-url","stringLink":false,"delay":false},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"string"}},"to":"surge"}}},__rtConfig=__rtContexts[__rtHost.response===undefined?'request':'response']?.[__rtTarget];
if(!__rtConfig)throw new Error('Unregistered HTTP source/target declaration');


const __rtRunSource=(0,function(__rtScope){return(function($request,$response,$done){
/* WayX: author source */
// 2026-12-18 17:17

const url = $request.url;
const isResp = typeof $response !== "undefined";
let body = $response.body;

switch (isResp) {
  // 草榴社区-评论区广告
  case /^https:\/\/2023\.redircdn\.com\/web\/mob_post\.js\?/.test(url):
    try {
      body = body.replace(/spinit\(\)/g, "rucu6()");
    } catch (err) {
      console.log(`草榴社区-评论区广告, 出现异常: ` + err);
    }
    break;

  // 泊链停车缴费-广告接口空响应与广告容器隐藏
  case /^https:\/\/[^\/]+\.bolinkpay\.com\/((nj\/|nw\/)?unionapi\/(index\.html|ad\/(getad|popUpBehavior))|capp\/api\/(information\/(getad|queryWxMotivate)|cappadinfo\/getADInfo))(\?|$)/.test(url):
    try {
      // 被 await 的接口回空数据（REJECT 会被请求封装延迟 5 秒，卡住扫码/支付）；
      // 其余广告接口与知蛛 SDK 由插件 [Rule] 直接 REJECT，不进本分支。
      const emptyBodies = [
        ["/capp/api/information/queryWxMotivate", { status: 0, msg: "成功", data: null }],
        ["/capp/api/information/getad", { status: 0, msg: "成功", data: null }],
        ["/capp/api/cappadinfo/getADInfo", { status: 0, msg: "成功", data: [] }],
        ["/unionapi/ad/getad", { state: 0, data: { adList: [], keyWord: "" } }],
        ["/unionapi/ad/popUpBehavior", { state: 1, data: null }],
      ];
      const empty = emptyBodies.find(([path]) => new RegExp(`${path.replace(/\//g, "\\/")}(?:[?#]|$)`).test(url));
      if (empty) {
        body = JSON.stringify(empty[1]);
      } else if (/\/unionapi\/index\.html(?:\?|$)/.test(url) && body && !body.includes("bolink-ad-hide")) {
        // 广告容器初始 show 或拿到空列表仍 show，注入 CSS 压掉空白壳
        const css = [
          ".ad-marketing-container",
          ".ad-adverting-container",
          ".duty-cycle",
          "#marketingContainer",
          "#advertContainer",
          "#advertInfo",
          ".marketing-item",
          ".adverting-item",
          ".sdk-ad",
          ".img-pos",
          ".img-pos-error",
          ".advert-sdk-pos",
          ".fangxinting-card",
          ".security_warm_tip",
          ".peacePopupContainer",
          ".peacePopInfo",
          ".login-coupon-btn",
          ".coupon-login-popup",
          "#marketing-launch",
        ].join(",");
        const style = `<style id="bolink-ad-hide">${css}{display:none!important}</style>`;
        body = body.includes("</head>") ? body.replace("</head>", `${style}</head>`) : style + body;
      }
    } catch (err) {
      console.log(`泊链停车缴费, 出现异常: ` + err);
    }
    break;

  // 嘀嗒出行-开屏广告
  case /^https:\/\/capis(-?\w*)?\.didapinche\.com\/ad\/cx\/startup\?/.test(url):
    try {
      let obj = JSON.parse(body);
      if (obj.hasOwnProperty("startupPages")) {
        obj.show_time = 1;
        obj.full_screen = 0;
        let startupPages = [];
        obj.startupPages.forEach((element) => {
          element["width"] = 1;
          element["height"] = 1;
          element["page_url"] = "#";
          startupPages.push(element);
        });
        obj.startupPages = startupPages;
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`嘀嗒出行-开屏广告, 出现异常: ` + err);
    }
    break;

  // 多点-开屏广告
  case /^https:\/\/cmsapi\.dmall\.com\/app\/home\/homepageStartUpPic/.test(url):
    try {
      let obj = JSON.parse(body);
      for (let i = 0; i < obj["data"]["welcomePage"].length; i++) {
        obj["data"]["welcomePage"][i]["onlineTime"] = 3815740800000; // Unix 时间戳 2090-12-01 00:00:00
        obj["data"]["welcomePage"][i]["offlineTime"] = 3818419199000; // Unix 时间戳 2090-12-31 23:59:59
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`多点-开屏广告, 出现异常: ` + err);
    }
    break;

  // 联享家-开屏广告
  case /^https:\/\/mi\.gdt\.qq\.com\/gdt_mview\.fcg/.test(url):
    try {
      let obj = JSON.parse(body);
      if (obj?.seq) {
        obj.seq = "0";
      }
      if (obj?.reqinterval) {
        obj.reqinterval = 0;
      }
      if (obj?.last_ads) {
        delete obj.last_ads;
      }
      if (obj?.data) {
        delete obj.data;
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`联享家-开屏广告, 出现异常: ` + err);
    }
    break;

  // 淘宝-开屏视频广告
  case /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.taobao\.cloudvideo\.video\.query/.test(url):
    try {
      let obj = JSON.parse(body);
      if (obj?.data?.duration) {
        obj.data.duration = "0";
      }
      if (obj?.data?.resources?.length > 0) {
        obj.data.resources = [];
      }
      if (obj?.data?.caches?.length > 0) {
        obj.data.caches = [];
      }
      if (obj?.data?.respTimeInMs) {
        obj.data.respTimeInMs = "3818332800000";
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`淘宝-开屏视频广告, 出现异常: ` + err);
    }
    break;

  // 淘宝-开屏图片广告
  case /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.taobao\.wireless\.home\.splash\.awesome\.get/.test(url):
    try {
      let obj = JSON.parse(body);
      if (obj?.data?.containers?.splash_home_base) {
        let splash = obj.data.containers.splash_home_base;
        if (splash?.base?.sections?.length > 0) {
          for (let items of splash.base.sections) {
            if ("taobao-splash" in items.bizData) {
              if (items?.bizData?.["taobao-splash"]?.data?.length > 0) {
                for (let item of items.bizData["taobao-splash"].data) {
                  item.waitTime = "0";
                  item.times = "0";
                  item.hotStart = "false";
                  item.haveVoice = "false";
                  item.hideTBLogo = "false";
                  item.enable4G = "false";
                  item.coldStart = "false";
                  item.waitTime = "0";
                  item.startTime = "3818332800000";
                  item.endTime = "3818419199000";
                  item.gmtStart = "2090-12-31 00:00:00";
                  item.gmtEnd = "2090-12-31 23:59:59";
                  item.gmtStartMs = "3818332800000";
                  item.gmtEndMs = "3818419199000";
                  if (item?.imgUrl) {
                    item.imgUrl = "";
                  }
                  if (item?.videoUrl) {
                    item.videoUrl = "";
                  }
                }
              }
            }
          }
        }
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`淘宝-开屏图片广告, 出现异常: ` + err);
    }
    break;

  // 淘宝-开屏活动
  case /^https:\/\/poplayer\.template\.alibaba\.com\/\w+\.json/.test(url):
    try {
      let obj = JSON.parse(body);
      if (obj?.res?.images?.length > 0) {
        obj.res.images = [];
      }
      if (obj?.res?.videos?.length > 0) {
        obj.res.videos = [];
      }
      if (obj?.enable) {
        obj.enable = false;
      }
      if (obj?.mainRes?.images?.length > 0) {
        obj.mainRes.images = [];
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`淘宝-开屏活动, 出现异常: ` + err);
    }
    break;

  // 小爱音箱-开屏广告
  case /^https:\/\/hd\.mina\.mi\.com\/splashscreen\/alert/.test(url):
    try {
      let obj = JSON.parse(body);
      let data = [];
      for (let i = 0; i < obj.data.length; i++) {
        let ad = obj.data[i];
        ad.start = "3818332800000";
        ad.end = "3818419199000";
        ad.stay = 1;
        ad.maxTimes = 1;
        data.push(ad);
      }
      obj.data = data;
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`小爱音箱-开屏广告, 出现异常: ` + err);
    }
    break;

  // 小米商城-开屏广告
  case /^https:\/\/api\.m\.mi\.com\/v1\/app\/start/.test(url):
    try {
      let obj = JSON.parse(body);
      if (obj?.data?.splash) {
        delete obj.data.splash;
      }
      if (obj?.data?.skip_splash) {
        obj.data.skip_splash = true;
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`小米商城-开屏广告, 出现异常: ` + err);
    }
    break;

  // 迅雷
  case /^https:\/\/api-gateway-pan\.xunlei\.com\/content\/v1\/aggregate\/info\?/.test(url):
    try {
      let obj = JSON.parse(body);
      if (obj?.data?.modules?.length > 0) {
        let newItems = [];
        for (let item of obj.data.modules) {
          if (["backup_switch", "ads", "top_tip"]?.includes(item?.module_id)) {
            continue;
          }
          if (item?.module_id === "search_words") {
            item.data.hot_words = [{ word: "", assistance_description: "搜资源 or 粘贴链接" }];
          }
          newItems.push(item);
        }
        obj.data.modlues = newItems;
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`迅雷-首页广告, 出现异常: ` + err);
    }
    break;

  // JavDB
  case /^https:\/\/api\.hechuangxinxi\.xyz\/api\/v\d\/\w+/.test(url):
    try {
      let obj = JSON.parse(body);
      if (url.includes("/api/v1/ads")) {
        // 首页banner
        if (obj?.data?.ads?.index_top?.length > 0) {
          // 黑名单 移除http外链
          obj.data.ads.index_top = obj.data.ads.index_top.filter((i) => !/https?:\/\//.test(i?.url));
        }
        if (obj?.data?.ads?.web_magnets_top?.length > 0) {
          // 黑名单 移除http外链
          obj.data.ads.web_magnets_top = obj.data.ads.web_magnets_top.filter((i) => !/https?:\/\//.test(i?.url));
        }
      } else if (url.includes("/api/v1/startup")) {
        // 开屏广告
        if (obj?.data?.settings?.NOTICE) {
          delete obj.data.settings.NOTICE; // 首次进入的提示
        }
        if (obj?.data?.splash_ad) {
          obj.data.splash_ad.enabled = false;
          obj.data.splash_ad.overtime = 0;
        }
        if (obj?.data?.feedback) {
          obj.data.feedback = {};
        }
        if (obj?.data?.user) {
          obj.data.user.vip_expired_at = "2090-12-31T23:59:59.000+08:00";
          obj.data.user.is_vip = true;
        }
      } else if (url.includes("/api/v1/users")) {
        // 伪装会员
        if (obj?.data?.user) {
          obj.data.user.vip_expired_at = "2090-12-31T23:59:59.000+08:00";
          obj.data.user.is_vip = true;
        }
      } else if (url.includes("/api/v4/movies/")) {
        // 详情页banner
        if (obj?.data?.show_vip_banner) {
          obj.data.show_vip_banner = false;
        }
      } else {
        $done({});
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`JavDB, 出现异常: ` + err);
    }
    break;

  default:
    $done({});
}

$done({ body });

/* WayX: end author source */
}).call(this,Object.prototype.hasOwnProperty.call(__rtScope,"$request")?__rtScope["$request"]:(typeof $request==='undefined'?undefined:$request),Object.prototype.hasOwnProperty.call(__rtScope,"$response")?__rtScope["$response"]:(typeof $response==='undefined'?undefined:$response),Object.prototype.hasOwnProperty.call(__rtScope,"$done")?__rtScope["$done"]:(typeof $done==='undefined'?undefined:$done));});

/* WayX: API adapter */
const __rtApplyApis=(0,function (config, host, run) {
    const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
    const fail = message => { throw new TypeError('Converter API: ' + message); };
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
        if (config.to === 'qx' && !synthetic && true && false) {
            delete out.body;
            delete out.bodyBytes;
        }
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
    ;
    ;
    ;
    ;
    const overlay = {
        $request: request, $response: response, $done: done
    };
    return run.call(host.global, overlay);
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
    try{if(typeof console!=='undefined'&&typeof console.log==='function')console.log('[CONV] HTTP script failed; '+(attempted?'completion already submitted':'passing through unchanged')+': '+(error&&typeof error==='object'&&'stack'in error&&error.stack?error.stack:error&&typeof error==='object'&&'message'in error&&error.message?error.message:String(error)));}catch{}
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

}
