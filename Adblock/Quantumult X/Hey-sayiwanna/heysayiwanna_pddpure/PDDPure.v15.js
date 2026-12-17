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
    const __rtContexts = { "request": { "qx": { "apiPlan": { "source": { "responseStatus": "status", "responseTrailers": "h2_trailers", "scriptStartTime": "date", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": true }, "http": { "responseTrailers": "h2_trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "node", "timeoutMs": 1, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": true } }, "notification": { "root": "$notification.post", "open": "openUrl", "media": "mediaUrl", "action": null, "openAction": null, "stringLink": true, "delay": true }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "typed" }, "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" }, "qxHttp": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "methods": ["get", "post", "put", "delete", "head", "options", "patch"] }, "phase": "request", "responseBody": false, "name": "PDDPure.v15.js" } }, "response": { "qx": { "apiPlan": { "source": { "responseStatus": "status", "responseTrailers": "h2_trailers", "scriptStartTime": "date", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": true }, "http": { "responseTrailers": "h2_trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "node", "timeoutMs": 1, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": true } }, "notification": { "root": "$notification.post", "open": "openUrl", "media": "mediaUrl", "action": null, "openAction": null, "stringLink": true, "delay": true }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "typed" }, "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" }, "qxHttp": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "methods": ["get", "post", "put", "delete", "head", "options", "patch"] }, "phase": "response", "responseBody": true, "name": "拼多多核心页面净化" } } }, __rtConfig = __rtContexts[__rtHost.response === undefined ? 'request' : 'response']?.[__rtTarget];
    if (!__rtConfig)
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($request, $task, $prefs, $persistentStore, $response, $done) {
            (() => {
                const url = (typeof $request !== "undefined" && $request && $request.url) || "";
                const IS_QX = typeof $task !== "undefined" || (typeof $prefs !== "undefined" && typeof $persistentStore === "undefined");
                const SET_KEY = "PDDPure_settings";
                const SET_URL = "https://m.pinduoduo.net/pddpure/settings.html";
                const SET_ICON = "https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/PDD/pddpure-settings.png";
                const REPO_URL = "https://github.com/Hey-sayiwanna/Surge-Modules";
                const rStore = (k) => { try {
                    return IS_QX ? $prefs.valueForKey(k) : $persistentStore.read(k);
                }
                catch (_) {
                    return null;
                } };
                const wStore = (v, k) => { try {
                    return IS_QX ? $prefs.setValueForKey(v, k) : $persistentStore.write(v, k);
                }
                catch (_) {
                    return false;
                } };
                const getCfg = () => { try {
                    const o = JSON.parse(rStore(SET_KEY) || "{}");
                    return o && typeof o === "object" ? o : {};
                }
                catch (_) {
                    return {};
                } };
                const DEFAULTS = { show_icons: false, show_subsidy: false, top_opts: 2, show_ai: true };
                const normCfg = (o) => {
                    o = o && typeof o === "object" ? o : {};
                    const t = Number(o.top_opts);
                    return {
                        show_icons: o.show_icons === true,
                        show_subsidy: o.show_subsidy === true,
                        top_opts: t === 0 || t === 1 || t === 2 ? t : DEFAULTS.top_opts,
                        show_ai: o.show_ai !== false
                    };
                };
                const cfg = normCfg(getCfg());
                if (typeof $response === "undefined") {
                    if (/^https?:\/\/(?:m\.pinduoduo\.net|mobile\.yangkeduo\.com|mobile\.pinduoduo\.com)\/pddpure\//.test(url))
                        return settingsPage();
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
                    clean_top_opts: cfg.top_opts,
                    hide_icon_set: cfg.show_icons ? 0 : 1,
                    hide_banners: 1,
                    keep_subsidy: cfg.show_subsidy ? 1 : 0,
                    clean_personal: 1,
                    clean_feed_ad: 1,
                    hide_ai: cfg.show_ai ? 0 : 1
                };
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
                    if (url.includes("/api/brand-hermes-special-api/widget/getall")) {
                        const w = parseSafe(rawBody);
                        let hit = false;
                        if (w && w.result && typeof w.result === "object" && !Array.isArray(w.result)) {
                            for (const k of Object.keys(w.result)) {
                                if (/widget|pop|float|bar|notify|atmosphere|group/i.test(k)) {
                                    delete w.result[k];
                                    hit = true;
                                }
                            }
                        }
                        return $done(hit ? { body: stringifySafe(w) } : {});
                    }
                    if (/\/caterham\/v\d+\/query\/order_express_group(?:_elder)?(?:\?|$)/.test(url)) {
                        let g = null;
                        try {
                            g = parseSafe(rawBody);
                        }
                        catch (_) {
                            g = null;
                        }
                        const EMPTY = { success: true, has_more: false, data: { goods_list: [] } };
                        if (!g || typeof g !== "object" || Array.isArray(g))
                            return $done({ body: JSON.stringify(EMPTY) });
                        let hit = false;
                        if (g.data && typeof g.data === "object" && !Array.isArray(g.data)) {
                            if (Array.isArray(g.data.goods_list)) {
                                g.data.goods_list = [];
                                hit = true;
                            }
                        }
                        else if (!("data" in g)) {
                            g.data = { goods_list: [] };
                            hit = true;
                        }
                        if (Array.isArray(g.goods_list)) {
                            g.goods_list = [];
                            hit = true;
                        }
                        if (!hit)
                            return $done({ body: JSON.stringify(EMPTY) });
                        g.has_more = false;
                        return $done({ body: stringifySafe(g) });
                    }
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
                                const keepPair = new Set();
                                if (args.keep_subsidy && Array.isArray(res.module_order)) {
                                    const dc = res.module_order.filter((m) => m && m.module_name && (m.double_column === true || m.double_column === "true"));
                                    if (dc.some((m) => String(m.module_name).includes("billion_subsidy"))) {
                                        for (const m of dc)
                                            if (!String(m.module_name).includes("billion_subsidy"))
                                                keepPair.add(String(m.module_name));
                                    }
                                }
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
                                    if (directKey in res && !keepPair.has(directKey)) {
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
                                        if (keepPair.has(dk))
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
                                        if (keepPair.has(mn))
                                            return true;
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
                        const pt = obj.result || obj;
                        if (pt.icon_set && Array.isArray(pt.icon_set.third_personal_icons) &&
                            !pt.icon_set.third_personal_icons.some((ic) => ic && ic.app_name === "pddpure_settings")) {
                            pt.icon_set.third_personal_icons.push({
                                title: "去广告设置", image: SET_ICON, link: SET_URL, log_sn: 99981, app_name: "pddpure_settings"
                            });
                            modified = true;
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
                function settingsPage() {
                    const reply = (status, type, body) => {
                        const headers = { "Content-Type": type, "Cache-Control": "no-store" };
                        return IS_QX
                            ? $done({ status: "HTTP/1.1 " + status + " OK", headers, body })
                            : $done({ response: { status, headers, body } });
                    };
                    if (/\/pddpure\/reset/.test(url)) {
                        wStore("", SET_KEY);
                        return reply(200, "application/json; charset=utf-8", '{"ok":true}');
                    }
                    if (/\/pddpure\/save/.test(url)) {
                        const m = url.match(/[?&]d=([^&#]+)/);
                        let inc = {};
                        try {
                            inc = JSON.parse(decodeURIComponent((m && m[1]) || "") || "{}");
                        }
                        catch (_) {
                            return reply(400, "application/json; charset=utf-8", '{"ok":false}');
                        }
                        wStore(JSON.stringify(normCfg(inc)), SET_KEY);
                        return reply(200, "application/json; charset=utf-8", '{"ok":true}');
                    }
                    const D = JSON.stringify(cfg);
                    const DF = JSON.stringify(DEFAULTS);
                    const sw = (key, title, desc) => '<div class="row" data-k="' + key + '"><div><span>' + title + '</span><small>' + desc + '</small></div><div class="sw"></div></div>';
                    const html = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>去广告设置</title><style>' +
                        ':root{--bg:#f2f2f7;--card:#fff;--fg:#1c1c1e;--sub:#8e8e93;--line:#e5e5ea;--seg:#e3e3e8;--segon:#fff;--acc:#e02e24}' +
                        '@media(prefers-color-scheme:dark){:root{--bg:#000;--card:#1c1c1e;--fg:#f2f2f7;--sub:#98989f;--line:#38383a;--seg:#2c2c2e;--segon:#636366}}' +
                        '*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}body{margin:0;background:var(--bg);color:var(--fg);font:16px -apple-system,"PingFang SC",sans-serif;padding:12px 16px calc(96px + env(safe-area-inset-bottom))}' +
                        '.sec{font-size:13px;color:var(--sub);margin:18px 4px 8px}.sec:first-child{margin-top:6px}.card{background:var(--card);border-radius:12px;overflow:hidden}' +
                        '.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 16px}.row+.row,.row+.blk,.blk+.row{border-top:.5px solid var(--line)}.row span,.blk span{font-size:15px}.row small,.blk small{display:block;font-size:12px;color:var(--sub);margin-top:3px;line-height:1.4}' +
                        '.sw{position:relative;flex:none;width:51px;height:31px;border-radius:16px;background:var(--line);transition:background .2s}.sw:after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.2);transition:transform .2s}.on .sw{background:#34c759}.on .sw:after{transform:translateX(20px)}' +
                        '.blk{padding:13px 16px}.seg{display:flex;margin-top:10px;padding:2px;border-radius:9px;background:var(--seg)}.seg button{flex:1;height:32px;border:0;border-radius:7px;background:transparent;color:var(--fg);font-size:13px;white-space:nowrap}.seg button.on{background:var(--segon);font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.12)}' +
                        '.tip{padding:13px 16px;font-size:14px;line-height:1.6}.tip a{color:var(--acc);word-break:break-all}.tip button{margin-top:10px;height:32px;padding:0 12px;border-radius:8px;border:1px solid var(--line);background:transparent;color:var(--fg);font-size:13px}' +
                        '.note{font-size:12px;color:var(--sub);margin:10px 4px;line-height:1.5}#toast{position:fixed;left:50%;top:42%;transform:translateX(-50%);background:rgba(0,0,0,.82);color:#fff;padding:10px 18px;border-radius:10px;font-size:14px;display:none;z-index:99;white-space:nowrap}' +
                        '.bar{position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:var(--bg);border-top:.5px solid var(--line)}' +
                        '.bar button{flex:1;height:46px;border:0;border-radius:12px;font-size:16px;font-weight:600}.save{background:var(--acc);color:#fff}.reset{background:var(--card);color:var(--fg)}' +
                        '</style></head><body>' +
                        '<div class="sec">首页</div><div class="card">' +
                        sw("show_icons", "顶部横栏", "搜索框下面「限时秒杀 · 9块9特卖 …」那一排图标。打开：显示；关闭（默认）：不显示") +
                        sw("show_subsidy", "「百亿补贴」专区", "横栏下面「百亿补贴 · 官方补贴 100%正品」那一块商品。打开：显示；关闭（默认）：不显示") +
                        '<div class="blk"><span>顶部分类栏</span><small>「推荐 · 食品 · 水果 · 女装」那一排</small><div class="seg" id="topSeg"><button type="button" data-v="2">去掉图标（默认）</button><button type="button" data-v="1">只留推荐</button><button type="button" data-v="0">原样</button></div></div>' +
                        '</div>' +
                        '<div class="sec">商品页</div><div class="card">' +
                        sw("show_ai", "右下角「问一问」按钮", "打开（默认）：显示 AI 助手按钮；关闭：不显示") +
                        '</div>' +
                        '<div class="sec">广告又出现了？</div><div class="card"><div class="tip">目前已知，盲目扩大封锁 IP 可能会导致某些软件的域名出错，因此<b>不再支持添加 IP 名单</b>。若发现拼多多有广告，可以借助 AI 排查没被拦截的加密域名，把仓库 Fork 到自己名下，自己增减 IP。<br><br>仓库地址：<a href="' + REPO_URL + '">' + REPO_URL + '</a></div></div>' +
                        '<div class="note">保存后把拼多多从后台划掉重新打开生效。Surge、Loon 都只认这一页的开关，模块 / 插件里不用再设参数。</div>' +
                        '<div class="bar"><button type="button" class="reset" id="reset">恢复默认</button><button type="button" class="save" id="save">保存</button></div><div id="toast"></div>' +
                        '<script>var S=' + D + ',DF=' + DF + ';' +
                        'var rows=document.querySelectorAll(".row[data-k]"),segs=document.querySelectorAll("#topSeg button");' +
                        'function r(){for(var i=0;i<rows.length;i++){rows[i].className=S[rows[i].getAttribute("data-k")]?"row on":"row"}for(var j=0;j<segs.length;j++){segs[j].className=String(S.top_opts)===segs[j].getAttribute("data-v")?"on":""}}' +
                        'for(var i=0;i<rows.length;i++){rows[i].onclick=function(){var k=this.getAttribute("data-k");S[k]=!S[k];r()}}' +
                        'for(var j=0;j<segs.length;j++){segs[j].onclick=function(){S.top_opts=Number(this.getAttribute("data-v"));r()}}r();' +
                        'function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none"},1700)}' +
                        'function req(u,cb){try{var x=new XMLHttpRequest();x.open("GET",u,true);x.timeout=8000;x.onload=function(){var j=null;try{j=JSON.parse(x.responseText)}catch(e){}cb(j)};x.onerror=x.ontimeout=function(){cb(null)};x.send()}catch(e){cb(null)}}' +
                        'document.getElementById("save").onclick=function(){req("/pddpure/save?d="+encodeURIComponent(JSON.stringify(S))+"&t="+Date.now(),function(j){toast(j&&j.ok?"已保存，重开拼多多生效":"保存失败：代理软件没接管这个页面")})};' +
                        'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}' +
                        'req("/pddpure/reset?t="+Date.now(),function(j){toast(j&&j.ok?"已恢复默认":"恢复失败：代理软件没接管这个页面");if(j&&j.ok){S=JSON.parse(JSON.stringify(DF));r()}})};' +
                        '</script></body></html>';
                    return reply(200, "text/html; charset=utf-8", html);
                }
            })();
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request), Object.prototype.hasOwnProperty.call(__rtScope, "$task") ? __rtScope["$task"] : (typeof $task === 'undefined' ? undefined : $task), Object.prototype.hasOwnProperty.call(__rtScope, "$prefs") ? __rtScope["$prefs"] : (typeof $prefs === 'undefined' ? undefined : $prefs), Object.prototype.hasOwnProperty.call(__rtScope, "$persistentStore") ? __rtScope["$persistentStore"] : (typeof $persistentStore === 'undefined' ? undefined : $persistentStore), Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done));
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
        const overlay = {
            $request: request, $response: response, $done: done,
            $task: { fetch: taskFetch },
            $prefs: prefs, $persistentStore: store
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
