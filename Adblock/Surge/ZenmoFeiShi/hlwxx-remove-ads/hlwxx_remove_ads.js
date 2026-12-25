/* SPDX-License-Identifier: GPL-3.0-only; ScriptHub derivative. */
/* Adapter: GPL-3.0-only; derived from ScriptHub b943361f11be5795b3eb10f9cc4e5497642922fc. See vendor/script-hub/NOTICE.md. */
(function(){

const __rtHost={request:typeof $request==='undefined'?undefined:$request,response:typeof $response==='undefined'?undefined:$response,done:$done,store:typeof $persistentStore==='undefined'?undefined:$persistentStore,environment:typeof $environment==='undefined'?undefined:$environment,network:typeof $network==='undefined'?undefined:$network,global:globalThis,argument:typeof $argument==='undefined'?undefined:$argument};
if((__rtHost.response===undefined?'request':'response')!=="response")throw new Error('Unregistered HTTP source/target declaration');
const __rtConfig={"apiPlan":{"target":{"responseStatus":"status","responseTrailers":"trailers","scriptStartTime":"epoch-seconds","binaryField":"body","store":{"style":"store","read":"read","write":"write","remove":null,"undefinedDeletes":false},"http":{"responseTrailers":"trailers","style":"callback","root":"$httpClient","optionsRoot":null,"redirect":"auto-redirect","cookie":"auto-cookie","tls":"insecure","policy":"policy","timeoutMs":1000,"directPolicy":"DIRECT","defaults":{"redirect":true,"cookie":true,"tls":false}},"notification":{"root":"$notification.post","open":"url","media":"media-url","action":"action","openAction":"open-url","stringLink":false,"delay":false},"completion":{"statusEncoding":"number","synthetic":"response"},"argument":"string"}}};
if("surge"==='surge'&&typeof __rtHost.argument==='string'&&__rtHost.argument.startsWith("qx_header_v1=")){const p=JSON.parse(decodeURIComponent(__rtHost.argument.slice(13)));if(!(function(p,r){
const re=new RegExp(p.pattern,p.flags),headers=Array.isArray(r.headers)?r.headers:Object.keys(r.headers||{}).map(field=>({field,value:r.headers[field]}));
if(p.kind==='method')return re.test(String(r.method||''));
if(p.kind==='field')return headers.some(h=>String(h.field).toLowerCase()===p.field.toLowerCase()&&re.test(String(h.value)));
const path=String(r.url||'').replace(/^[a-z]+:\/\/[^/]+/i,'').split('#')[0]||'/';
return [String(r.method||''),path,...headers.flatMap(h=>[String(h.field),String(h.value)])].some(value=>re.test(value));
})(p,__rtHost.request))return __rtHost.done({});__rtHost.argument=undefined;}

const __rtRunSource=(0,function(__rtScope){return(function($request,$response,$done){
/* WayX: author source */
/*
 * 黑料不打烊净化（heiliao.com / hlwxx / hlcx / hlwj / 97baoliao）
 * 适配 2026-12 改版：SSP 广告层（api/ssp/config）+ PGX 广告位（html/pgx-feed.json）
 * + 底部弹窗广告（html/popup-feed.json）+ 首页广告弹窗（index/popup_gate）
 * + 播放器前贴/后贴（pre_ads/post_ads）与暂停广告（pause_ads）
 * + 双旦活动悬浮/弹窗（/api/shuangdan/config、.sd-float、.sd-entry）、底部 FAQ 与官方入口文案、详情页官方公告入口块
 * @Author：TG@ZenMoFiShi
 * @Version：2.2.0
 * @Update：2026-12-24
 */

(function () {
  var url = '';
  try { url = $request && $request.url ? String($request.url) : ''; } catch (e) {}
  var body = '';
  try { body = $response && typeof $response.body === 'string' ? $response.body : ''; } catch (e) {}

  function reply(payload) { $done(payload || {}); }

  // 1) SSP 广告配置：直接关闭。运行时看到 enabled=false 就不再加载 web-sdk / ad-sdk，
  //    也不会向 api-adX.adsdkX.cc 与 api-dc*-prod-*.cyou 发广告与埋点请求。
  if (/\/api\/ssp\/config(?:[?#]|$)/.test(url)) {
    var out = '{"code":200,"message":"ok","data":{"enabled":false,"reason":"adblock"}}';
    try {
      var cfg = JSON.parse(body);
      if (cfg && typeof cfg === 'object') {
        if (cfg.data && typeof cfg.data === 'object') {
          cfg.data.enabled = false;
          cfg.data.reason = 'adblock';
          delete cfg.data.encryptedConfig;
          delete cfg.data.appKey;
          delete cfg.data.appId;
          delete cfg.data.cdnDomain;
        } else {
          cfg.data = { enabled: false, reason: 'adblock' };
        }
        out = JSON.stringify(cfg);
      }
    } catch (e) {}
    reply({ body: out });
    return;
  }

  // 2) PGX 广告池：置空后所有 .pgx-slot / .pgx-card（首页信息流、悬浮轮播、详情页标签、
  //    弹窗九宫格）都拿到空列表，渲染器会自行收起并关掉空弹窗。
  if (/\/html\/pgx-feed\.json(?:[?#]|$)/.test(url)) {
    reply({ body: '{"version":"adblock","data":{}}' });
    return;
  }

  // 3) 底部弹窗广告源（IM 会话页整点弹的那种）：enabled=false 后调度器不再排期。
  if (/\/html\/popup-feed\.json(?:[?#]|$)/.test(url)) {
    reply({ body: '{"enabled":false,"version":"adblock","generated_at":0,"position":"im_bottom_popup","interval":0,"display_interval":0,"display_align":"clock","schedule":{"mode":"interval","interval_minutes":0,"interval_seconds":0,"align":"clock","display_window_seconds":1},"ads":[]}' });
    return;
  }

  // 4) 首页广告弹窗开关：固定 allow=false（服务端按 IP 20 分钟放行一次）。
  if (/\/index\/popup_gate(?:[?#]|$)/.test(url)) {
    reply({ body: '{"code":0,"data":{"allow":false},"msg":"ok"}' });
    return;
  }

  // 4b) 双旦活动开关：on=false 后 live.js 走 markOff（不给 html 加 sd-on、改为 sd-off），
  //     站点自身 CSS（html:not(.sd-on)）会隐藏 #sd-entry-float 与 #sd-entry-popup，common.js 也不会自动弹窗。
  if (/\/api\/shuangdan\/config(?:[?#]|$)/.test(url)) {
    var sdOut = '{"status":1,"data":{"on":false}}';
    try {
      var sdCfg = JSON.parse(body);
      if (sdCfg && typeof sdCfg === 'object') {
        if (!sdCfg.data || typeof sdCfg.data !== 'object') sdCfg.data = {};
        sdCfg.data.on = false;
        sdOut = JSON.stringify(sdCfg);
      }
    } catch (e) {}
    reply({ body: sdOut });
    return;
  }

  // 5) 其它非 HTML 响应、非目标站点放行
  var host = '';
  try { host = url.split('//')[1].split('/')[0].toLowerCase(); } catch (e) {}
  if (!host || !/(heiliao|hlwxx|hlwj|hlcx|97baoliao)/.test(host)) {
    reply({});
    return;
  }
  if (!body || !/(?:<!doctype\s+html|<html[\s>])/i.test(body)) {
    reply({});
    return;
  }

  // 按标签配对切除整块元素（支持内部有嵌套同名标签，例如 .sd-entry 弹窗里还有多层 div）
  function cutTagBlocks(html, openRe, tag) {
    var re = new RegExp(openRe.source, 'gi');
    var pair = new RegExp('<\\/?' + tag + '\\b[^>]*>', 'gi');
    var out = '', last = 0, m, guard = 0;
    while ((m = re.exec(html)) !== null && guard++ < 60) {
      pair.lastIndex = m.index;
      var depth = 0, end = -1, dm;
      while ((dm = pair.exec(html)) !== null) {
        if (/\/>$/.test(dm[0])) continue;
        if (dm[0].charAt(1) === '/') {
          depth--;
          if (depth === 0) { end = pair.lastIndex; break; }
        } else {
          depth++;
        }
      }
      if (end < 0) break;
      out += html.slice(last, m.index);
      last = end;
      re.lastIndex = end;
    }
    return out + html.slice(last);
  }

  try {
    // 清掉旧版（qx97）与本版（qxhl）上一次的注入，保证重复改写幂等
    body = body.replace(/<style[^>]*id=["']qx97-adblock["'][^>]*>[\s\S]*?<\/style>/gi, '');
    body = body.replace(/<script[^>]*id=["']qx97-adblock-js["'][^>]*>[\s\S]*?<\/script>/gi, '');
    body = body.replace(/<style[^>]*id=["']qxhl-adblock["'][^>]*>[\s\S]*?<\/style>/gi, '');
    body = body.replace(/<script[^>]*id=["']qxhl-adblock-js["'][^>]*>[\s\S]*?<\/script>/gi, '');

    // 播放器内嵌 config='{...}'：清空前贴/后贴/暂停广告，保留线路、预览图等正常字段
    body = body.replace(/(\sconfig\s*=\s*)(['"])([\s\S]*?)\2/gi, function (match, prefix, quote, raw) {
      try {
        var cfg = JSON.parse(raw);
        if (!cfg || typeof cfg !== 'object') return match;
        var changed = false;
        var keys = ['pre_ads', 'post_ads', 'pause_ads'];
        for (var i = 0; i < keys.length; i++) {
          var k = keys[i];
          if (Array.isArray(cfg[k]) && cfg[k].length) { cfg[k] = []; changed = true; }
        }
        if (cfg.ssp_ads && typeof cfg.ssp_ads === 'object') { cfg.ssp_ads = null; changed = true; }
        return changed ? prefix + quote + JSON.stringify(cfg) + quote : match;
      } catch (e) { return match; }
    });

    // SSP 播放器插槽（btnads_26）会让播放器走 SSP 前贴分支；SSP 已关闭时该分支不会回调，去掉此槽位回落到无广告的直接播放
    body = body.replace(/(window\.__SSP_SLOTS__\s*=\s*\{)([^}]*)(\})/g, function (match, head, inner, tail) {
      if (!/btnads_26/.test(inner)) return match;
      var parts = inner.split(','), kept = [];
      for (var i = 0; i < parts.length; i++) {
        if (!/btnads_26/.test(parts[i]) && parts[i].replace(/\s/g, '')) kept.push(parts[i]);
      }
      return head + kept.join(',') + tail;
    });

    // 1) 底部无用信息：首页「关于黑料网的常见问题」.home-faq 与底部「官方入口」文案块 .footer-desc
    body = cutTagBlocks(body, /<section\b[^>]*class=["'][^"']*\bhome-faq\b[^"']*["'][^>]*>/, 'section');
    body = cutTagBlocks(body, /<div\b[^>]*class=["'][^"']*\bfooter-desc\b[^"']*["'][^>]*>/, 'div');

    // 2) 右下角双旦活动悬浮图标与配套弹窗（HTML 先删整块，Vue 编译模板里就不再有它，common.js 也就不会给它加 fixbody）
    body = cutTagBlocks(body, /<div\b[^>]*class=["'][^"']*\bsd-float\b[^"']*["'][^>]*>/, 'div');
    body = cutTagBlocks(body, /<div\b[^>]*id=["']sd-entry-popup["'][^>]*>/, 'div');
    body = cutTagBlocks(body, /<div\b[^>]*id=["']sd-open-app["'][^>]*>/, 'div');

    // 3) 文章页入口/官方公告推荐信息：大「官方公告」blockquote、APP 下载/分享按钮条
    body = cutTagBlocks(body, /<blockquote\b[^>]*class=["'][^"']*\bdetail-blockquote\b[^"']*["'][^>]*>/, 'blockquote');
    body = cutTagBlocks(body, /<div\b[^>]*class=["'][^"']*\bdetail-promo-actions\b[^"']*["'][^>]*>/, 'div');

    // 4) 正文开头无 class 的「官网入口」引用块（黑料网最新入口 / 海外主站 / APP / 商务合作），只删命中特征文字的块
    body = body.replace(/<blockquote\b[^>]*>[\s\S]*?<\/blockquote>/gi, function (blk) {
      if (/黑料网最新入口|黑料网海外主站/.test(blk)) return '';
      return blk;
    });
    // 5) 正文里写死的 APP 下载推广小段
    body = body.replace(/<p\b[^>]*>[\s\S]*?<\/p>/gi, function (p) {
      var plain = p.replace(/<[^>]+>/g, '').replace(/\s+/g, '');
      if (plain === '官方App下载地址') return '';
      if (plain.indexOf('视频播放缓冲慢') === 0 && plain.indexOf('下载黑料网APP') !== -1) return '';
      return p;
    });

    var css = '<style id="qxhl-adblock">'
      // SSP 广告位（16 个信息流横幅 + 底部横幅，兜底 legacy 内容也一并隐藏）
      + '.ssp-placement,.ssp-placement--banner,[data-ssp-slot-key],'
      // 首页弹窗广告壳
      + '.component-advertises,'
      // PGX 广告位、广告卡片、软件推荐、悬浮轮播
      + '.pgx-slot,.pgx-card,.ad-image-box,.recommend-software-title,.recommend-software-list,.slider-banners,'
      // 底部弹窗广告与旧版残留
      + '.bottom-ads,.bottom-banner,.ads_video,.ads_image,.addbox,.add-to-desktop-overlay,#adFloat,.adspop,.xqbj-component-adfloat,'
      + '.horizontal-banner,.article-ads-btn,.article-bottom-apps,.ads-title,'
      + 'article.no-mask,article.post-card-ads,.post-card-ads,.message-ad-item,'
      // 底部 FAQ/官方入口文案、双旦悬浮与弹窗、详情页官方公告与推广按钮条
      + '.home-faq,.footer-desc,.sd-float,.sd-entry,#sd-entry-float,#sd-entry-popup,#sd-open-app,.detail-blockquote,.detail-promo-actions'
      + '{display:none!important;width:0!important;height:0!important;max-height:0!important;'
      + 'min-height:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important}'
      + '</style>';

    var js = '<script id="qxhl-adblock-js">'
      + '!function(){'
      // 动态创建、且不在 Vue 容器里的广告节点（底部弹窗等）直接摘掉；Vue 容器内的广告位只用 CSS 隐藏，避免破坏渲染
      + 'function qxhlKill(){try{var n=document.querySelectorAll(".bottom-ads,.bottom-banner,[data-ad_type],[data-ad-type],#sd-entry-float,.sd-float,#sd-entry-popup,#sd-open-app");for(var i=0;i<n.length;i++){var e=n[i];if(e&&e.parentNode)e.parentNode.removeChild(e)}'
      + 'try{localStorage.setItem("hlw_sd_entry_popup_closed_at",String(Date.now()))}catch(e){}'
      + 'var bq=document.querySelectorAll(".editormd-preview > blockquote");for(var j=0;j<bq.length;j++){if(/黑料网最新入口|黑料网海外主站/.test(bq[j].textContent||"")&&bq[j].parentNode)bq[j].parentNode.removeChild(bq[j])}'
      + 'var ps=document.querySelectorAll(".editormd-preview > p");for(var k=0;k<ps.length;k++){var tx=(ps[k].textContent||"").replace(/\\s+/g,"");if(tx==="官方App下载地址"){var sib=ps[k].previousElementSibling;if(sib&&sib.tagName==="P"&&(sib.textContent||"").indexOf("下载黑料网APP")!==-1&&sib.parentNode)sib.parentNode.removeChild(sib);if(ps[k].parentNode)ps[k].parentNode.removeChild(ps[k])}}'
      + '}catch(e){}}'
      + 'try{window.dataLayer=window.dataLayer||[];window.tjDataLayer=window.tjDataLayer||[];window.gtag=function(){};window.ym=function(){};window.tjtag=function(){}}catch(e){}'
      + 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",qxhlKill);else qxhlKill();'
      + 'setTimeout(qxhlKill,1000);setTimeout(qxhlKill,3000);setTimeout(qxhlKill,8000)'
      + '}();<\/script>';

    if (/<\/head>/i.test(body)) body = body.replace(/<\/head>/i, css + '</head>');
    else body = css + body;

    if (/<\/body>/i.test(body)) body = body.replace(/<\/body>/i, js + '</body>');
    else body = body + js;

    reply({ body: body });
  } catch (e) {
    reply({});
  }
})();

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
    const binaryBody = value => { const field = "body", alternate = field === 'body' ? 'bodyBytes' : 'body'; return binary(value[field]) ? value[field] : binary(value[alternate]) ? value[alternate] : undefined; };
    const status = value => {
        if (typeof value === 'number' && Number.isInteger(value) && value >= 100 && value <= 599)
            return value;
        const m = typeof value === 'string' && /^HTTP\/[\d.]+\s+(\d{3})(?:\s.*)?$/.exec(value);
        if (m)
            return status(Number(m[1]));
        return fail('invalid HTTP status');
    };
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
    const headerView = value => headers(Array.isArray(value) ? Object.fromEntries(trailers(value).map(row => [row.field, row.value])) : value);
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
        if (requestRole && true && originalRequest) {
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
        if (!own(result, 'sessionIndex') && host.request && host.request.id !== undefined) {
            const sid = sessionId(host.request.id);
            if (sid !== undefined)
                result.sessionIndex = sid;
        }
        if (requestRole && false && false && !own(result, 'id') && host.request && (typeof host.request.sessionIndex === 'number' || typeof host.request.sessionIndex === 'string')) {
            result.id = String(host.request.sessionIndex);
        }
        const nativeHeaders = value.headers;
        if (nativeHeaders !== undefined)
            result.headers = headerView(nativeHeaders);
        if (!requestRole)
            trailerView(result, null, "trailers", true);
        if (own(value, "status")) {
            result["statusCode"] = status(value["status"]);
            delete result["status"];
        }
        const data = binaryBody(value);
        {
            if (data !== undefined) {
                result.bodyBytes = buffer(data);
                if (typeof result.body !== 'string')
                    delete result.body;
            }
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
        if (!synthetic && false && true && own(out, 'path')) {
            if (typeof out.path !== 'string' || !out.path.startsWith('/') || /[\r\n]/.test(out.path))
                fail('QX request path must be an absolute request path');
            {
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
            out.status = status(out.status);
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
            out.body = bytes(out.body);
        }
        {
            ;
            if (own(out, 'h2_trailers') && false && true && true && !synthetic)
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
            if (!['url', 'headers', 'body', 'bodyBytes', 'status', 'abort', ...([]), ...([]), ...(['trailers'])].includes(key)) {
                fail('unmapped completion field: ' + key);
            }
        ;
        ;
        ;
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
            for (const k of ['url', 'headers', 'body', 'bodyBytes', 'h2_trailers', ...([]), ...([]), "statusCode"])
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
            ;
            return finish({ response: out });
        }
        return finish(out);
    }
    const nativeStore = host.store;
    const storageKey = key => {
        if (key === undefined) {
            const name = "hlwxx_remove_ads.js";
            if (!name)
                return fail('source storage default key needs source script name');
            return name;
        }
        if (typeof key !== 'string')
            return fail('storage key must be String');
        return key;
    };
    const store = { read: key => nativeStore["read"](storageKey(key)), write: (value, key) => {
            key = storageKey(key);
            if (value === null || (value === undefined && false))
                return nativeStore["write"](null, key);
            if (typeof value !== 'string')
                return fail('storage value must be String or deletion marker');
            return nativeStore["write"](value, key);
        } };
    const prefKey = key => typeof key === 'string' ? key : fail('QX storage requires an explicit String key');
    const prefs = { valueForKey: key => store.read(prefKey(key)), setValueForKey: (value, key) => {
            key = prefKey(key);
            if (typeof value !== 'string')
                return fail('QX storage value must be String');
            return store.write(value, key);
        }, removeValueForKey: key => nativeStore["write"](null, prefKey(key)) };
    prefs.removeAllValues = () => undefined;
    ;
    ;
    ;
    const environment = Object.assign({}, host.environment);
    if (!own(environment, 'ssid') && host.network && host.network.wifi && typeof host.network.wifi.ssid === 'string' && host.network.wifi.ssid) {
        environment.ssid = host.network.wifi.ssid;
    }
    const overlay = {
        $request: request, $response: response, $done: done
    };
    ;
    ;
    return run.call(host.global, overlay);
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
