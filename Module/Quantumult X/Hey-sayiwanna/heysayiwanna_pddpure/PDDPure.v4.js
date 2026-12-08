/* SPDX-License-Identifier: GPL-3.0-only; ScriptHub derivative. */
(function () {
    const __rtTarget = "qx";
    const __rtHost = { request: typeof $request === 'undefined' ? undefined : $request, codecs: (function (legacy, native = {}) {
            let legacyProvider;
            const text = value => { if (typeof value === 'symbol')
                throw new TypeError('Cannot convert a Symbol to a string'); return String(value); };
            const dictionary = value => { if (value === undefined || value === null)
                return {}; if (typeof value !== 'object' && typeof value !== 'function')
                throw new TypeError('Options must be an object'); return value; };
            const arrayBufferLength = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, 'byteLength').get;
            const typedPrototype = Object.getPrototypeOf(Uint8Array.prototype), typedGet = name => Object.getOwnPropertyDescriptor(typedPrototype, name).get, dataGet = name => Object.getOwnPropertyDescriptor(DataView.prototype, name).get;
            const typedName = Object.getOwnPropertyDescriptor(typedPrototype, Symbol.toStringTag).get, typedLength = typedGet('length'), typedBuffer = typedGet('buffer'), typedOffset = typedGet('byteOffset'), typedBytes = typedGet('byteLength'), dataBuffer = dataGet('buffer'), dataOffset = dataGet('byteOffset'), dataBytes = dataGet('byteLength'), setBytes = Uint8Array.prototype.set;
            const inputBytes = value => {
                if (value === undefined)
                    return new Uint8Array(0);
                let length;
                try {
                    length = arrayBufferLength.call(value);
                }
                catch { }
                if (length !== undefined)
                    return new Uint8Array(value, 0, length);
                if (ArrayBuffer.isView(value)) {
                    const typed = typedName.call(value) !== undefined, buffer = (typed ? typedBuffer : dataBuffer).call(value), offset = (typed ? typedOffset : dataOffset).call(value), size = (typed ? typedBytes : dataBytes).call(value);
                    arrayBufferLength.call(buffer);
                    return new Uint8Array(buffer, offset, size);
                }
                throw new TypeError('Expected an ArrayBuffer or view');
            };
            const scalar = (s, index) => { let cp = s.charCodeAt(index), read = 1; if (cp >= 0xd800 && cp <= 0xdbff) {
                const low = s.charCodeAt(index + 1);
                if (low >= 0xdc00 && low <= 0xdfff) {
                    cp = 0x10000 + ((cp - 0xd800) << 10) + (low - 0xdc00);
                    read = 2;
                }
                else
                    cp = 0xfffd;
            }
            else if (cp >= 0xdc00 && cp <= 0xdfff)
                cp = 0xfffd; return { cp, read }; };
            const sequence = cp => cp <= 0x7f ? [cp] : cp <= 0x7ff ? [0xc0 | (cp >> 6), 0x80 | (cp & 63)] : cp <= 0xffff ? [0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63)] : [0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63)];
            const encoderInstances = new WeakSet();
            const encoderBrand = value => { if (!encoderInstances.has(value))
                throw new TypeError('Illegal TextEncoder receiver'); };
            class TextEncoder {
                constructor() { encoderInstances.add(this); }
                get encoding() { encoderBrand(this); return 'utf-8'; }
                encode(input = undefined) { encoderBrand(this); const s = input === undefined ? '' : text(input), out = []; for (let i = 0; i < s.length;) {
                    const point = scalar(s, i);
                    out.push(...sequence(point.cp));
                    i += point.read;
                } return new Uint8Array(out); }
                encodeInto(input, destination) { encoderBrand(this); if (arguments.length < 2)
                    throw new TypeError('Two arguments required'); const s = text(input); if (typedName.call(destination) !== 'Uint8Array')
                    throw new TypeError('Uint8Array destination required'); const capacity = typedLength.call(destination); let read = 0, written = 0; while (read < s.length) {
                    const point = scalar(s, read), bytes = sequence(point.cp);
                    if (written + bytes.length > capacity)
                        break;
                    setBytes.call(destination, bytes, written);
                    written += bytes.length;
                    read += point.read;
                } return { read, written }; }
            }
            const decoders = new WeakMap(), decoderState = value => { const state = decoders.get(value); if (!state)
                throw new TypeError('Illegal TextDecoder receiver'); return state; };
            const reset = state => { state.point = 0; state.seen = 0; state.need = 0; state.lower = 0x80; state.upper = 0xbf; };
            class TextDecoder {
                constructor(label = 'utf-8', options = undefined) {
                    const encoding = text(label).replace(/^[\t\n\f\r ]+|[\t\n\f\r ]+$/g, '').toLowerCase(), opts = dictionary(options), fatal = !!opts.fatal, ignoreBOM = !!opts.ignoreBOM;
                    let delegate;
                    if (typeof native.TextDecoder === 'function') {
                        try {
                            delegate = new native.TextDecoder(encoding, { fatal, ignoreBOM });
                        }
                        catch (error) {
                            if (error.name !== 'RangeError')
                                throw error;
                        }
                    }
                    if (!delegate && !['utf-8', 'utf8', 'unicode-1-1-utf-8', 'unicode11utf8', 'unicode20utf8', 'x-unicode20utf8'].includes(encoding)) {
                        if (!legacy)
                            throw new RangeError('Encoding provider unavailable');
                        if (!legacyProvider)
                            legacyProvider = legacy();
                        delegate = new legacyProvider.TextDecoder(encoding, { fatal, ignoreBOM });
                    }
                    const state = { fatal, ignoreBOM, delegate, stream: false, bom: false };
                    reset(state);
                    decoders.set(this, state);
                }
                get encoding() { const state = decoderState(this); return state.delegate ? state.delegate.encoding : 'utf-8'; }
                get fatal() { return decoderState(this).fatal; }
                get ignoreBOM() { return decoderState(this).ignoreBOM; }
                decode(input = undefined, options = undefined) {
                    const state = decoderState(this), bytes = inputBytes(input), opts = dictionary(options), stream = !!opts.stream, out = [];
                    if (state.delegate)
                        return state.delegate.decode(bytes, { stream });
                    if (!state.stream) {
                        reset(state);
                        state.bom = false;
                    }
                    state.stream = stream;
                    const emit = cp => { if (!state.bom) {
                        state.bom = true;
                        if (cp === 0xfeff && !state.ignoreBOM)
                            return;
                    } out.push(cp <= 0xffff ? String.fromCharCode(cp) : String.fromCharCode(0xd800 + ((cp - 0x10000) >> 10), 0xdc00 + ((cp - 0x10000) & 1023))); };
                    const error = () => { reset(state); if (state.fatal)
                        throw new TypeError('Invalid UTF-8 data'); emit(0xfffd); };
                    for (let i = 0; i < bytes.length; i++) {
                        const b = bytes[i];
                        if (!state.need) {
                            if (b <= 0x7f) {
                                emit(b);
                                continue;
                            }
                            if (b >= 0xc2 && b <= 0xdf) {
                                state.need = 1;
                                state.point = b & 31;
                                continue;
                            }
                            if (b >= 0xe0 && b <= 0xef) {
                                state.need = 2;
                                state.point = b & 15;
                                if (b === 0xe0)
                                    state.lower = 0xa0;
                                if (b === 0xed)
                                    state.upper = 0x9f;
                                continue;
                            }
                            if (b >= 0xf0 && b <= 0xf4) {
                                state.need = 3;
                                state.point = b & 7;
                                if (b === 0xf0)
                                    state.lower = 0x90;
                                if (b === 0xf4)
                                    state.upper = 0x8f;
                                continue;
                            }
                            error();
                            continue;
                        }
                        if (b < state.lower || b > state.upper) {
                            error();
                            i--;
                            continue;
                        }
                        state.lower = 0x80;
                        state.upper = 0xbf;
                        state.point = (state.point << 6) | (b & 63);
                        state.seen++;
                        if (state.seen === state.need) {
                            const cp = state.point;
                            reset(state);
                            emit(cp);
                        }
                    }
                    if (!stream && state.need)
                        error();
                    return out.join('');
                }
            }
            const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
            class PortableInvalidCharacterError extends Error {
                get name() { return 'InvalidCharacterError'; }
                get code() { return 5; }
                get [Symbol.toStringTag]() { return 'DOMException'; }
            }
            const invalid = () => { throw typeof DOMException === 'function' ? new DOMException('Invalid Base64 character', 'InvalidCharacterError') : new PortableInvalidCharacterError('Invalid Base64 character'); };
            function atob(value) { if (!arguments.length)
                throw new TypeError('One argument required'); let s = text(value).replace(/[\t\n\f\r ]/g, ''); if (s.length % 4 === 0)
                s = s.replace(/==?$/, ''); if (s.length % 4 === 1 || /[^A-Za-z0-9+/]/.test(s))
                invalid(); let bits = 0, buffer = 0, out = ''; for (let i = 0; i < s.length; i++) {
                buffer = (buffer << 6) | alphabet.indexOf(s[i]);
                bits += 6;
                if (bits >= 8) {
                    bits -= 8;
                    out += String.fromCharCode((buffer >> bits) & 255);
                }
            } return out; }
            function btoa(value) { if (!arguments.length)
                throw new TypeError('One argument required'); const s = text(value); let out = ''; for (let i = 0; i < s.length; i += 3) {
                const a = s.charCodeAt(i), b = s.charCodeAt(i + 1), c = s.charCodeAt(i + 2);
                if (a > 255 || b > 255 || c > 255)
                    invalid();
                const word = (a << 16) | ((b || 0) << 8) | (c || 0);
                out += alphabet[(word >>> 18) & 63] + alphabet[(word >>> 12) & 63] + (i + 1 < s.length ? alphabet[(word >>> 6) & 63] : '=') + (i + 2 < s.length ? alphabet[word & 63] : '=');
            } return out; }
            return { TextEncoder, TextDecoder, atob, btoa };
        })((undefined), { TextDecoder: typeof TextDecoder === 'undefined' ? undefined : TextDecoder }), response: typeof $response === 'undefined' ? undefined : $response, done: $done, task: typeof $task === 'undefined' ? undefined : $task, prefs: typeof $prefs === 'undefined' ? undefined : $prefs, environment: typeof $environment === 'undefined' ? undefined : $environment, global: globalThis };
    const __rtContexts = { "request": { "qx": { "apiPlan": { "source": { "responseStatus": "status", "responseTrailers": "h2_trailers", "scriptStartTime": "date", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": true }, "http": { "responseTrailers": "h2_trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "node", "timeoutMs": 1, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": true } }, "notification": { "root": "$notification.post", "open": "openUrl", "media": "mediaUrl", "action": null, "openAction": null, "stringLink": true, "delay": true }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "typed" }, "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" }, "qxHttp": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "methods": ["get", "post", "put", "delete", "head", "options", "patch"] }, "phase": "request", "responseBody": false, "name": "拼多多弹窗与红点本地秒空" } }, "response": { "qx": { "apiPlan": { "source": { "responseStatus": "status", "responseTrailers": "h2_trailers", "scriptStartTime": "date", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": true }, "http": { "responseTrailers": "h2_trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "node", "timeoutMs": 1, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": true } }, "notification": { "root": "$notification.post", "open": "openUrl", "media": "mediaUrl", "action": null, "openAction": null, "stringLink": true, "delay": true }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "typed" }, "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" }, "qxHttp": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "methods": ["get", "post", "put", "delete", "head", "options", "patch"] }, "phase": "response", "responseBody": true, "name": "拼多多核心页面净化" } } }, __rtConfig = __rtContexts[__rtHost.response === undefined ? 'request' : 'response']?.[__rtTarget];
    if (!__rtConfig)
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($request, $task, $prefs, $persistentStore, $response, $done, $argument) {
            (() => {
                const url = (typeof $request !== "undefined" && $request && $request.url) || "";
                const IS_QX = typeof $task !== "undefined" || (typeof $prefs !== "undefined" && typeof $persistentStore === "undefined");
                if (typeof $response === "undefined") {
                    const LOCAL = [
                        [/\/api\/growth\/nagato\/app\/index\/gather(?:\?|$)/, '{"newer_index_banner":{"valid_data":false},"push_banner":{"valid_data":false}}'],
                        [/\/api\/light\/live_tab\/query\/live_red_dot(?:\?|$)/, '{"success":true,"error_code":1000000,"result":{"red_dot_result_list":[]}}'],
                        [/\/api\/(?:aquarius|flow)\/hungary\/(?:window\/)?global\//, '{"result":{"list":[]},"list":[]}'],
                        [/\/api\/(?:oak\/integration\/render\/banner_popup|goods_detail_lego_pages\/get_config\/banner_popup)(?:\?|$)/, '{}']
                    ];
                    for (const [re, b] of LOCAL) {
                        if (re.test(url)) {
                            const headers = { "Content-Type": "application/json" };
                            return IS_QX
                                ? $done({ status: "HTTP/1.1 200 OK", headers, body: b })
                                : $done({ response: { status: 200, headers, body: b } });
                        }
                    }
                    return $done({});
                }
                if (!$response || typeof $response.body !== "string" || $response.body.length < 2) {
                    return $done({});
                }
                const rawBody = $response.body;
                const args = {
                    keep_chat: 1,
                    keep_cat_tab: 0,
                    clean_top_opts: 2,
                    hide_icon_set: 1,
                    hide_banners: 1,
                    keep_subsidy: 0,
                    clean_personal: 1,
                    clean_feed_ad: 1,
                    hide_ai: 0
                };
                const ARG_MAP = {
                    "保留底栏聊天": "keep_chat", keep_chat: "keep_chat",
                    "保留底栏分类": "keep_cat_tab", keep_cat_tab: "keep_cat_tab",
                    "精简首页顶栏": "clean_top_opts", clean_top_opts: "clean_top_opts",
                    "隐藏首页金刚区": "hide_icon_set", hide_icon_set: "hide_icon_set",
                    "隐藏大促横幅与补贴栏": "hide_banners", hide_banners: "hide_banners",
                    "保留百亿补贴入口": "keep_subsidy", keep_subsidy: "keep_subsidy",
                    "精简个人中心": "clean_personal", clean_personal: "clean_personal",
                    "去除信息流广告": "clean_feed_ad", clean_feed_ad: "clean_feed_ad",
                    "隐藏商品页问一问": "hide_ai", hide_ai: "hide_ai"
                };
                const TOP_OPT_LABELS = {
                    "保留文字分类去图标": 2,
                    "仅留推荐": 1,
                    "保持原样": 0
                };
                const applyPddArg = (rawK, rawV) => {
                    const mapped = ARG_MAP[rawK];
                    if (!mapped || rawV === undefined || rawV === null || rawV === "")
                        return;
                    if (typeof rawV === "boolean") {
                        args[mapped] = rawV ? 1 : 0;
                        return;
                    }
                    const s = String(rawV).trim();
                    if (!s || s.startsWith("{{{"))
                        return;
                    if (s === "true") {
                        args[mapped] = 1;
                        return;
                    }
                    if (s === "false") {
                        args[mapped] = 0;
                        return;
                    }
                    if (mapped === "clean_top_opts" && Object.prototype.hasOwnProperty.call(TOP_OPT_LABELS, s)) {
                        args[mapped] = TOP_OPT_LABELS[s];
                        return;
                    }
                    const n = Number(s);
                    args[mapped] = Number.isNaN(n) ? s : n;
                };
                if (typeof $argument === "object" && $argument !== null) {
                    for (const k of Object.keys($argument))
                        applyPddArg(k, $argument[k]);
                }
                else {
                    let argStr = typeof $argument === "string" ? $argument : "";
                    if (!argStr && typeof $prefs !== "undefined") {
                        try {
                            argStr = $prefs.valueForKey("PDDPure_args") || "";
                        }
                        catch (_) { }
                    }
                    const trimmed = argStr.trim();
                    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
                        try {
                            const parsedObj = JSON.parse(trimmed);
                            if (parsedObj && typeof parsedObj === "object") {
                                for (const k of Object.keys(parsedObj))
                                    applyPddArg(k, parsedObj[k]);
                            }
                        }
                        catch (_) { }
                    }
                    else if (trimmed.length > 0) {
                        for (const pair of trimmed.split("&")) {
                            const eq = pair.indexOf("=");
                            if (eq <= 0)
                                continue;
                            let k = pair.slice(0, eq).trim();
                            let v = pair.slice(eq + 1).trim();
                            try {
                                k = decodeURIComponent(k);
                            }
                            catch (_) { }
                            try {
                                v = decodeURIComponent(v);
                            }
                            catch (_) { }
                            applyPddArg(k, v);
                        }
                    }
                }
                const JSON_TOKEN_BIGINT_RE = /"(?:\\.|[^"\\])*"|(-?\d{16,})(?!\s*[.eE\d])/g;
                const BIGINT_UNQUOTE_RE = /"__PDD_BI_(-?\d{16,})__"/g;
                function parseSafe(str) {
                    const safeStr = str.replace(JSON_TOKEN_BIGINT_RE, (match, num) => (num ? `"__PDD_BI_${num}__"` : match));
                    return JSON.parse(safeStr);
                }
                function stringifySafe(obj) {
                    return JSON.stringify(obj).replace(BIGINT_UNQUOTE_RE, "$1");
                }
                function cleanLinkPage(link) {
                    return String(link || "").split("?")[0].split("#")[0].replace(/^\/+/, "");
                }
                try {
                    if (url.includes("/waybill/red_packet/goods_list")) {
                        return $done({ body: rawBody.replace(/"list"\s*:\s*\[[\s\S]*\]/, '"list":[]') });
                    }
                    if (url.includes("/api/alexa/cells/hub/")) {
                        if (!args.clean_feed_ad)
                            return $done({});
                        if (!rawBody.includes('"need_ad_logo":true') && !rawBody.includes('"card_type"')) {
                            const quickObj = parseSafe(rawBody);
                            const gl = quickObj && quickObj.data && quickObj.data.goods_list;
                            if (!Array.isArray(gl))
                                return $done({});
                            const hasNonGoodsBanner = gl.some((it) => !it || (it.type !== undefined && it.type !== 0 && !(it.data && it.data.goods_id)));
                            if (!hasNonGoodsBanner)
                                return $done({});
                            quickObj.data.goods_list = gl.filter((it) => it && (it.type === undefined || it.type === 0 || Boolean(it.data && it.data.goods_id)));
                            return $done({ body: stringifySafe(quickObj) });
                        }
                    }
                    if (url.includes("/api/oak/integration/render")) {
                        const needAi = args.hide_ai && rawBody.includes('"ai_entrance"');
                        if (!needAi && !/"(?:bottom_section_list|bottom_section|float_info)"/.test(rawBody))
                            return $done({});
                    }
                    const obj = parseSafe(rawBody);
                    if (!obj || typeof obj !== "object")
                        return $done({});
                    let modified = false;
                    if (url.includes("/api/alexa/homepage/hub")) {
                        const res = obj.result || obj;
                        if (res && typeof res === "object") {
                            const allowedLinks = new Set(["index.html", "personal.html"]);
                            if (args.keep_chat)
                                allowedLinks.add("chat_list.html");
                            if (args.keep_cat_tab)
                                allowedLinks.add("classification.html");
                            for (const tabKey of ["bottom_tabs", "buffer_bottom_tabs"]) {
                                if (Array.isArray(res[tabKey])) {
                                    const nextTabs = res[tabKey]
                                        .filter((t) => t && allowedLinks.has(cleanLinkPage(t.link)))
                                        .map((t) => {
                                        const copy = Object.assign({}, t);
                                        copy.gif_image = "";
                                        copy.gif_image_selected = "";
                                        delete copy.badge;
                                        delete copy.red_spot;
                                        delete copy.corner_flag;
                                        return copy;
                                    });
                                    if (nextTabs.length >= 2) {
                                        res[tabKey] = nextTabs;
                                        modified = true;
                                    }
                                }
                            }
                            for (const skinKey of ["bottom_skin", "selected_bottom_skin", "top_skin", "icon_set_skin", "home_screen_skin"]) {
                                if (skinKey in res) {
                                    delete res[skinKey];
                                    modified = true;
                                }
                            }
                            res.is_default_skin = true;
                            if (Array.isArray(res.all_top_opts)) {
                                if (args.clean_top_opts === 1) {
                                    const onlyRec = res.all_top_opts.filter((o) => o && (o.tab_id === 1 || o.id === 0 || o.opt_name === "推荐" || cleanLinkPage(o.url) === "index.html"));
                                    if (onlyRec.length > 0) {
                                        for (const item of onlyRec) {
                                            delete item.image;
                                            delete item.selected_image;
                                            delete item.width;
                                            delete item.height;
                                        }
                                        res.all_top_opts = onlyRec;
                                        res.preload_top_tab_id_list = [];
                                        res.top_opt_preload_num = 0;
                                        modified = true;
                                    }
                                }
                                else if (args.clean_top_opts === 2) {
                                    for (const item of res.all_top_opts) {
                                        if (item && typeof item === "object") {
                                            if ("image" in item || "selected_image" in item) {
                                                delete item.image;
                                                delete item.selected_image;
                                                delete item.width;
                                                delete item.height;
                                                modified = true;
                                            }
                                        }
                                    }
                                }
                            }
                            if (args.hide_icon_set) {
                                for (const ik of ["icon_set", "slide_icon_set", "icon_fold_zone"]) {
                                    if (ik in res) {
                                        delete res[ik];
                                        modified = true;
                                    }
                                }
                            }
                            if (args.hide_banners) {
                                res.carousel_banner_visible = false;
                                if (res.template_ext && typeof res.template_ext === "object" && res.template_ext.is_show_mc) {
                                    res.template_ext.is_show_mc = false;
                                    modified = true;
                                }
                                if (res.timeline_visible) {
                                    res.timeline_visible = false;
                                    modified = true;
                                }
                                for (const directKey of [
                                    "recommend_fresh_info",
                                    "recommend_fresh_info_lite",
                                    "irregular_banner",
                                    "irregular_banner_dy",
                                    "new_user_zone",
                                    "new_user_zone_dy",
                                    "new_user_zone_v2",
                                    "old_user_zone",
                                    "old_user_zone_dy",
                                    "old_user_zone_v2",
                                    "ad_module",
                                    "timeline"
                                ]) {
                                    if (directKey in res) {
                                        delete res[directKey];
                                        modified = true;
                                    }
                                }
                                if (!args.keep_subsidy) {
                                    for (const subKey of ["billion_subsidy_entrance", "billion_subsidy_entrance_dy", "billion_subsidy_entrance_lite"]) {
                                        if (subKey in res) {
                                            delete res[subKey];
                                            modified = true;
                                        }
                                    }
                                }
                                if (res.dy_module && typeof res.dy_module === "object") {
                                    for (const dk of Object.keys(res.dy_module)) {
                                        if (args.keep_subsidy && dk.includes("billion_subsidy"))
                                            continue;
                                        delete res.dy_module[dk];
                                        modified = true;
                                    }
                                }
                                if (Array.isArray(res.module_order)) {
                                    const dropModules = new Set([
                                        "irregular_banner_dy",
                                        "irregular_banner",
                                        "new_user_zone",
                                        "new_user_zone_dy",
                                        "new_user_zone_v2",
                                        "old_user_zone",
                                        "old_user_zone_dy",
                                        "old_user_zone_v2",
                                        "ad_module",
                                        "jiyun_entrance",
                                        "community_goods",
                                        "timeline",
                                        "recommend_fresh_info",
                                        "recommend_fresh_info_lite",
                                        "fresh_info",
                                        "maicai_entrance"
                                    ]);
                                    if (args.hide_icon_set) {
                                        dropModules.add("icon_set");
                                        dropModules.add("slide_icon_set");
                                        dropModules.add("icon_fold_zone");
                                    }
                                    if (!args.keep_subsidy) {
                                        dropModules.add("billion_subsidy_entrance");
                                        dropModules.add("billion_subsidy_entrance_dy");
                                        dropModules.add("billion_subsidy_entrance_lite");
                                    }
                                    const beforeLen = res.module_order.length;
                                    res.module_order = res.module_order.filter((m) => {
                                        if (!m || !m.module_name)
                                            return false;
                                        const mn = String(m.module_name);
                                        if (dropModules.has(mn))
                                            return false;
                                        if (mn.includes("fresh_info") || mn.includes("maicai"))
                                            return false;
                                        if (!args.keep_subsidy && mn.includes("billion_subsidy"))
                                            return false;
                                        return true;
                                    });
                                    if (res.module_order.length !== beforeLen)
                                        modified = true;
                                }
                                if (res.search_bar_hot_query && typeof res.search_bar_hot_query === "object") {
                                    res.search_bar_hot_query.hotqs = [];
                                    res.search_bar_hot_query.items = [];
                                    delete res.search_bar_hot_query.shade;
                                    res.search_bar_hot_query.title = "搜索商品";
                                    modified = true;
                                }
                            }
                        }
                    }
                    else if (url.includes("/api/alexa/cells/hub/")) {
                        if (args.clean_feed_ad && obj.data && Array.isArray(obj.data.goods_list)) {
                            const before = obj.data.goods_list.length;
                            obj.data.goods_list = obj.data.goods_list.filter((item) => {
                                if (!item)
                                    return false;
                                const d = item.data || {};
                                if (item.need_ad_logo === true || d.need_ad_logo === true)
                                    return false;
                                if (item.type !== undefined && item.type !== 0 && !d.goods_id)
                                    return false;
                                if (item.card_type && item.card_type !== "goods" && /ad|banner|subject|marketing/i.test(String(item.card_type)))
                                    return false;
                                return true;
                            });
                            if (obj.data.goods_list.length !== before)
                                modified = true;
                        }
                        else {
                            return $done({});
                        }
                    }
                    else if (url.includes("/api/philo/personal/hub")) {
                        if (args.clean_personal) {
                            for (const k of [
                                "monthly_card_entrance", "personal_center_style_v2_vo",
                                "activity_section", "floating_window", "marketing_banner_vo",
                                "irregular_banner", "new_user_zone", "recommend_header",
                                "personal_banner"
                            ]) {
                                if (k in obj) {
                                    delete obj[k];
                                    modified = true;
                                }
                                if (obj.result && k in obj.result) {
                                    delete obj.result[k];
                                    modified = true;
                                }
                            }
                            const target = obj.result || obj;
                            if (target.icon_set && typeof target.icon_set === "object") {
                                if ("icons" in target.icon_set) {
                                    delete target.icon_set.icons;
                                    modified = true;
                                }
                                if ("service_section" in target.icon_set) {
                                    delete target.icon_set.service_section;
                                    modified = true;
                                }
                                if (Array.isArray(target.icon_set.top_personal_icons) && target.icon_set.top_personal_icons.length > 0) {
                                    const junkNames = /(果园|牧场|视频|消消乐|短剧|火车票|买菜|抽奖|领现金|省钱月卡|大转盘|免单)/;
                                    target.icon_set.top_personal_icons = target.icon_set.top_personal_icons
                                        .filter((ic) => ic && !junkNames.test(String(ic.title || ic.name || "")))
                                        .map((ic) => {
                                        const copy = Object.assign({}, ic);
                                        delete copy.red_spot;
                                        delete copy.corner_flag;
                                        delete copy.sub_title;
                                        delete copy.badge;
                                        return copy;
                                    });
                                    modified = true;
                                }
                            }
                            if (target.order_section && typeof target.order_section === "object") {
                                for (const ok of ["banner", "order_banner", "promotion_banner", "marketing_tip", "foot_banner"]) {
                                    if (ok in target.order_section) {
                                        delete target.order_section[ok];
                                        modified = true;
                                    }
                                }
                            }
                        }
                    }
                    else if (url.includes("/api/oak/integration/render")) {
                        if ("bottom_section_list" in obj) {
                            delete obj.bottom_section_list;
                            modified = true;
                        }
                        if (obj.ui && typeof obj.ui === "object") {
                            if ("bottom_section" in obj.ui) {
                                delete obj.ui.bottom_section;
                                modified = true;
                            }
                            if (obj.ui.live_section && "float_info" in obj.ui.live_section) {
                                delete obj.ui.live_section.float_info;
                                modified = true;
                            }
                        }
                        if (args.hide_ai && obj.control && typeof obj.control === "object" && "ai_entrance" in obj.control) {
                            delete obj.control.ai_entrance;
                            obj.control.ai_assistant_enable = false;
                            modified = true;
                        }
                    }
                    else if (url.includes("/api/aristotle/order_list_v")) {
                        if (Array.isArray(obj.orders)) {
                            for (const ord of obj.orders) {
                                if (ord && Array.isArray(ord.order_buttons)) {
                                    for (const btn of ord.order_buttons) {
                                        if (btn && "order_growth_tip" in btn) {
                                            delete btn.order_growth_tip;
                                            modified = true;
                                        }
                                    }
                                }
                            }
                        }
                    }
                    else if (url.includes("/order/")) {
                        if ("marketing_banner_vo" in obj) {
                            delete obj.marketing_banner_vo;
                            modified = true;
                        }
                        if (obj.shipping && "banner_above_recommend" in obj.shipping) {
                            delete obj.shipping.banner_above_recommend;
                            modified = true;
                        }
                    }
                    else if (/\/search(?:\?|$)/.test(url)) {
                        if ("expansion" in obj) {
                            delete obj.expansion;
                            modified = true;
                        }
                    }
                    return $done(modified ? { body: stringifySafe(obj) } : {});
                }
                catch (_) {
                    return $done({});
                }
            })();
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request), Object.prototype.hasOwnProperty.call(__rtScope, "$task") ? __rtScope["$task"] : (typeof $task === 'undefined' ? undefined : $task), Object.prototype.hasOwnProperty.call(__rtScope, "$prefs") ? __rtScope["$prefs"] : (typeof $prefs === 'undefined' ? undefined : $prefs), Object.prototype.hasOwnProperty.call(__rtScope, "$persistentStore") ? __rtScope["$persistentStore"] : (typeof $persistentStore === 'undefined' ? undefined : $persistentStore), Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done), Object.prototype.hasOwnProperty.call(__rtScope, "$argument") ? __rtScope["$argument"] : (typeof $argument === 'undefined' ? undefined : $argument));
    });
    const __rtApplyApis = (0, function (config, host, run) {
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
                    const out = { statusCode: status(native["statusCode"]), headers: headerView(native.headers || {}) };
                    if (binary(data)) {
                        out.bodyBytes = buffer(data);
                        if (typeof native.body === 'string')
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
                {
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
            });
        }
        const http = {};
        const nativeStore = host.prefs;
        const storageKey = key => {
            if (key === undefined) {
                const name = config.name || (false);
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
        const prefKey = key => typeof key === 'string' ? key : fail('QX storage requires an explicit String key');
        const prefs = { valueForKey: key => store.read(prefKey(key)), setValueForKey: (value, key) => {
                key = prefKey(key);
                if (typeof value !== 'string')
                    return fail('QX storage value must be String');
                return store.write(value, key);
            }, removeValueForKey: key => nativeStore["removeValueForKey"](prefKey(key)) };
        ;
        ;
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
        }
        ;
        const overlay = {
            $request: request, $response: response, $done: done,
            $task: { fetch: taskFetch },
            $prefs: prefs, $persistentStore: store,
            $argument: argument
        };
        return run.call(host.global, overlay);
    });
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
    })(__rtHost.done, __rtGuardDone => {
        __rtHost.done = __rtGuardDone;
        return __rtApplyApis(__rtConfig, __rtHost, __rtRunSource);
    });
})();
