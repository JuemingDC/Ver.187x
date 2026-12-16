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
        })((undefined), { TextDecoder: typeof TextDecoder === 'undefined' ? undefined : TextDecoder }), response: typeof $response === 'undefined' ? undefined : $response, done: $done, environment: typeof $environment === 'undefined' ? undefined : $environment, prefs: typeof $prefs === 'undefined' ? undefined : $prefs, global: globalThis };
    const __rtContexts = { "request": { "qx": { "apiPlan": { "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" } }, "phase": "request" } }, "response": { "qx": { "apiPlan": { "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" } }, "phase": "response" } } }, __rtConfig = __rtContexts[__rtHost.response === undefined ? 'request' : 'response']?.[__rtTarget];
    if (!__rtConfig)
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($response, $request, $done, $argument) {
            (function () {
                const isRequestPhase = typeof $response === "undefined" || !$response;
                const url = ($request && $request.url) ? $request.url : "";
                const lowerUrl = url.toLowerCase();
                if (isRequestPhase) {
                    if (lowerUrl.includes("mtop.relationrecommend.newfacerecommend.recommend")) {
                        const reqBody = ($request && typeof $request.body === "string") ? $request.body : "";
                        let decoded = reqBody;
                        try {
                            if (decoded.includes("%"))
                                decoded = decodeURIComponent(decoded);
                        }
                        catch (_) { }
                        const nonHomeMatch = decoded.match(/recommend_(?:orderlist|orderdetail|pay_success|collection|cart|my_taobao|waitpay)[a-z0-9_]*/gi);
                        if (nonHomeMatch && nonHomeMatch.length > 0) {
                            const containers = {};
                            const seen = new Set();
                            for (let i = 0; i < nonHomeMatch.length; i++) {
                                const cid = nonHomeMatch[i];
                                if (seen.has(cid))
                                    continue;
                                seen.add(cid);
                                containers[cid] = {
                                    base: {
                                        sections: [],
                                        pageParams: { isLastPage: "y" },
                                    },
                                };
                            }
                            $done({
                                response: {
                                    status: 200,
                                    headers: { "Content-Type": "application/json;charset=UTF-8" },
                                    body: JSON.stringify({
                                        api: "mtop.relationrecommend.newfacerecommend.recommend",
                                        data: { containers },
                                        ret: ["SUCCESS::调用成功"],
                                        v: "1.0",
                                    }),
                                },
                            });
                            return;
                        }
                    }
                    $done({});
                    return;
                }
                if (!$response.body) {
                    $done({});
                    return;
                }
                const toBool = (v, def = true) => {
                    if (v === undefined || v === null || v === "")
                        return def;
                    if (typeof v === "boolean")
                        return v;
                    const s = String(v).toLowerCase().trim();
                    return s === "true" || s === "1" || s === "yes" || s === "on";
                };
                const ARG_KEYS = [
                    "hide_home_icon_bar",
                    "tab_hide_shangou",
                    "tab_hide_guobu",
                    "tab_hide_double12",
                    "tab_hide_fliggy",
                    "tab_hide_chuanda",
                    "tab_hide_jujia",
                    "tab_hide_meishi",
                    "tab_hide_shuma",
                    "tab_hide_xinpin",
                    "tab_hide_yundong",
                    "tab_hide_meizhuang",
                    "tab_hide_huwai",
                    "tab_hide_muying",
                    "tab_hide_qiche",
                    "tab_hide_yuanchandi",
                    "tab_hide_shepin",
                    "tab_hide_chaowan",
                    "mine_hide_coupon_card",
                    "tab_hide_shuangdan",
                ];
                function parseArgs() {
                    const cfg = {};
                    for (const k of ARG_KEYS)
                        cfg[k] = true;
                    if (typeof $argument === "undefined" || $argument === null)
                        return cfg;
                    if (Array.isArray($argument)) {
                        for (let i = 0; i < ARG_KEYS.length && i < $argument.length; i++) {
                            cfg[ARG_KEYS[i]] = toBool($argument[i], true);
                        }
                        return cfg;
                    }
                    if (typeof $argument === "object") {
                        for (const k of ARG_KEYS) {
                            if (k in $argument)
                                cfg[k] = toBool($argument[k], true);
                        }
                        return cfg;
                    }
                    if (typeof $argument === "string") {
                        const trimmed = $argument.trim();
                        if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
                            const parts = trimmed.slice(1, -1).split(",");
                            for (let i = 0; i < ARG_KEYS.length && i < parts.length; i++) {
                                cfg[ARG_KEYS[i]] = toBool(parts[i].trim().replace(/^["']|["']$/g, ""), true);
                            }
                            return cfg;
                        }
                        if (trimmed.includes("=")) {
                            for (const pair of trimmed.split("&")) {
                                const idx = pair.indexOf("=");
                                if (idx > 0) {
                                    const k = decodeURIComponent(pair.slice(0, idx).trim());
                                    const v = decodeURIComponent(pair.slice(idx + 1).trim());
                                    if (k in cfg)
                                        cfg[k] = toBool(v, true);
                                }
                            }
                            return cfg;
                        }
                    }
                    return cfg;
                }
                const CFG = parseArgs();
                function hdrValue(name) {
                    const h = (typeof $request !== "undefined" && $request && $request.headers) || {};
                    for (const k in h) {
                        if (String(k).toLowerCase() === name)
                            return String(h[k] || "");
                    }
                    return "";
                }
                let IS_GLOBAL_SITE = false;
                try {
                    const REGION = hdrValue("x-region-channel").toUpperCase();
                    const I18N = hdrValue("x-app-i18n").toUpperCase();
                    IS_GLOBAL_SITE = REGION.indexOf("GLOBAL") >= 0 || I18N.indexOf("GLOBAL") >= 0;
                }
                catch (e) {
                    IS_GLOBAL_SITE = false;
                }
                const rawBody = $response.body;
                function utf8ByteLength(str) {
                    try {
                        return unescape(encodeURIComponent(str)).length;
                    }
                    catch (_) {
                        let bytes = 0;
                        for (let i = 0; i < str.length; i++) {
                            const c = str.charCodeAt(i);
                            if (c < 0x80)
                                bytes += 1;
                            else if (c < 0x800)
                                bytes += 2;
                            else if (c >= 0xd800 && c <= 0xdbff) {
                                bytes += 4;
                                i++;
                            }
                            else
                                bytes += 3;
                        }
                        return bytes;
                    }
                }
                function collectText(node, limit = 1600) {
                    let out = "";
                    function walk(obj, depth) {
                        if (!obj || depth > 7 || out.length >= limit)
                            return;
                        if (typeof obj === "string") {
                            if (obj.length > 0 && obj.length < 240)
                                out += obj + " ";
                        }
                        else if (Array.isArray(obj)) {
                            const n = Math.min(obj.length, 10);
                            for (let i = 0; i < n; i++) {
                                walk(obj[i], depth + 1);
                                if (out.length >= limit)
                                    return;
                            }
                        }
                        else if (typeof obj === "object") {
                            for (const k in obj) {
                                out += k + ":";
                                walk(obj[k], depth + 1);
                                if (out.length >= limit)
                                    return;
                            }
                        }
                    }
                    walk(node, 0);
                    return out;
                }
                function stripStructureKeys(node, removedSet) {
                    if (!node || removedSet.size === 0)
                        return node;
                    if (Array.isArray(node)) {
                        return node
                            .filter((el) => !(typeof el === "string" && removedSet.has(el)))
                            .map((el) => stripStructureKeys(el, removedSet));
                    }
                    if (typeof node === "object") {
                        const res = {};
                        for (const k in node) {
                            if (removedSet.has(k))
                                continue;
                            res[k] = stripStructureKeys(node[k], removedSet);
                        }
                        return res;
                    }
                    return node;
                }
                function shouldHideCategoryTab(tab) {
                    if (!tab || typeof tab !== "object")
                        return false;
                    const tid = String(tab.tabId || "").toLowerCase();
                    const txt = String(tab.text || "").trim();
                    if (tid === "subscribe" || tid === "recommend")
                        return false;
                    if (CFG.tab_hide_shangou && (tid === "eleme" || txt.includes("闪购")))
                        return true;
                    if (CFG.tab_hide_guobu && (tid === "zhengfubutie" || txt === "国补"))
                        return true;
                    if (CFG.tab_hide_double12 && (txt.includes("双12") || txt.includes("双11") || txt.includes("大促") || tid === "1000000100100614527"))
                        return true;
                    if (CFG.tab_hide_fliggy && (tid === "fliggy" || txt === "飞猪"))
                        return true;
                    if (CFG.tab_hide_chuanda && (tid === "pindao_0005" || txt === "穿搭"))
                        return true;
                    if (CFG.tab_hide_jujia && (tid === "pindao_0002" || txt === "居家"))
                        return true;
                    if (CFG.tab_hide_meishi && (tid === "pindao_meishi" || txt === "美食"))
                        return true;
                    if (CFG.tab_hide_shuma && (tid === "pindao_0010" || txt === "数码"))
                        return true;
                    if (CFG.tab_hide_xinpin && (tid === "newarrival" || txt === "新品"))
                        return true;
                    if (CFG.tab_hide_yundong && (tid === "pindao_0004" || txt === "运动"))
                        return true;
                    if (CFG.tab_hide_meizhuang && (tid === "pindao_0006" || txt === "美妆"))
                        return true;
                    if (CFG.tab_hide_huwai && (tid === "pindao_0003" || txt === "户外"))
                        return true;
                    if (CFG.tab_hide_muying && (tid === "pindao_0007" || txt === "母婴"))
                        return true;
                    if (CFG.tab_hide_qiche && (tid === "pindao_car" || txt === "汽车"))
                        return true;
                    if (CFG.tab_hide_yuanchandi && (tid === "pindao_yuanchandi" || txt === "原产地"))
                        return true;
                    if (CFG.tab_hide_shepin && (tid === "pindao_luxury" || txt === "奢品"))
                        return true;
                    if (CFG.tab_hide_chaowan && (tid === "pindao_chaowan" || txt === "潮玩"))
                        return true;
                    if (CFG.tab_hide_shuangdan && (txt.includes("双旦") || txt.includes("双旦礼遇")))
                        return true;
                    return false;
                }
                function cleanCategoryTab(sec) {
                    if (!sec || !sec.content || !sec.content.tabs || typeof sec.content.tabs !== "object")
                        return false;
                    const tabs = sec.content.tabs;
                    const keys = Object.keys(tabs).sort((a, b) => Number(a) - Number(b));
                    const kept = [];
                    let removed = false;
                    for (const k of keys) {
                        const tb = tabs[k];
                        if (shouldHideCategoryTab(tb)) {
                            removed = true;
                        }
                        else {
                            kept.push(tb);
                        }
                    }
                    if (!removed)
                        return false;
                    const nextTabs = {};
                    for (let i = 0; i < kept.length; i++) {
                        nextTabs[String(i)] = kept[i];
                    }
                    sec.content.tabs = nextTabs;
                    return true;
                }
                function cleanDXSearchBar(sec) {
                    if (!sec || typeof sec !== "object")
                        return false;
                    let changed = false;
                    if (sec.content && sec.content.searchText && typeof sec.content.searchText === "object") {
                        const st = sec.content.searchText;
                        for (const k in st) {
                            const item = st[k];
                            if (!item || typeof item !== "object")
                                continue;
                            if (typeof item.displayText === "string" && item.displayText.length > 0) {
                                item.displayText = "";
                                changed = true;
                            }
                            if (typeof item.searchText === "string" && item.searchText.length > 0) {
                                item.searchText = "";
                                changed = true;
                            }
                            if (typeof item.searchTextConfig === "string" && item.searchTextConfig.length > 2) {
                                item.searchTextConfig = "{}";
                                changed = true;
                            }
                        }
                    }
                    function walkClean(obj, depth) {
                        if (!obj || depth > 7 || typeof obj !== "object")
                            return;
                        if (Array.isArray(obj)) {
                            for (let i = 0; i < obj.length; i++)
                                walkClean(obj[i], depth + 1);
                            return;
                        }
                        for (const k in obj) {
                            const lk = k.toLowerCase();
                            if (lk === "displaytext" || lk === "defaultword" || lk === "placeholder" ||
                                lk === "showtext" || lk === "hint" || lk === "shadeword" || lk === "tagtext") {
                                if (typeof obj[k] === "string" && obj[k].length > 0) {
                                    obj[k] = "";
                                    changed = true;
                                }
                            }
                            else if (typeof obj[k] === "object") {
                                walkClean(obj[k], depth + 1);
                            }
                        }
                    }
                    walkClean(sec, 0);
                    return changed;
                }
                function isIntlSection(sec) {
                    const t = String(((sec && sec.template && sec.template.name) || "")).toLowerCase();
                    return t.indexOf("homeintl") >= 0 || t.indexOf("_intl") >= 0;
                }
                function clearHotWordsDeep(node, depth) {
                    if (!node || depth > 14 || typeof node !== "object")
                        return false;
                    let changed = false;
                    if (Array.isArray(node)) {
                        for (let i = 0; i < node.length; i++) {
                            if (clearHotWordsDeep(node[i], depth + 1))
                                changed = true;
                        }
                        return changed;
                    }
                    for (const k in node) {
                        const v = node[k];
                        const lk = k.toLowerCase();
                        if (typeof v === "string") {
                            if ((lk === "searchtext" || lk === "displaytext") && v.length > 0) {
                                node[k] = "";
                                changed = true;
                            }
                        }
                        else if (v && typeof v === "object") {
                            if (clearHotWordsDeep(v, depth + 1))
                                changed = true;
                        }
                    }
                    return changed;
                }
                function cleanIntlTabBar(sec) {
                    const sub = sec && sec.subSection;
                    const tb = sub && sub.tabBar;
                    const items = tb && tb.item;
                    if (!items || typeof items !== "object" || Array.isArray(items))
                        return false;
                    const keys = Object.keys(items).sort((a, b) => Number(a) - Number(b));
                    const kept = [];
                    let changed = false;
                    for (const k of keys) {
                        const it = items[k];
                        const c = (it && it.content) || {};
                        const title = String(c.title || c.selectTitle || "");
                        const biz = String(c.bizCode || "").toLowerCase();
                        const keep = title.includes("推荐") ||
                            title.includes("关注") ||
                            biz.includes("tuijian") ||
                            biz.includes("subscribe");
                        if (keep)
                            kept.push(it);
                        else
                            changed = true;
                    }
                    if (!changed)
                        return false;
                    const next = {};
                    for (let i = 0; i < kept.length; i++)
                        next[String(i)] = kept[i];
                    tb.item = next;
                    return true;
                }
                function cleanIntlSearchBar(sec) {
                    const sub = sec && sec.subSection;
                    if (!sub)
                        return false;
                    let changed = false;
                    const tuijian = sub.intl_tuijian;
                    if (tuijian && tuijian.subSection && tuijian.subSection.searchBox) {
                        if (clearHotWordsDeep(tuijian.subSection.searchBox, 0))
                            changed = true;
                    }
                    for (const k in sub) {
                        if (k === "tabBar")
                            continue;
                        const node = sub[k];
                        if (node && typeof node === "object" && node.subSection && node.subSection.searchBox) {
                            if (clearHotWordsDeep(node.subSection.searchBox, 0))
                                changed = true;
                        }
                    }
                    return changed;
                }
                function isHomeJunkSection(sec) {
                    if (!sec || typeof sec !== "object")
                        return false;
                    const bc = String(sec.sectionBizCode || "").toLowerCase();
                    if (bc === "categorytab" || bc === "dxsearchbar" || bc === "mainandsubseparator")
                        return false;
                    const tplName = String((sec.template && sec.template.name) || "").toLowerCase();
                    if (tplName.includes("wind_vane") || tplName.includes("rank_card") || tplName.includes("billboard") || tplName.includes("feedback_collection"))
                        return true;
                    if (tplName.includes("item_common_ip_image") || tplName.includes("marketing_ip_card"))
                        return true;
                    const feedsType = String((sec.args && sec.args.utLogMapEdge && sec.args.utLogMapEdge.feedsType) || "").toUpperCase();
                    if (feedsType === "MARKET_ACTIVITY")
                        return true;
                    if (bc.includes("ad_") || bc.includes("_ad") || bc.includes("brand_banner") || bc.includes("marketing_card") || bc.includes("rank") || bc.includes("billboard"))
                        return true;
                    if (CFG.hide_home_icon_bar && (bc.includes("icon_and_miniapp") || bc.includes("kingkong") || bc.includes("icon_slider"))) {
                        return true;
                    }
                    if (bc.includes("recommend_gongge") || bc.includes("gongge_uone") || bc.includes("gongge") ||
                        bc.includes("zhuhuichang") || bc.includes("recommend_zhengshi") ||
                        bc.includes("huichang") || bc.includes("coupon") ||
                        bc.includes("bottomfloat") || bc.includes("poplayer") || bc.includes("floatbar")) {
                        return true;
                    }
                    const isGuessItem = bc.startsWith("home_") && bc.includes("guess");
                    const s = collectText(sec, isGuessItem ? 600 : 1200);
                    if (s.includes("热销榜") && s.includes("好评榜"))
                        return true;
                    if (s.includes("你可能喜欢：") || s.includes("你可能喜欢:"))
                        return true;
                    if (isGuessItem) {
                        if (s.includes("\"x_ad\":\"1\"") || (s.includes("TMALL") && !s.includes("¥") && !s.includes("￥") && !s.includes("已售")))
                            return true;
                        return false;
                    }
                    if (s.includes("已售") || s.includes("人付款") || s.includes("人收货"))
                        return false;
                    if ((s.includes("淘宝直播") && (s.includes("淘宝秒杀") || s.includes("百亿补贴") || s.includes("直播有好价"))) ||
                        s.includes("频道专享红包") ||
                        (s.includes("消费券") && (s.includes("去使用") || s.includes("立即使用") || s.includes("仅剩") || s.includes("待使用") || s.includes("叠加"))) ||
                        (s.includes("立即使用") && (s.includes("¥") || s.includes("￥"))) ||
                        s.includes("外卖红包")) {
                        return true;
                    }
                    return false;
                }
                function rewriteNewDetailUrl(u) {
                    if (typeof u !== "string")
                        return null;
                    if (!u.includes("newdetail.taobao.com"))
                        return null;
                    const m = u.match(/(?:[?&])(?:id|itemid|item_id)=(\d+)/i);
                    if (!m)
                        return null;
                    return "https://item.taobao.com/item.htm?id=" + m[1];
                }
                function rewriteNewDetailInNode(node, depth) {
                    if (!node || depth > 8 || typeof node !== "object")
                        return false;
                    let changed = false;
                    if (Array.isArray(node)) {
                        for (let i = 0; i < node.length; i++) {
                            if (rewriteNewDetailInNode(node[i], depth + 1))
                                changed = true;
                        }
                        return changed;
                    }
                    for (const k in node) {
                        const v = node[k];
                        if (typeof v === "string" && (k === "targetUrl" || k === "url") && v.includes("newdetail.taobao.com")) {
                            const next = rewriteNewDetailUrl(v);
                            if (next) {
                                node[k] = next;
                                changed = true;
                            }
                        }
                        else if (v && typeof v === "object") {
                            if (rewriteNewDetailInNode(v, depth + 1))
                                changed = true;
                        }
                    }
                    return changed;
                }
                function stripHomeSplash(node) {
                    if (!node || typeof node !== "object")
                        return false;
                    let changed = false;
                    const tvs = node.topViewSplashSection;
                    if (tvs && typeof tvs === "object") {
                        if (Array.isArray(tvs.sections) && tvs.sections.length > 0) {
                            tvs.sections = [];
                            changed = true;
                        }
                        if (tvs.sectionList && Array.isArray(tvs.sectionList) && tvs.sectionList.length > 0) {
                            tvs.sectionList = [];
                            changed = true;
                        }
                        if (tvs.subSection && typeof tvs.subSection === "object" && Object.keys(tvs.subSection).length > 0) {
                            tvs.subSection = {};
                            changed = true;
                        }
                    }
                    return changed;
                }
                function purifyHomeJson(root) {
                    let changed = false;
                    const hasNewDetail = rawBody.includes("newdetail.taobao.com");
                    if (root && root.data && root.data.containers && typeof root.data.containers === "object") {
                        const conts = root.data.containers;
                        for (const ck in conts) {
                            const cobj = conts[ck];
                            if (!cobj || typeof cobj !== "object")
                                continue;
                            for (const branch of ["base", "delta"]) {
                                const b = cobj[branch];
                                if (!b || typeof b !== "object")
                                    continue;
                                if (stripHomeSplash(b))
                                    changed = true;
                                if (Array.isArray(b.homePagePopDatas) && b.homePagePopDatas.length > 0) {
                                    b.homePagePopDatas = [];
                                    changed = true;
                                }
                                for (const pk of ["popDatas", "popData", "floatBar", "bottomBar", "couponFloat", "poplayer", "overlays"]) {
                                    if (b[pk]) {
                                        delete b[pk];
                                        changed = true;
                                    }
                                }
                                if (b.ext && typeof b.ext === "object") {
                                    if (b.ext.hasCouponSectionBizCode) {
                                        delete b.ext.hasCouponSectionBizCode;
                                        changed = true;
                                    }
                                    for (const ek in b.ext) {
                                        if (ek.endsWith("BackHomeExtPop") && b.ext[ek] !== "false") {
                                            b.ext[ek] = "false";
                                            changed = true;
                                        }
                                    }
                                }
                                if (IS_GLOBAL_SITE) {
                                    try {
                                        var pp = b.passParams;
                                        if (pp && typeof pp === "object" && pp["tabbar#list"]) {
                                            if (typeof pp["tabbar#list"] === "string" && pp["tabbar#list"].length > 2) {
                                                pp["tabbar#list"] = "[]";
                                                changed = true;
                                            }
                                            else if (Array.isArray(pp["tabbar#list"]) && pp["tabbar#list"].length > 0) {
                                                pp["tabbar#list"] = [];
                                                changed = true;
                                            }
                                        }
                                    }
                                    catch (e) { }
                                }
                                if (!Array.isArray(b.sections))
                                    continue;
                                const next = [];
                                for (let i = 0; i < b.sections.length; i++) {
                                    const sec = b.sections[i];
                                    const bc = String((sec && sec.sectionBizCode) || "").toLowerCase();
                                    let intlSec = false;
                                    try {
                                        intlSec = IS_GLOBAL_SITE && isIntlSection(sec);
                                    }
                                    catch (e) {
                                        intlSec = false;
                                    }
                                    if (intlSec && (bc === "bigsales" || bc.indexOf("bigsales") === 0)) {
                                        changed = true;
                                        continue;
                                    }
                                    if (intlSec && (bc === "newbox" || bc.indexOf("newbox") === 0)) {
                                        changed = true;
                                        continue;
                                    }
                                    if (intlSec &&
                                        (bc.indexOf("icon_convert_slide") === 0 ||
                                            bc.indexOf("icon_slider") >= 0 ||
                                            bc.indexOf("slider_icons") >= 0)) {
                                        changed = true;
                                        continue;
                                    }
                                    if (bc === "categorytab") {
                                        if (cleanCategoryTab(sec))
                                            changed = true;
                                        next.push(sec);
                                        continue;
                                    }
                                    if (bc === "dxsearchbar" || bc.includes("searchbar")) {
                                        if (cleanDXSearchBar(sec))
                                            changed = true;
                                        if (intlSec) {
                                            try {
                                                if (cleanIntlTabBar(sec))
                                                    changed = true;
                                                if (cleanIntlSearchBar(sec))
                                                    changed = true;
                                            }
                                            catch (e) { }
                                        }
                                        next.push(sec);
                                        continue;
                                    }
                                    if (isHomeJunkSection(sec)) {
                                        changed = true;
                                        continue;
                                    }
                                    if (hasNewDetail && rewriteNewDetailInNode(sec, 0))
                                        changed = true;
                                    next.push(sec);
                                }
                                b.sections = next;
                            }
                            if (stripHomeSplash(cobj))
                                changed = true;
                            if (cobj.ext && typeof cobj.ext === "object") {
                                for (const ek of ["pop", "pops", "popData", "floatBar", "bottomBar", "couponFloat", "poplayer", "overlays"]) {
                                    if (cobj.ext[ek]) {
                                        delete cobj.ext[ek];
                                        changed = true;
                                    }
                                }
                            }
                        }
                    }
                    if (root && root.data && typeof root.data === "object") {
                        if (stripHomeSplash(root.data))
                            changed = true;
                        for (const k of ["pop", "pops", "popData", "floatBar", "bottomBar", "couponFloat", "poplayer", "overlays"]) {
                            if (root.data[k]) {
                                delete root.data[k];
                                changed = true;
                            }
                        }
                    }
                    return changed;
                }
                function isBlockedMineModuleName(name) {
                    if (!name)
                        return false;
                    const ln = String(name).toLowerCase();
                    return (ln.includes("gameepoch") ||
                        ln === "gamemodule" ||
                        (CFG.mine_hide_coupon_card && ln.includes("couponcard")) ||
                        ln.includes("basementtip") ||
                        ln.includes("recommend") ||
                        ln.includes("guessyoulike") ||
                        ln.includes("community"));
                }
                function stripGuideBarsRecursive(obj, depth) {
                    if (!obj || depth > 6 || typeof obj !== "object")
                        return false;
                    let changed = false;
                    if (Array.isArray(obj)) {
                        for (let i = 0; i < obj.length; i++) {
                            if (stripGuideBarsRecursive(obj[i], depth + 1))
                                changed = true;
                        }
                        return changed;
                    }
                    for (const k of Object.keys(obj)) {
                        const lk = k.toLowerCase();
                        if (lk === "guidebars" || lk === "topguide" || lk === "bottomguide" || lk === "guidebar" || lk === "noticebar") {
                            if (Array.isArray(obj[k]) && obj[k].length > 0) {
                                obj[k] = [];
                                changed = true;
                            }
                            else if (obj[k] && !Array.isArray(obj[k])) {
                                delete obj[k];
                                changed = true;
                            }
                        }
                        else if (typeof obj[k] === "object") {
                            if (stripGuideBarsRecursive(obj[k], depth + 1))
                                changed = true;
                        }
                    }
                    return changed;
                }
                function purifyMineJson(root) {
                    if (!root || !root.data || typeof root.data !== "object")
                        return false;
                    let changed = false;
                    const d = root.data;
                    if (d.pagebackContext && Array.isArray(d.pagebackContext.components)) {
                        const before = d.pagebackContext.components.length;
                        d.pagebackContext.components = d.pagebackContext.components.filter((c) => !isBlockedMineModuleName(c));
                        if (d.pagebackContext.components.length !== before)
                            changed = true;
                    }
                    if (Array.isArray(d.hierarchy)) {
                        const nextHierarchy = [];
                        for (let i = 0; i < d.hierarchy.length; i++) {
                            const group = d.hierarchy[i];
                            if (Array.isArray(group)) {
                                const filtered = group.filter((m) => {
                                    const mn = typeof m === "string" ? m : ((m && (m.moduleName || m.name)) || "");
                                    return !isBlockedMineModuleName(mn);
                                });
                                if (filtered.length !== group.length)
                                    changed = true;
                                if (filtered.length > 0)
                                    nextHierarchy.push(filtered);
                            }
                            else {
                                const mn = typeof group === "string" ? group : ((group && (group.moduleName || group.name)) || "");
                                if (isBlockedMineModuleName(mn)) {
                                    changed = true;
                                }
                                else {
                                    nextHierarchy.push(group);
                                }
                            }
                        }
                        if (nextHierarchy.length !== d.hierarchy.length)
                            changed = true;
                        d.hierarchy = nextHierarchy;
                    }
                    if (d.hierarchyData && typeof d.hierarchyData === "object") {
                        const hd = d.hierarchyData;
                        if (hd.basementTip && hd.basementTip.fields && hd.basementTip.fields.nativeBasementData) {
                            const nbd = hd.basementTip.fields.nativeBasementData;
                            if (Array.isArray(nbd.dataList) && nbd.dataList.length > 0) {
                                nbd.dataList = [];
                                changed = true;
                            }
                        }
                        for (const k of Object.keys(hd)) {
                            const lk = k.toLowerCase();
                            const mod = hd[k];
                            if (!CFG.mine_hide_coupon_card && lk.includes("couponcard"))
                                continue;
                            if (isBlockedMineModuleName(k)) {
                                delete hd[k];
                                changed = true;
                                continue;
                            }
                            if ((lk === "headermodule" || lk.includes("benefitmodule")) && mod && mod.fields && typeof mod.fields === "object") {
                                if (stripGuideBarsRecursive(mod.fields, 0))
                                    changed = true;
                                continue;
                            }
                            const txt = collectText(mod, 900);
                            if (txt.includes("我的订单") || txt.includes("待付款") || txt.includes("待收货"))
                                continue;
                            if (txt.includes("快递") && txt.includes("收藏") && txt.includes("足迹"))
                                continue;
                            if (txt.includes("游戏中心") || txt.includes("试用领取") || txt.includes("天天领现金") ||
                                txt.includes("芭芭农场") || txt.includes("成就中心") ||
                                (CFG.mine_hide_coupon_card && (txt.includes("领券中心") || txt.includes("店铺优惠券") || txt.includes("百亿补贴红包") || txt.includes("去领取"))) ||
                                txt.includes("猜你喜欢") || txt.includes("社区广场")) {
                                delete hd[k];
                                changed = true;
                            }
                        }
                    }
                    if (d.global && typeof d.global === "object") {
                        if (d.global.secScreen) {
                            delete d.global.secScreen;
                            changed = true;
                        }
                        if (d.global.secondFloor) {
                            delete d.global.secondFloor;
                            changed = true;
                        }
                        if (d.global.basement) {
                            delete d.global.basement;
                            changed = true;
                        }
                        if (d.global.basementConfig) {
                            delete d.global.basementConfig;
                            changed = true;
                        }
                        if (d.global.recommend) {
                            delete d.global.recommend;
                            changed = true;
                        }
                    }
                    if (d.data && typeof d.data === "object") {
                        const removed = new Set();
                        for (const k in d.data) {
                            const lk = k.toLowerCase();
                            if (lk.includes("order") || lk.includes("header") || lk.includes("user") || lk.includes("tool"))
                                continue;
                            if (!CFG.mine_hide_coupon_card && lk.includes("couponcard"))
                                continue;
                            try {
                                if (IS_GLOBAL_SITE &&
                                    (lk.indexOf("promotioncardmodule") === 0 || lk.indexOf("appmodule") === 0)) {
                                    delete d.data[k];
                                    removed.add(k);
                                    changed = true;
                                    continue;
                                }
                            }
                            catch (e) { }
                            const txt = collectText(d.data[k], 700);
                            if (isBlockedMineModuleName(k) || txt.includes("游戏中心") || txt.includes("试用领取") ||
                                txt.includes("芭芭农场") ||
                                (CFG.mine_hide_coupon_card && (txt.includes("领券中心") || txt.includes("店铺优惠券") || txt.includes("百亿补贴红包"))) ||
                                txt.includes("消费券待使用") ||
                                txt.includes("猜你喜欢") || txt.includes("社区广场")) {
                                delete d.data[k];
                                removed.add(k);
                                changed = true;
                            }
                        }
                        if (removed.size > 0 && d.hierarchy && d.hierarchy.structure) {
                            d.hierarchy.structure = stripStructureKeys(d.hierarchy.structure, removed);
                        }
                    }
                    return changed;
                }
                function purifyCartJson(root) {
                    if (!root || !root.data || typeof root.data !== "object")
                        return false;
                    let changed = false;
                    const d = root.data;
                    if (d.global && d.global.controlParas && typeof d.global.controlParas === "object") {
                        const cp = d.global.controlParas;
                        if (cp.recomm && cp.recomm.num !== 0) {
                            cp.recomm.num = 0;
                            changed = true;
                        }
                        if (cp.itemRecommendUrl) {
                            cp.itemRecommendUrl = "";
                            changed = true;
                        }
                    }
                    const compMap = (d.data && typeof d.data === "object") ? d.data : null;
                    if (compMap) {
                        const removed = new Set();
                        for (const k in compMap) {
                            const lk = k.toLowerCase();
                            if (lk.startsWith("item_") || lk.startsWith("shop_") || lk.startsWith("submit") ||
                                lk.startsWith("header") || lk.startsWith("tab") || lk.startsWith("footer") ||
                                lk.startsWith("bundle") || lk.startsWith("group"))
                                continue;
                            const txt = collectText(compMap[k], 700);
                            if (lk.includes("banner") || lk.includes("coupon") || lk.includes("notice") || lk.includes("tip") ||
                                lk.includes("recommend") || lk.includes("guess") ||
                                txt.includes("券待领取") || txt.includes("家电数码券") ||
                                (txt.includes("领") && txt.includes("元") && txt.includes("券"))) {
                                if (txt.includes("结算") || txt.includes("全选") || txt.includes("合计") || txt.includes("购物车竟然是空的"))
                                    continue;
                                delete compMap[k];
                                removed.add(k);
                                changed = true;
                            }
                        }
                        if (removed.size > 0 && d.hierarchy && d.hierarchy.structure) {
                            d.hierarchy.structure = stripStructureKeys(d.hierarchy.structure, removed);
                        }
                    }
                    return changed;
                }
                function handleSSEBody(bodyText, handler, quickFilter) {
                    const lineSep = bodyText.includes("\r\n") ? "\r\n" : "\n";
                    const blockSep = lineSep + lineSep;
                    const blocks = bodyText.split(blockSep);
                    let anyChanged = false;
                    let trailerIdx = -1;
                    for (let i = 0; i < blocks.length; i++) {
                        const blk = blocks[i];
                        if (!blk)
                            continue;
                        if (blk.includes("event: trailer") || blk.includes("event:trailer")) {
                            trailerIdx = i;
                            continue;
                        }
                        const lines = blk.split(lineSep);
                        for (let j = 0; j < lines.length; j++) {
                            if (lines[j].startsWith("data:")) {
                                const jsonStr = lines[j].slice(5).trim();
                                if (jsonStr.startsWith("{")) {
                                    if (quickFilter && !quickFilter(jsonStr))
                                        continue;
                                    try {
                                        const obj = JSON.parse(jsonStr);
                                        if (handler(obj)) {
                                            lines[j] = "data: " + JSON.stringify(obj);
                                            anyChanged = true;
                                        }
                                    }
                                    catch (_) { }
                                }
                            }
                        }
                        blocks[i] = lines.join(lineSep);
                    }
                    if (!anyChanged)
                        return null;
                    if (trailerIdx >= 0) {
                        const beforeTrailer = blocks.slice(0, trailerIdx).join(blockSep) + blockSep;
                        const newByteLen = utf8ByteLength(beforeTrailer);
                        const tLines = blocks[trailerIdx].split(lineSep);
                        for (let j = 0; j < tLines.length; j++) {
                            if (tLines[j].startsWith("data:")) {
                                const tStr = tLines[j].slice(5).trim();
                                try {
                                    const tObj = JSON.parse(tStr);
                                    if (tObj && typeof tObj["x-bin-length"] !== "undefined") {
                                        tObj["x-bin-length"] = String(newByteLen);
                                        tLines[j] = "data: " + JSON.stringify(tObj);
                                    }
                                }
                                catch (_) { }
                            }
                        }
                        blocks[trailerIdx] = tLines.join(lineSep);
                    }
                    return blocks.join(blockSep);
                }
                function processSingleJson(handler) {
                    try {
                        const root = JSON.parse(rawBody);
                        if (handler(root)) {
                            $done({ body: JSON.stringify(root) });
                            return true;
                        }
                    }
                    catch (_) { }
                    return false;
                }
                if (lowerUrl.includes("mtop.taobao.wireless.home.awesome.recommend")) {
                    try {
                        const root = JSON.parse(rawBody);
                        if (root && root.data && root.data.containers && typeof root.data.containers === "object") {
                            let changed = false;
                            for (const ck in root.data.containers) {
                                const lck = ck.toLowerCase();
                                if (lck.includes("cart") || lck.includes("orderlist") || lck.includes("orderdetail") ||
                                    lck.includes("pay_success") || lck.includes("collection") || lck.includes("my_taobao") ||
                                    lck.includes("waitpay") || lck.includes("order")) {
                                    const c = root.data.containers[ck];
                                    if (c && c.base) {
                                        c.base.sections = [];
                                        if (c.base.pageParams)
                                            c.base.pageParams.isLastPage = "y";
                                        changed = true;
                                    }
                                    if (c && c.delta) {
                                        c.delta.sections = [];
                                        changed = true;
                                    }
                                }
                            }
                            if (changed) {
                                $done({ body: JSON.stringify(root) });
                                return;
                            }
                        }
                    }
                    catch (_) { }
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.taobao.wireless.home.") || lowerUrl.includes("newface.awesome") || lowerUrl.includes("newface.stream")) {
                    if (rawBody.startsWith("id:") || rawBody.includes("\nevent:") || rawBody.includes("\r\nevent:")) {
                        const out = handleSSEBody(rawBody, purifyHomeJson);
                        if (out) {
                            $done({ body: out });
                            return;
                        }
                    }
                    else {
                        if (processSingleJson(purifyHomeJson))
                            return;
                    }
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.taobao.reborn.mclaren") ||
                    lowerUrl.includes("mtop.taobao.mclaren.menue") ||
                    lowerUrl.includes("mtop.taobao.volvo.mytaobao")) {
                    if (rawBody.startsWith("id:") || rawBody.includes("\nevent:") || rawBody.includes("\r\nevent:")) {
                        const out = handleSSEBody(rawBody, purifyMineJson);
                        if (out) {
                            $done({ body: out });
                            return;
                        }
                    }
                    else {
                        if (processSingleJson(purifyMineJson))
                            return;
                    }
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.trade.query.bag") || lowerUrl.includes("mtop.trade.update.bag")) {
                    if (processSingleJson(purifyCartJson))
                        return;
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.relationrecommend.newfacerecommend.recommend")) {
                    if (rawBody.includes("recommend_orderlist") || rawBody.includes("recommend_orderdetail") ||
                        rawBody.includes("recommend_pay_success") || rawBody.includes("recommend_collection") ||
                        rawBody.includes("recommend_cart") || rawBody.includes("recommend_my_taobao") ||
                        rawBody.includes("recommend_waitpay") || rawBody.includes("recommend_order")) {
                        if (processSingleJson((root) => {
                            if (!root || !root.data || !root.data.containers || typeof root.data.containers !== "object")
                                return false;
                            let changed = false;
                            for (const ck of Object.keys(root.data.containers)) {
                                const lck = ck.toLowerCase();
                                if (lck.includes("orderlist") || lck.includes("orderdetail") ||
                                    lck.includes("pay_success") || lck.includes("collection") ||
                                    lck.includes("cart") || lck.includes("my_taobao") ||
                                    lck.includes("waitpay") || lck.includes("order")) {
                                    const c = root.data.containers[ck];
                                    if (c && c.base) {
                                        c.base.sections = [];
                                        if (c.base.pageParams)
                                            c.base.pageParams.isLastPage = "y";
                                        changed = true;
                                    }
                                    if (c && c.delta) {
                                        c.delta.sections = [];
                                        changed = true;
                                    }
                                }
                            }
                            return changed;
                        }))
                            return;
                    }
                    if (rawBody.includes("newdetail.taobao.com") || rawBody.includes("你可能喜欢")) {
                        if (processSingleJson((root) => {
                            let changed = rewriteNewDetailInNode(root, 0);
                            if (root && root.data && root.data.containers && typeof root.data.containers === "object") {
                                for (const ck in root.data.containers) {
                                    const c = root.data.containers[ck];
                                    if (!c)
                                        continue;
                                    for (const br of ["base", "delta"]) {
                                        if (c[br] && Array.isArray(c[br].sections)) {
                                            const before = c[br].sections.length;
                                            c[br].sections = c[br].sections.filter((sec) => {
                                                const t = collectText(sec, 600);
                                                return !(t.includes("你可能喜欢：") || t.includes("你可能喜欢:"));
                                            });
                                            if (c[br].sections.length !== before)
                                                changed = true;
                                        }
                                    }
                                }
                            }
                            return changed;
                        }))
                            return;
                    }
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.relationrecommend.wirelessrecommend.recommend/2.0/")) {
                    if (rawBody.includes("hintq_rolling")) {
                        if (processSingleJson((root) => {
                            if (root && root.data && root.data.result && root.data.result.result && Array.isArray(root.data.result.result.hintq_rolling)) {
                                if (root.data.result.result.hintq_rolling.length > 0) {
                                    root.data.result.result.hintq_rolling = [];
                                    return true;
                                }
                            }
                            return false;
                        }))
                            return;
                    }
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.relationrecommend.wirelessrecommend.recommend/1.0/")) {
                    if (rawBody.includes("searchdoor")) {
                        if (processSingleJson((root) => {
                            if (!root || !root.data || !Array.isArray(root.data.result))
                                return false;
                            let changed = false;
                            for (const item of root.data.result) {
                                if (item && Array.isArray(item.searchdoor)) {
                                    const before = item.searchdoor.length;
                                    item.searchdoor = item.searchdoor.filter((sd) => {
                                        const tt = String((sd && sd.tItemType) || "").toLowerCase();
                                        return tt.includes("history");
                                    });
                                    if (item.searchdoor.length !== before)
                                        changed = true;
                                }
                            }
                            return changed;
                        }))
                            return;
                    }
                    if (rawBody.includes("看了又看")) {
                        if (processSingleJson((root) => {
                            if (!root || !root.data || typeof root.data !== "object")
                                return false;
                            root.data.result = [];
                            root.data.data = {};
                            return true;
                        }))
                            return;
                    }
                    $done({});
                    return;
                }
                function purifyDetailStackData(stData) {
                    if (!stData || typeof stData !== "object")
                        return false;
                    let changed = false;
                    if (stData.global && stData.global.data && typeof stData.global.data === "object") {
                        const gd = stData.global.data;
                        if ("detail3FloatView" in gd) {
                            delete gd.detail3FloatView;
                            changed = true;
                        }
                        if (gd.skuV3Data && typeof gd.skuV3Data === "object") {
                            const sv3 = gd.skuV3Data;
                            const sdata = sv3.data;
                            if (sdata && typeof sdata === "object") {
                                const removed = new Set();
                                for (const k of Object.keys(sdata)) {
                                    const lk = k.toLowerCase();
                                    const comp = sdata[k];
                                    const tp = String((comp && comp.type) || "").toLowerCase();
                                    if (lk === "skunewusp" || lk === "usp" || lk === "uspcard" || lk === "retrievebubble" ||
                                        tp.includes("carousel_overlay") || tp.includes("newbuy_carousel") || tp.includes("close_retention_bubble")) {
                                        delete sdata[k];
                                        removed.add(k);
                                        changed = true;
                                    }
                                }
                                if (removed.size > 0 && sv3.hierarchy && sv3.hierarchy.structure) {
                                    sv3.hierarchy.structure = stripStructureKeys(sv3.hierarchy.structure, removed);
                                }
                            }
                        }
                    }
                    if (stData.data && typeof stData.data === "object") {
                        const compMap = stData.data;
                        const gt = compMap.detail4GoodsTag;
                        if (gt && gt.fields && Array.isArray(gt.fields.tags)) {
                            const before = gt.fields.tags.length;
                            gt.fields.tags = gt.fields.tags.filter((el) => {
                                if (!el || typeof el !== "object")
                                    return true;
                                if (el.type === "itemAddCartPopulation")
                                    return false;
                                if (el.actionParams && el.actionParams.selectData && el.actionParams.selectData.exParams &&
                                    el.actionParams.selectData.exParams.bizChannel === "DetailSP")
                                    return false;
                                return true;
                            });
                            if (gt.fields.tags.length !== before)
                                changed = true;
                        }
                        const removed = new Set();
                        for (const k of Object.keys(compMap)) {
                            const lk = k.toLowerCase();
                            const comp = compMap[k];
                            const tp = String((comp && comp.type) || "").toLowerCase();
                            if (lk === "skunewusp" || lk === "detail3floatview" || tp.includes("carousel_overlay")) {
                                delete compMap[k];
                                removed.add(k);
                                changed = true;
                            }
                        }
                        if (removed.size > 0 && stData.hierarchy && stData.hierarchy.structure) {
                            stData.hierarchy.structure = stripStructureKeys(stData.hierarchy.structure, removed);
                        }
                    }
                    return changed;
                }
                function purifyDetailJson(root) {
                    if (!root || !root.data || typeof root.data !== "object")
                        return false;
                    let changed = false;
                    if (Array.isArray(root.data.apiStack)) {
                        for (let i = 0; i < root.data.apiStack.length; i++) {
                            const item = root.data.apiStack[i];
                            if (item && item.data && purifyDetailStackData(item.data))
                                changed = true;
                        }
                    }
                    if (purifyDetailStackData(root.data))
                        changed = true;
                    return changed;
                }
                function purifyNewBuyJson(root) {
                    if (!root || !root.data || typeof root.data !== "object")
                        return false;
                    let changed = false;
                    const d = root.data;
                    const compMap = (d.data && typeof d.data === "object") ? d.data : null;
                    if (compMap) {
                        const removed = new Set();
                        for (const k of Object.keys(compMap)) {
                            const lk = k.toLowerCase();
                            if (lk.startsWith("item_") || lk.startsWith("shop_") || lk.startsWith("submit") ||
                                lk.startsWith("payment") || lk.startsWith("address") || lk.startsWith("delivery") || lk.startsWith("sku"))
                                continue;
                            const comp = compMap[k];
                            const tp = String((comp && comp.type) || "").toLowerCase();
                            if (lk === "uspcard" || lk === "usp" || lk === "skunewusp" || lk === "retrievebubble" ||
                                lk === "conditionsalecard" || lk.includes("conditionsalecard") ||
                                lk.includes("buyoneitemswindow") || lk.includes("buyonebusiness") ||
                                lk.includes("tiesale") || lk.includes("shunshoumai") ||
                                tp.includes("newbuy_carousel") || tp.includes("sku_v3_carousel_overlay") ||
                                tp.includes("close_retention_bubble") || tp.includes("tie_sale") || tp.includes("buyone") ||
                                tp.includes("usp") || tp.includes("retention")) {
                                delete compMap[k];
                                removed.add(k);
                                changed = true;
                            }
                        }
                        if (removed.size > 0 && d.hierarchy && d.hierarchy.structure) {
                            d.hierarchy.structure = stripStructureKeys(d.hierarchy.structure, removed);
                        }
                    }
                    return changed;
                }
                function cleanFlashBuySearch(obj, depth) {
                    if (!obj || depth > 7 || typeof obj !== "object")
                        return false;
                    let changed = false;
                    if (Array.isArray(obj)) {
                        for (let i = 0; i < obj.length; i++) {
                            if (cleanFlashBuySearch(obj[i], depth + 1))
                                changed = true;
                        }
                        return changed;
                    }
                    if (typeof obj.searchText === "string" && typeof obj.showText === "string" && obj.showText.length > 0) {
                        obj.searchText = "";
                        obj.showText = "";
                        changed = true;
                    }
                    for (const k in obj) {
                        if (obj[k] && typeof obj[k] === "object") {
                            if (cleanFlashBuySearch(obj[k], depth + 1))
                                changed = true;
                        }
                    }
                    return changed;
                }
                function purifyFlashBuyJson(root) {
                    if (!root || !root.data || typeof root.data !== "object")
                        return false;
                    let changed = false;
                    const d = root.data;
                    const compMap = (d.data && typeof d.data === "object") ? d.data : null;
                    if (compMap) {
                        const removed = new Set();
                        for (const k of Object.keys(compMap)) {
                            const lk = k.toLowerCase();
                            if (lk.includes("search") || lk.includes("header")) {
                                if (cleanFlashBuySearch(compMap[k], 0))
                                    changed = true;
                                continue;
                            }
                            if (lk === "miniapp_xsd_kingkong_new" || lk.includes("kingkong") || lk.includes("filter") || lk.includes("tab"))
                                continue;
                            if (lk === "frontend_float_template" || lk === "miniapp_xsd_super_subsidy_new" ||
                                lk === "channel_banner_scene" || lk.includes("float_template") ||
                                lk.includes("super_subsidy") || lk.includes("lowprice") || lk.includes("low_price") ||
                                lk.includes("popup") || lk.includes("pop_banner") || (lk.includes("banner") && !lk.includes("shop"))) {
                                delete compMap[k];
                                removed.add(k);
                                changed = true;
                                continue;
                            }
                            if (lk.includes("shop_list") && compMap[k] && compMap[k].fields && typeof compMap[k].fields === "object") {
                                const f = compMap[k].fields;
                                const arrKeys = [];
                                if (Array.isArray(f.list))
                                    arrKeys.push("list");
                                if (Array.isArray(f.items))
                                    arrKeys.push("items");
                                if (arrKeys.length > 0) {
                                    for (const ak of arrKeys) {
                                        const before = f[ak].length;
                                        f[ak] = f[ak].filter((item) => {
                                            const it = collectText(item, 700);
                                            if (it.includes("天天抽15元") || it.includes("免单红包") || it.includes("考试季") || it.includes("超低价精选"))
                                                return false;
                                            const ibc = String((item && item.bizCode) || "").toLowerCase();
                                            if (ibc === "banner" || ibc.includes("recommend_banner"))
                                                return false;
                                            const cl = item && item.fields && item.fields.contentList;
                                            if (Array.isArray(cl)) {
                                                for (const c of cl) {
                                                    if (c && c.feedbackDTO &&
                                                        String(c.feedbackDTO.spaceCode || "").toUpperCase() === "ALSC_ELEINDEX_RECOMMEND_BANNER")
                                                        return false;
                                                }
                                            }
                                            const selfs = item && item.Self;
                                            if (Array.isArray(selfs)) {
                                                let banner = false;
                                                let shop = false;
                                                for (const x of selfs) {
                                                    const b = String((x && x.bizCode) || "").toLowerCase();
                                                    if (b === "banner")
                                                        banner = true;
                                                    if (b.includes("shop") || b.includes("coupon") || b.includes("cell"))
                                                        shop = true;
                                                }
                                                if (banner && !shop)
                                                    return false;
                                            }
                                            return true;
                                        });
                                        if (f[ak].length !== before)
                                            changed = true;
                                    }
                                    continue;
                                }
                            }
                            const txt = collectText(compMap[k], 700);
                            if (txt.includes("起送") && txt.includes("月售"))
                                continue;
                            if (txt.includes("今日免单") || txt.includes("天天抽15元") || txt.includes("免单红包") ||
                                txt.includes("超低价精选") || txt.includes("换季感冒") || txt.includes("流感发烧") ||
                                txt.includes("领流感守护券") || (txt.includes("爆品团") && txt.includes("免凑单"))) {
                                delete compMap[k];
                                removed.add(k);
                                changed = true;
                            }
                        }
                        if (removed.size > 0 && d.hierarchy && d.hierarchy.structure) {
                            d.hierarchy.structure = stripStructureKeys(d.hierarchy.structure, removed);
                        }
                    }
                    if (Array.isArray(d.sections)) {
                        const before = d.sections.length;
                        d.sections = d.sections.filter((sec) => {
                            const txt = collectText(sec, 600);
                            if (txt.includes("起送") && txt.includes("月售"))
                                return true;
                            if (txt.includes("今日免单") || txt.includes("天天抽15元") || txt.includes("免单红包") ||
                                txt.includes("超低价精选") || txt.includes("换季感冒") || txt.includes("流感发烧") ||
                                (txt.includes("爆品团") && txt.includes("免凑单"))) {
                                return false;
                            }
                            return true;
                        });
                        if (d.sections.length !== before)
                            changed = true;
                    }
                    return changed;
                }
                function purifyMessagesJson(root) {
                    if (!root || !root.data || typeof root.data !== "object")
                        return false;
                    let changed = false;
                    const d = root.data;
                    if (Array.isArray(d.model)) {
                        const before = d.model.length;
                        d.model = d.model.filter((m) => {
                            if (!m || typeof m !== "object")
                                return true;
                            const name = String(m.name || "");
                            const desc = String(m.description || "");
                            const oriId = String(m.oriId || "");
                            const bt = String(m.bizType || "");
                            if (oriId === "1770349410617" || bt === "20441" || name.includes("AI购物助手") || name.includes("AI助手") || desc.includes("千问Agent")) {
                                return false;
                            }
                            return true;
                        });
                        if (d.model.length !== before)
                            changed = true;
                    }
                    if (Array.isArray(d.dataProtocols)) {
                        const before = d.dataProtocols.length;
                        d.dataProtocols = d.dataProtocols.filter((p) => {
                            const txt = collectText(p, 600);
                            if (txt.includes("1770349410617") || txt.includes("20441") || txt.includes("AI购物助手") || txt.includes("AI助手")) {
                                return false;
                            }
                            return true;
                        });
                        if (d.dataProtocols.length !== before)
                            changed = true;
                    }
                    if (d.serverStatus && typeof d.serverStatus.platformCrowdConfig === "string") {
                        try {
                            const cfg = JSON.parse(d.serverStatus.platformCrowdConfig);
                            if (cfg && Array.isArray(cfg.skeleton)) {
                                const before = cfg.skeleton.length;
                                cfg.skeleton = cfg.skeleton.filter((sk) => {
                                    const t = collectText(sk, 400);
                                    return !(t.includes("AI助手") || t.includes("AI购物助手") || t.includes("20441"));
                                });
                                if (cfg.skeleton.length !== before) {
                                    d.serverStatus.platformCrowdConfig = JSON.stringify(cfg);
                                    changed = true;
                                }
                            }
                        }
                        catch (_) { }
                    }
                    return changed;
                }
                if (lowerUrl.includes("mtop.taobao.detail.data.get")) {
                    const hasDetailJunk = (s) => s.includes("detail3FloatView") ||
                        s.includes('"bizChannel":"DetailSP"') ||
                        s.includes('"type":"itemAddCartPopulation"') ||
                        s.includes("skuNewUsp") ||
                        s.includes("carousel_overlay") ||
                        s.includes("close_retention_bubble");
                    if (hasDetailJunk(rawBody)) {
                        if (rawBody.startsWith("id:") || rawBody.includes("\nevent:") || rawBody.includes("\r\nevent:")) {
                            const out = handleSSEBody(rawBody, purifyDetailJson, hasDetailJunk);
                            if (out) {
                                $done({ body: out });
                                return;
                            }
                        }
                        else {
                            if (processSingleJson(purifyDetailJson))
                                return;
                        }
                    }
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.taobao.newbuy.data.adjust") ||
                    lowerUrl.includes("mtop.taobao.newbuy.data.build") ||
                    lowerUrl.includes("mtop.trade.order.build")) {
                    if (processSingleJson(purifyNewBuyJson))
                        return;
                    $done({});
                    return;
                }
                if (lowerUrl.includes("waimai-guide.ele.me/gw/mtop.alsc.")) {
                    if (processSingleJson(purifyFlashBuyJson))
                        return;
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.taobao.bentley.plugin.account.batch") ||
                    lowerUrl.includes("mtop.taobao.wireless.amp.imba.sync.rebase") ||
                    lowerUrl.includes("mtop.taobao.alimp.bentley.msg.deliver")) {
                    if (processSingleJson(purifyMessagesJson))
                        return;
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.taobao.shot.resources.load")) {
                    if (rawBody.includes("newAdvertisingSlot") || rawBody.includes("购物清单") || rawBody.includes("赢666元红包")) {
                        if (processSingleJson((root) => {
                            if (!root || !root.data || !root.data.value || typeof root.data.value !== "object")
                                return false;
                            let changed = false;
                            for (const k of Object.keys(root.data.value)) {
                                const box = root.data.value[k];
                                if (!box || !Array.isArray(box.subContainerList))
                                    continue;
                                for (let i = 0; i < box.subContainerList.length; i++) {
                                    const sub = box.subContainerList[i];
                                    if (!sub || !Array.isArray(sub.resourceList))
                                        continue;
                                    const before = sub.resourceList.length;
                                    sub.resourceList = sub.resourceList.filter((r) => {
                                        if (!r || typeof r !== "object")
                                            return true;
                                        if (r.componentCode === "newAdvertisingSlot")
                                            return false;
                                        const txt = collectText(r, 400);
                                        if (txt.includes("购物清单") || txt.includes("赢666元红包"))
                                            return false;
                                        return true;
                                    });
                                    if (sub.resourceList.length !== before)
                                        changed = true;
                                }
                            }
                            return changed;
                        }))
                            return;
                    }
                    $done({});
                    return;
                }
                $done({});
            })();
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response), Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done), Object.prototype.hasOwnProperty.call(__rtScope, "$argument") ? __rtScope["$argument"] : (typeof $argument === 'undefined' ? undefined : $argument));
    });
    const __rtApplyApis = (0, function (config, host, run) {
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
