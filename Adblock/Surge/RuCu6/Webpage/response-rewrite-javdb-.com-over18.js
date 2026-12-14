/* SPDX-License-Identifier: GPL-3.0-only */
if (typeof $response === 'undefined' || $response?.status !== 200) {
    $done({});
}
else {
    (function () {
        if ((typeof $response === 'undefined') !== false)
            throw new Error('Unregistered HTTP source/target declaration');
        function __rtRunSource($request, $response, $done) {
            const url = $request.url;
            const isHtml = /^\s*<!DOCTYPE html>/i.test($response.body);
            if (isHtml) {
                let body = $response.body;
                if (/^https:\/\/(?:18hlw\.com|8olbt\.imsatcmn\.cc|heiliao\.com)\//.test(url)) {
                    body = body
                        .replace(/window\.__SSP_ENABLED__\s*=\s*true/, "window.__SSP_ENABLED__ = false")
                        .replace(/<script[^>]*\bsrc="[^"]*(?:ssp-site|ssp-bootstrap|pgx-renderer|bottom-popup-ads-core|bottom_popup_poll|web-sdk-)[^"]*"[^>]*><\/script>/g, "");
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
                }
                else if (/^https:\/\/(?:[a-z]{8}\.111107\d\.xyz|yhg007\.com)\/hash\/(?:[a-fA-F0-9]{40}|[A-Z2-7]{32})\.html/.test(url)) {
                    const ta = body.match(/(<textarea\b[^>]*\bid="magnetLink"[^>]*>)([\s\S]*?)(<\/textarea>)/i);
                    if (ta) {
                        const hm = ta[1].match(/\bdata-hash="([^"]+)"/i);
                        if (hm)
                            body = body.replace(ta[0], ta[1] + `magnet:?xt=urn:btih:${hm[1]}` + ta[3]);
                    }
                    body = body
                        .replace(/<section\b[^>]*\baria-label="移花宫引路人"[^>]*>[\s\S]*?<\/section>/g, "")
                        .replace(/<section\b[^>]*\baria-label="推荐应用"[^>]*>[\s\S]*?<\/section>/g, "")
                        .replace(/<div class="tbox">\s*<div class="ssbox">\s*<div class="title">\s*<h3>使用磁力链接<\/h3>\s*<\/div>[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/g, "")
                        .replace(/<div class="zsky-terminal-code-ad-root"[^>]*><!--zsky-terminal-code-ad:start-->[\s\S]*?<!--zsky-terminal-code-ad:end--><\/div>/g, "");
                }
                else if (/^https:\/\/(?:[a-z]{8}\.111107\d\.xyz|yhg007\.com)\/search-[^/]+\.html/.test(url)) {
                    body = body.replace(/z-index:10;/g, "z-index:-9999;pointer-events:none;");
                    body = body.replace(/opacity:0.01;/g, "opacity:0;pointer-events:none;");
                    body = body.replace(/(<script[^>]*data-zsky-ad-code[^>]*>)([\s\S]*?)(<\/script>)/gi, "$1/* ad blocked */$3");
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
                    body = body.replace(/<\/head>/i, safeCss);
                }
                else if (/^https:\/\/(?:baihubi\.com|baihuse\.com|paipancon\.com|wumaob\.com|wumaobi\.com|wumaobi\.org)\//.test(url)) {
                    body = body
                        .replace(/<script[^>]*>(?:(?!<\/script>)[\s\S])*?unfortunateheart\.com(?:(?!<\/script>)[\s\S])*?<\/script>/g, "")
                        .replace(/<script[^>]*>(?:(?!<\/script>)[\s\S])*?wellgroomed-imagination\.com(?:(?!<\/script>)[\s\S])*?<\/script>/g, "")
                        .replace(/<script[^>]*>!function\(\)\{"use strict";for\(var t=decodeURI\("[\s\S]*?<\/script>/g, "")
                        .replace(/<script[^>]*src="\/\/[^"/]+\/in\.js"[^>]*><\/script>/g, "")
                        .replace(/<script[^>]*>(?:(?!<\/script>)[\s\S])*?hasAdBlock(?:(?!<\/script>)[\s\S])*?<\/script>/g, "")
                        .replace(/<script[^>]*>(?:(?!<\/script>)[\s\S])*?moechatClickTime(?:(?!<\/script>)[\s\S])*?<\/script>/g, "")
                        .replace(/<div\b[^>]*\bid=moechat_ads\b[^>]*>[\s\S]*?<\/div>/g, "");
                    body = body.replace(/<div class=text-center><a href=\/user\/buy><button[^>]*>[^<]*高清无广告[^<]*<\/button><\/a><\/div>/g, "");
                }
                else if (/^https:\/\/javdb\.com\//.test(url)) {
                    body = body.replace(/<div\b[^>]*\bover18-modal\b[^>]*>[\s\S]*?\/over18\?respond=1[\s\S]*?<\/footer>\s*<\/div>\s*<\/div>/, "");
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
                }
                else if (/^https:\/\/javranking\.cc\/(?:en|zh-hans)\//.test(url)) {
                    body = body
                        .replace(/<aside\b[^>]*\bdata-spot-a\b[^>]*>[\s\S]*?<\/aside>/g, "")
                        .replace(/<aside\b[^>]*\bclass="[^"]*\bspot-a-wrapper\b[^"]*"[^>]*>[\s\S]*?<\/aside>/g, "")
                        .replace(/<script\b[^>]*>(?:(?!<\/script>)[\s\S])*?\.spot-a-bar\b(?:(?!<\/script>)[\s\S])*?<\/script>/g, "")
                        .replace(/<li\b[^>]*\bclass="[^"]*\bsponsor-grid-slot\b[^"]*"[^>]*>[\s\S]*?<\/li>/g, "")
                        .replace(/<article\b[^>]*\bdata-spot-b\b[^>]*>[\s\S]*?<\/article>/g, "")
                        .replace(/<dialog\b[^>]*\bclass="[^"]*\b(?:spot-dialog|sponsor-dialog)\b[^"]*"[^>]*>[\s\S]*?<\/dialog>/g, "")
                        .replace(/<aside\b[^>]*\bdata-spot-c\b[^>]*>[\s\S]*?<\/aside>/g, "")
                        .replace(/<aside\b[^>]*\bclass="[^"]*\bspot-c-slot\b[^"]*"[^>]*>[\s\S]*?<\/aside>/g, "")
                        .replace(/<div\b[^>]*\bdata-age-gate\b[^>]*>[\s\S]*?data-age-gate-decline\b[^>]*>[^<]*<\/button>\s*<\/div>\s*<\/div>\s*<\/div>/g, "")
                        .replace(/<script\b[^>]*>(?:(?!<\/script>)[\s\S])*?\bdata-age-gate-accept\b(?:(?!<\/script>)[\s\S])*?<\/script>/g, "")
                        .replace(/<main\b[^>]*>/g, (tag) => tag
                        .replace(/\s*\bhas-spot-top\b/g, "")
                        .replace(/\s*\bhas-sponsor-banner\b/g, ""));
                }
                else if (/^https:\/\/m\.douban\.com\/(?:movie|tv)\/subject\//.test(url)) {
                    body = body
                        .replace(/<div style="position: relative;margin: 0 -18px">[\s\S]*?<\/script>(?:\s*<div style="padding: 4px;[^>]*>[^<]*广告<\/div>)?\s*<\/div>/g, "")
                        .replace(/<script[^>]*src="\/\/at3\.doubanio\.com\/[^"]*"[^>]*><\/script>/g, "")
                        .replace(/<script type=[\\]{3}"text[\\]{3}\/javascript[\\]{3}" src=[\\]{3}"[\\]{3}\/[\\]{3}\/at3\.doubanio\.com[\\]{3}\/common[\\]{3}\/hc_zelu[\\]{3}\/static[\\]{3}\/er[\\]{3}\/resource[\\]{3}\/r\.js[\\]{3}"><[\\]{3}\/script>/g, "")
                        .replace(/<div id="dale_talion_subject_[^"]*"[^>]*><\/div>/g, "");
                    const cssBlock = `
      <style>
        [id^="dale_talion_subject"] {
          display: none !important;
        }
      </style>
    </head>`;
                    body = body.replace(/<\/head>/, cssBlock);
                }
                else if (/^https:\/\/www\.(?:hgeme|xn--wcv59z)\.com\//.test(url)) {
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
            }
            else {
                $done({});
            }
        }
        function __rtBinary(value) {
            if (ArrayBuffer.isView(value))
                return true;
            try {
                Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, 'byteLength').get.call(value);
                return true;
            }
            catch {
                return false;
            }
        }
        function __rtBytes(value) {
            let length;
            try {
                length = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, 'byteLength').get.call(value);
            }
            catch { }
            if (length !== undefined)
                return new Uint8Array(value, 0, length);
            if (ArrayBuffer.isView(value)) {
                const proto = Object.getPrototypeOf(Uint8Array.prototype);
                const typed = Object.getOwnPropertyDescriptor(proto, Symbol.toStringTag).get.call(value) !== undefined;
                const get = name => Object.getOwnPropertyDescriptor(typed ? proto : DataView.prototype, name).get.call(value);
                return new Uint8Array(get('buffer'), get('byteOffset'), get('byteLength'));
            }
            throw new TypeError('Converter API: binary body requires BufferSource');
        }
        function __rtView(value) {
            if (value === undefined)
                return undefined;
            const result = Object.assign({}, value);
            if (typeof value.body !== 'string') {
                const data = __rtBinary(value.body) ? value.body : value.bodyBytes;
                if (__rtBinary(data)) {
                    const body = __rtBytes(data);
                    result.body = body;
                }
            }
            delete result.bodyBytes;
            return result;
        }
        function __rtMapResult(value) {
            const result = value == null ? {} : Object.assign({}, value);
            if (__rtBinary(result.body)) {
                const data = __rtBytes(result.body);
                result.body = data;
            }
            return result;
        }
        return (function (nativeDone, run) {
            let attempted = false, nativeFailed = false, nativeError;
            const done = (value, map) => {
                if (attempted)
                    return;
                if (map)
                    value = map(value);
                attempted = true;
                try {
                    return nativeDone(value);
                }
                catch (error) {
                    nativeFailed = true;
                    nativeError = error;
                    throw error;
                }
            };
            const recover = error => {
                if (nativeFailed && error === nativeError)
                    throw error;
                try {
                    if (typeof console !== 'undefined' && typeof console.log === 'function')
                        console.log('[CONV] HTTP script failed; ' + (attempted ? 'completion already submitted' : 'passing through unchanged'), error);
                }
                catch { }
                if (!attempted)
                    return done({});
            };
            try {
                const result = run(done);
                return result && typeof result.then === 'function' ? Promise.resolve(result).catch(recover) : result;
            }
            catch (error) {
                return recover(error);
            }
        })($done, __rtGuardDone => __rtRunSource.call(globalThis, __rtView(typeof $request === 'undefined' ? undefined : $request), __rtView(typeof $response === 'undefined' ? undefined : $response), value => __rtGuardDone(value, __rtMapResult)));
    })();
}
