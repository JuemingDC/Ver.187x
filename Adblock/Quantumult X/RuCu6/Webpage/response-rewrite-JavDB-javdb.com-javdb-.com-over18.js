// Converted by: chance
// Converted: 2026-12-19 18:18:37 +08:00
// Category: 去广告
// Source Loon: response if ${url} ~= /^https:\/\/javdb\.com\/(?!over18\?)/i && ${response.status} == 200 then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="javdb_web_ads", requires_body=true, binary_body_mode=false
if (typeof $response === 'undefined' || (typeof $task !== 'undefined' && typeof $task?.fetch === 'function' ? $response?.statusCode : $response?.status) !== 200) { $done({}); } else {
/* SPDX-License-Identifier: GPL-3.0-only */
(function(){
const __rtClient=typeof $loon==='string'?'loon':typeof $task!=='undefined'&&typeof $task?.fetch==='function'?'qx':typeof $environment!=='undefined'&&$environment?.['surge-version']?'surge':null;
if(__rtClient!=='qx'&&__rtClient!=='surge')throw new Error('Unregistered HTTP source/target declaration');
if((typeof $response==='undefined')!==false)throw new Error('Unregistered HTTP source/target declaration');
function __rtRunSource($request,$response,$done){
/* WayX: author source */
// 2026-12-13 23:47
// 网页元素 #===id, .===class, .div > p:has(> a[target="_blank"])

const url = $request.url;
const isHtml = /^\s*<!DOCTYPE html>/i.test($response.body);

if (isHtml) {
  let body = $response.body;

  if (/^https:\/\/(?:18hlw\.com|8olbt\.imsatcmn\.cc|heiliao\.com)\//.test(url)) {
    // 黑料网：addbox底部常驻按钮 application-popup广告弹窗 footer页脚信息 gotoclick信息流广告 infomation首页底部推广 list-sec底部推广栏目 relation大家都在搜
    // 新版（heiliao.com）广告系统：SSP 广告位 .ssp-placement（article_1 信息流 710x240 / btnads_1 底部 710x80，ssp-site/ssp-bootstrap 填充）、
    // PGX 推广位 .pgx-slot（b1 横幅 / float 悬浮轮播 .slider-banners，pgx-renderer 拉 pgx-feed.json 渲染，详情页另有 .slf-ad-list-type-a / .recommend-software）、
    // 底部弹窗 .component-advertises（bottom-popup-ads-core + bottom_popup_poll 拉 popup-feed.json）、web-sdk 广告 SDK（/api/sdk/ad/request）
    // 先关 SSP 开关并摘掉广告脚本让广告位根本不填充，再用 CSS 收起空容器
    body = body
      .replace(/window\.__SSP_ENABLED__\s*=\s*true/, "window.__SSP_ENABLED__ = false")
      .replace(
        /<script[^>]*\bsrc="[^"]*(?:ssp-site|ssp-bootstrap|pgx-renderer|bottom-popup-ads-core|bottom_popup_poll|web-sdk-)[^"]*"[^>]*><\/script>/g,
        ""
      );
    const cssBlock = `
      <style>
        #copy-img,
        #copy-success,
        #notice_container,
        .addbox,
        .application-popup,
        .article-tags,
        .client-only-placeholder > p:has(> img[alt="710X240"]),
        .client-only-placeholder > p:has(> img[alt="710X240"]) + p,
        .client-only-placeholder > p:has(> img[alt="812X400"]),
        .component-advertises,
        .editormd-preview blockquote,
        .editormd-preview p a,
        .footer,
        .gotoclick,
        .infomation,
        .list-sec,
        .pgx-slot,
        .recommend-software,
        .relation,
        .slider-banners,
        .slf-ad-list-type-a,
        .ssp-placement,
        .xqbj-footer { 
          display: none !important; 
        } 
      </style>
    </head>`;
    body = body.replace(/<\/head>/, cssBlock);
  } else if (/^https:\/\/(?:[a-z]{8}\.111107\d\.xyz|yhg007\.com)\/hash\/(?:[a-fA-F0-9]{40}|[A-Z2-7]{32})\.html/.test(url)) {
    // 移花宫：搜索结果页面

    // 1. 磁力链接直接显示：从 #magnetLink 的 data-hash 拼出磁力链，替换占位文字
    //    （完整模式 textarea 里是「点击按钮后显示并复制磁力链接」；精简模式该块会被第 4 步整块删掉，此步无副作用）
    const ta = body.match(/(<textarea\b[^>]*\bid="magnetLink"[^>]*>)([\s\S]*?)(<\/textarea>)/i);
    if (ta) {
      const hm = ta[1].match(/\bdata-hash="([^"]+)"/i);
      if (hm) body = body.replace(ta[0], ta[1] + `magnet:?xt=urn:btih:${hm[1]}` + ta[3]);
    }

    body = body
      // 2. 移花宫引路人：<section class="zsky-publish-links-mini ..." aria-label="移花宫引路人">…</section>（内无嵌套 section）
      .replace(/<section\b[^>]*\baria-label="移花宫引路人"[^>]*>[\s\S]*?<\/section>/g, "")
      // 3. 推荐应用：<section class="zsky-app-ads-mini ..." aria-label="推荐应用">…</section>（内无嵌套 section）
      .replace(/<section\b[^>]*\baria-label="推荐应用"[^>]*>[\s\S]*?<\/section>/g, "")
      // 4. 使用磁力链接（仅精简模式）：<div class="tbox"><div class="ssbox"><div class="title"><h3>使用磁力链接</h3>…（连续 4 个 </div> 收尾：down_btn/content/ssbox/tbox）
      .replace(
        /<div class="tbox">\s*<div class="ssbox">\s*<div class="title">\s*<h3>使用磁力链接<\/h3>\s*<\/div>[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/g,
        ""
      )
      // 5. 底部广告：<div class="zsky-terminal-code-ad-root">…</div>，用自带的 start/end 注释锚定整块
      .replace(
        /<div class="zsky-terminal-code-ad-root"[^>]*><!--zsky-terminal-code-ad:start-->[\s\S]*?<!--zsky-terminal-code-ad:end--><\/div>/g,
        ""
      );
    /* 
    // 要定位的文本
    const targetText = "下载BT种子文件";
    const pos = body.indexOf(targetText);
    if (pos !== -1) {
      // 向前找到包含该文本的 <div class="tbox"> 开始标签
      const tboxStart = body.lastIndexOf('<div class="tbox">', pos);
      if (tboxStart !== -1) {
        // 截取该 tbox 之前的所有内容
        let newBody = body.substring(0, tboxStart);
        // 原始页面以 <div class="wrapper"> 开头，需要补上闭合标签
        newBody += "</div></body></html>";
        // 将修改后的内容赋给 body 变量
        body = newBody;
      }
    }
    */
  } else if (/^https:\/\/(?:[a-z]{8}\.111107\d\.xyz|yhg007\.com)\/search-[^/]+\.html/.test(url)) {
    // 移花宫：底部透明广告

    // 1. 破坏隐形点击层脚本特征：
    // 将生成的隐形方块图层从顶层 (z-index:10) 丢到底层，并彻底禁用其鼠标/触摸事件
    body = body.replace(/z-index:10;/g, "z-index:-9999;pointer-events:none;");
    body = body.replace(/opacity:0.01;/g, "opacity:0;pointer-events:none;");

    // 2. 精准清空广告脚本逻辑：
    // 只清空带 `data-zsky-ad-code` 标记的脚本内容，但保留 <script> 标签本身以防检测
    body = body.replace(/(<script[^>]*data-zsky-ad-code[^>]*>)([\s\S]*?)(<\/script>)/gi, "$1/* ad blocked */$3");

    // 3. 注入安全 CSS 补丁：
    // 在表层视觉上隐藏广告容器，但强行保留 1px 的高度，用来骗过“反广告屏蔽”的高度检测
    const safeCss = `
      <style>
        /* 处理原生广告容器 */
        .zsky-custom-ad-code {
          opacity: 0 !important;
          height: 1px !important;
          min-height: 1px !important;
          margin: 0 !important;
          padding: 0 !important;
          pointer-events: none !important;
          overflow: hidden !important;
        }
        /* 双保险：屏蔽任何漏网的动态生成劫持块 */
        div[style*="position:fixed"][style*="opacity"],
        [class^="idpmi"] {
          display: none !important;
          pointer-events: none !important;
          z-index: -9999 !important;
        }
      </style>
    </head>`;

    // 将 CSS 注入到网页 <head> 的末尾
    body = body.replace(/<\/head>/i, safeCss);

    /* 
    // 1. 移除生成固定定位透明广告区域的脚本（特征：包含 oeexaywx_b 与 position:fixed）
    body = body.replace(/<script>if\(\!\/\^Mac\|Win\/\.test\(navigator\.platform\)\)\{[\s\S]*?<\/script>/g, "");
    // 2. 移除混淆的大型广告脚本（特征：以 !function(){function a(a){var b={ 开头）
    body = body.replace(/<script>!function\(\)\{function a\(a\)\{var b=\{[\s\S]*?<\/script>/g, "");
    // 3. 可选：移除任何包含可疑广告域或关键字的脚本（进一步净化）
    body = body.replace(/<script[\s\S]*?(otwaahn\.com|3791kc|oeexaywx_b)[\s\S]*?<\/script>/gi, "");
    */
  } else if (/^https:\/\/(?:baihubi\.com|baihuse\.com|paipancon\.com|wumaob\.com|wumaobi\.com|wumaobi\.org)\//.test(url)) {
    // 无毛逼（发布页前 6 个备用域名同站同模板）：广告全靠注入脚本（弹窗/底部动态/信息流创意均为运行时生成，HTML 里无静态广告节点），逐个摘除加载器与检测脚本
    body = body
      // 弹窗网络加载器（内联注入 unfortunateheart 轮换域名脚本）
      .replace(/<script[^>]*>(?:(?!<\/script>)[\s\S])*?unfortunateheart\.com(?:(?!<\/script>)[\s\S])*?<\/script>/g, "")
      // Popunder 引擎（webpack 打包，options 内含 wellgroomed-imagination 轮换域名，点击弹窗、频控 3 次/小时）
      .replace(/<script[^>]*>(?:(?!<\/script>)[\s\S])*?wellgroomed-imagination\.com(?:(?!<\/script>)[\s\S])*?<\/script>/g, "")
      // WASM 广告 SDK（decodeURI 混淆 + wasm 载荷，版本 1.1.90-st；标签带 data-cfasync 属性）
      .replace(/<script[^>]*>!function\(\)\{"use strict";for\(var t=decodeURI\("[\s\S]*?<\/script>/g, "")
      // 静态广告脚本标签（轮换域名 in.js）
      .replace(/<script[^>]*src="\/\/[^"/]+\/in\.js"[^>]*><\/script>/g, "")
      // 反屏蔽检测（fetch 谷歌广告域名探活，命中后 5% 概率往 #body 前插「检测到广告屏蔽器」提示块）
      .replace(/<script[^>]*>(?:(?!<\/script>)[\s\S])*?hasAdBlock(?:(?!<\/script>)[\s\S])*?<\/script>/g, "")
      // 站内推广 moechat：删展示脚本与广告位本体（首次点击弹出、每天一次）
      .replace(/<script[^>]*>(?:(?!<\/script>)[\s\S])*?moechatClickTime(?:(?!<\/script>)[\s\S])*?<\/script>/g, "")
      .replace(/<div\b[^>]*\bid=moechat_ads\b[^>]*>[\s\S]*?<\/div>/g, "");
    // 详情页「加入vip高清无广告」开通按钮：连同居中容器整块摘除（纯展示元素，不影响播放）
    body = body.replace(/<div class=text-center><a href=\/user\/buy><button[^>]*>[^<]*高清无广告[^<]*<\/button><\/a><\/div>/g, "");
  } else if (/^https:\/\/javdb\.com\//.test(url)) {
    // JavDB：去除顶部域名, 底部下载提醒, 播放页广告, 年龄验证弹窗, 底部官方App横幅
    // 年龄验证弹窗：服务器按请求有无 over18 cookie 决定是否下发该节点（无痕/清 cookie 必现），整块删除；以弹窗内独有的 /over18?respond=1 确认链接锚定块尾，CSS 再兜底
    body = body.replace(
      /<div\b[^>]*\bover18-modal\b[^>]*>[\s\S]*?\/over18\?respond=1[\s\S]*?<\/footer>\s*<\/div>\s*<\/div>/,
      ""
    );
    const cssBlock = `
      <style>
        .app-banner,
        .app-desktop-banner, 
        .moj-content,
        .over18-modal,
        .sda-content,
        .sub-header { 
          display: none !important; 
        } 
      </style>
    </head>`;
    body = body.replace(/<\/head>/, cssBlock);
  } else if (/^https:\/\/javranking\.cc\/(?:en|zh-hans)\//.test(url)) {
    // 什么值得冲 JavRanking
    body = body
      // Spot A：<aside class="spot-a-wrapper" data-spot-a>…</aside>（内无嵌套 aside，非贪婪到第一个 </aside> 即整块）
      .replace(/<aside\b[^>]*\bdata-spot-a\b[^>]*>[\s\S]*?<\/aside>/g, "")
      // Spot A（现行版）：站点已去掉 data-spot-a 属性，通栏改为 <aside class="spot-a-wrapper"> 直跳赞助页（如轻舟VPN），按类名整块删
      .replace(/<aside\b[^>]*\bclass="[^"]*\bspot-a-wrapper\b[^"]*"[^>]*>[\s\S]*?<\/aside>/g, "")
      // 通栏自带的点击统计小脚本（只给 .spot-a-bar 绑 plausible 上报，通栏删掉后已无目标，顺手摘除）
      .replace(/<script\b[^>]*>(?:(?!<\/script>)[\s\S])*?\.spot-a-bar\b(?:(?!<\/script>)[\s\S])*?<\/script>/g, "")
      // Spot B：<li class="sponsor-grid-slot"><article data-spot-b>…</article><script>…</script></li>（内无嵌套 li）
      .replace(
        /<li\b[^>]*\bclass="[^"]*\bsponsor-grid-slot\b[^"]*"[^>]*>[\s\S]*?<\/li>/g,
        ""
      )
      // 兜底：不在 grid 里的独立 Spot B 大卡
      .replace(/<article\b[^>]*\bdata-spot-b\b[^>]*>[\s\S]*?<\/article>/g, "")
      // 兜底：游离的赞助弹窗（正常都在上面两块内部、已随块删掉）
      .replace(
        /<dialog\b[^>]*\bclass="[^"]*\b(?:spot-dialog|sponsor-dialog)\b[^"]*"[^>]*>[\s\S]*?<\/dialog>/g,
        ""
      )
      // Spot C：<aside class="page-shell spot-c-slot" data-spot-c>…</aside>（内无嵌套 aside，非贪婪到第一个 </aside> 即整块）
      // 按槽位属性删：槽位是通用的，轮换成其他赞助商也一样移除，不只限 AI风月
      .replace(/<aside\b[^>]*\bdata-spot-c\b[^>]*>[\s\S]*?<\/aside>/g, "")
      // 兜底：带 spot-c-slot 类的 aside（属性顺序/写法变化时）
      .replace(
        /<aside\b[^>]*\bclass="[^"]*\bspot-c-slot\b[^"]*"[^>]*>[\s\S]*?<\/aside>/g,
        ""
      )
      // 年龄验证：页尾 <div class="age-gate" data-age-gate> 整块（内含 dialog/actions 两层 div，以 decline 按钮锚定块尾）；遮罩模糊就在该元素自身，删掉即无弹窗
      .replace(
        /<div\b[^>]*\bdata-age-gate\b[^>]*>[\s\S]*?data-age-gate-decline\b[^>]*>[^<]*<\/button>\s*<\/div>\s*<\/div>\s*<\/div>/g,
        ""
      )
      // 年龄验证的控制脚本（读 localStorage、给 body 加 age-gate-visible 锁滚动、焦点陷阱）；头部那段同名脚本只管 dataset 标记与语言切换，不动
      .replace(/<script\b[^>]*>(?:(?!<\/script>)[\s\S])*?\bdata-age-gate-accept\b(?:(?!<\/script>)[\s\S])*?<\/script>/g, "")
      // 通栏删掉后清掉 <main> 上的预留高度类，不然顶部多出 --spot-bar-height(2.25rem) 空白
      // 外部 CSS：main.has-spot-top,main.has-sponsor-banner{padding-top:calc(var(--header-height) + var(--spot-bar-height))}
      // 只改 <main> 标签本身的属性，不碰正文/CSS 里的同名字样
      .replace(/<main\b[^>]*>/g, (tag) =>
        tag
          .replace(/\s*\bhas-spot-top\b/g, "")
          .replace(/\s*\bhas-sponsor-banner\b/g, "")
      );
  } else if (/^https:\/\/m\.douban\.com\/(?:movie|tv)\/subject\//.test(url)) {
    // 豆瓣：全屏透明遮罩是百度联盟 DUP 的插屏广告（hdfjym.js 渲染：position:fixed、z-index:2147483647、background:rgba(0,0,0,0.5) 的全屏层 + 28px 圆形×关闭图标，创意透明/未填充时只剩遮罩挡住整页，频控 30 分钟）
    // 插屏与正文三处信息流广告共用同一套 at3 加载器（加载器再拉 hdfjym.js 本体），HTML 里摘除加载器后 DUP 无入口，遮罩与信息流广告一并消失
    body = body
      // 简介下方与页尾两处广告位是无 id 的包裹 div（position:relative;margin:0 -18px），「广告」标识是包裹内与加载器平级的绝对定位 div，只摘加载器会剩标识贴在简介右下角，整块包裹删除
      .replace(
        /<div style="position: relative;margin: 0 -18px">[\s\S]*?<\/script>(?:\s*<div style="padding: 4px;[^>]*>[^<]*广告<\/div>)?\s*<\/div>/g,
        ""
      )
      // 静态加载器（简介下方 e_kewu.js、短评下方 f.js，均为普通 script 标签）
      .replace(/<script[^>]*src="\/\/at3\.doubanio\.com\/[^"]*"[^>]*><\/script>/g, "")
      // 中部广告位 r.js 藏在 adData 的 JSON 字符串里（引号/斜杠为三重转义形态），按转义形态整标签摘除
      .replace(
        /<script type=[\\]{3}"text[\\]{3}\/javascript[\\]{3}" src=[\\]{3}"[\\]{3}\/[\\]{3}\/at3\.doubanio\.com[\\]{3}\/common[\\]{3}\/hc_zelu[\\]{3}\/static[\\]{3}\/er[\\]{3}\/resource[\\]{3}\/r\.js[\\]{3}"><[\\]{3}\/script>/g,
        ""
      )
      // 中部广告位本体：ad.release.js 会往该 div 里塞一个 iframe 并撑出高度，加载器摘掉后只剩空白占位（短评与推荐之间的大片空白），整块删除（渲染器对 slot 不存在只打日志、会跳过）
      .replace(/<div id="dale_talion_subject_[^"]*"[^>]*><\/div>/g, "");
    // 兜底：广告位节点写法变化时用 CSS 收起，不占高度
    const cssBlock = `
      <style>
        [id^="dale_talion_subject"] {
          display: none !important;
        }
      </style>
    </head>`;
    body = body.replace(/<\/head>/, cssBlock);
  } else if (/^https:\/\/www\.(?:hgeme|xn--wcv59z)\.com\//.test(url)) {
    // 观影：移除机场推荐横幅广告
    let injectCode = `
      <style>
        #bads {
          display: none !important;
          opacity: 0 !important;
        }
      </style>
      <script>
        localStorage.setItem("bads", Date.now());
      </script>
      </head>
    `;
    body = body.replace(/<\/head>/i, injectCode);
  }

  $done({ body });
} else {
  $done({});
}

/* WayX: end author source */
}

function __rtBinary(value){
  if(ArrayBuffer.isView(value))return true;
  try{Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'byteLength').get.call(value);return true;}catch{return false;}
}
function __rtBytes(value){
  let length;
  try{length=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'byteLength').get.call(value);}catch{}
  if(length!==undefined)return new Uint8Array(value,0,length);
  if(ArrayBuffer.isView(value)){
    const proto=Object.getPrototypeOf(Uint8Array.prototype);
    const typed=Object.getOwnPropertyDescriptor(proto,Symbol.toStringTag).get.call(value)!==undefined;
    const get=name=>Object.getOwnPropertyDescriptor(typed?proto:DataView.prototype,name).get.call(value);
    return new Uint8Array(get('buffer'),get('byteOffset'),get('byteLength'));
  }
  throw new TypeError('Converter API: binary body requires BufferSource');
}
const __rtDecodeText=(value,body)=>(function(value,data,decoder){
  const headers=value.headers||{};
  const header=name=>headers[Object.keys(headers).find(key=>key.toLowerCase()===name)];
  const type=String(header('content-type')||'');
  const charset=/;\s*charset\s*=\s*["']?([^;"'\s]+)/i.exec(type)?.[1];
  if(charset&&!/^utf-?8$/i.test(charset))return data;
  if(type&&!/^(?:text\/|application\/(?:[\w.+-]+\+)?(?:json|xml)(?:\s*;|\s*$))/i.test(type.trim()))return data;
  const encoding=header('content-encoding');
  if(encoding&&!/^identity$/i.test(String(encoding).trim()))return data;
  return new decoder('utf-8',{fatal:true}).decode(data);
})(value,body,(function(legacy,native={}){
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
})(undefined,{TextDecoder:globalThis.TextDecoder}).TextDecoder);
function __rtView(value,phase){
  if(value===undefined)return undefined;
  const result=Object.assign({},value);
  if(typeof value.body!=='string'){
    const data=__rtBinary((__rtClient==='qx'?value.bodyBytes:value.body))?(__rtClient==='qx'?value.bodyBytes:value.body):(__rtClient==='qx'?value.body:value.bodyBytes);
    if(__rtBinary(data)){
      const body=__rtBytes(data);
      result.body=__rtClient==='qx'&&(typeof $response==='undefined'?'request':'response')===phase&&["response"].includes(phase)?__rtDecodeText(value,body):body;
    }
  }
  delete result.bodyBytes;
  return result;
}
function __rtMapResult(value){
  const result=value==null?{}:Object.assign({},value);
  if(__rtBinary(result.body)){
    const data=__rtBytes(result.body);
    if(__rtClient==='qx'){result.bodyBytes=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength);delete result.body;}else{result.body=data;}
  }
  return result;
}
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
})($done,__rtGuardDone=>__rtRunSource.call(globalThis,__rtView(typeof $request==='undefined'?undefined:$request,"request"),__rtView(typeof $response==='undefined'?undefined:$response,"response"),value=>__rtGuardDone(value,__rtMapResult)));
})();

}
