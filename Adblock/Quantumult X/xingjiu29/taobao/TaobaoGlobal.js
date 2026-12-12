/* SPDX-License-Identifier: GPL-3.0-only; ScriptHub derivative. */
(function () {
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
    if ((__rtHost.response === undefined ? 'request' : 'response') !== "response")
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtConfig = { "apiPlan": { "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" } } };
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($request, $response, $done) {
            function b64dec(s) {
                var c = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
                var out = [], buf = 0, bits = 0;
                for (var i = 0; i < s.length; i++) {
                    var ch = s.charAt(i);
                    if (ch === "=")
                        break;
                    var v = c.indexOf(ch);
                    if (v < 0)
                        continue;
                    buf = (buf << 6) | v;
                    bits += 6;
                    if (bits >= 8) {
                        bits -= 8;
                        out.push((buf >> bits) & 0xff);
                    }
                }
                return out;
            }
            function b64enc(bytes) {
                var c = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
                var out = "";
                for (var i = 0; i < bytes.length; i += 3) {
                    var b0 = bytes[i];
                    var b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
                    var b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
                    out += c.charAt(b0 >> 2);
                    out += c.charAt(((b0 & 3) << 4) | (b1 >> 4));
                    out += i + 1 < bytes.length ? c.charAt(((b1 & 15) << 2) | (b2 >> 6)) : "=";
                    out += i + 2 < bytes.length ? c.charAt(b2 & 63) : "=";
                }
                return out;
            }
            function toStr(a) {
                var s = "";
                for (var i = 0; i < a.length; i++)
                    s += String.fromCharCode(a[i]);
                try {
                    return decodeURIComponent(escape(s));
                }
                catch (e) {
                    return s;
                }
            }
            function bodyToString(b) {
                if (b === null || b === undefined)
                    return "";
                if (typeof b === "string")
                    return b.replace(/^\s+|\s+$/g, "");
                if (typeof b === "object" && typeof b.length === "number") {
                    var a = [];
                    for (var i = 0; i < b.length; i++)
                        a.push(b[i] & 0xff);
                    return toStr(a).replace(/^\s+|\s+$/g, "");
                }
                return String(b);
            }
            var BLOCK_TITLES = [
                "神店榜", "TopPicks", "Top Picks", "淘金币", "飞猪旅行", "物流中心",
                "看短剧", "AI陪你逛", "Bonus", "短剧", "淘宝秒杀", "淘宝直播",
                "大牌补贴", "淘工厂", "芭芭农场"
            ];
            var BLOCK_IMG_IDS = ["O1CN01XiFCojoDqHJ2ulb4"];
            function titleOf(el) {
                try {
                    if (el.smartContent && typeof el.smartContent === "object" && typeof el.smartContent.title === "string")
                        return el.smartContent.title;
                    if (typeof el.title === "string")
                        return el.title;
                    if (el["0"] && typeof el["0"] === "object" && typeof el["0"].title === "string")
                        return el["0"].title;
                }
                catch (e) { }
                return "";
            }
            function shouldDrop(el) {
                var t = titleOf(el);
                if (t && BLOCK_TITLES.indexOf(t) >= 0)
                    return true;
                try {
                    var s = JSON.stringify(el);
                    if (s.length > 80000)
                        return false;
                    for (var i = 0; i < BLOCK_IMG_IDS.length; i++) {
                        if (s.indexOf(BLOCK_IMG_IDS[i]) >= 0)
                            return true;
                    }
                }
                catch (e) { }
                return false;
            }
            function trim(root) {
                var removed = 0;
                (function walk(o, depth) {
                    if (!o || typeof o !== "object" || depth > 12)
                        return;
                    if (Array.isArray(o)) {
                        for (var i = o.length - 1; i >= 0; i--) {
                            var el = o[i];
                            if (el && typeof el === "object" && shouldDrop(el)) {
                                o.splice(i, 1);
                                removed++;
                                continue;
                            }
                            walk(el, depth + 1);
                        }
                        return;
                    }
                    for (var k in o)
                        walk(o[k], depth + 1);
                })(root, 0);
                return removed;
            }
            function isIntlSection(sec) {
                var t = "";
                try {
                    t = String((sec && sec.template && sec.template.name) || "").toLowerCase();
                }
                catch (e) { }
                return t.indexOf("homeintl") >= 0 || t.indexOf("_intl") >= 0;
            }
            function hdrValue(name) {
                var h = ($request && $request.headers) || {};
                for (var k in h) {
                    if (String(k).toLowerCase() === name)
                        return String(h[k] || "");
                }
                return "";
            }
            var REGION = hdrValue("x-region-channel").toUpperCase();
            var I18N = hdrValue("x-app-i18n").toUpperCase();
            var SITE_KNOWN = REGION.length > 0 || I18N.length > 0;
            var IS_GLOBAL_SITE = !SITE_KNOWN || REGION.indexOf("GLOBAL") >= 0 || I18N.indexOf("GLOBAL") >= 0;
            function clearWords(node, depth) {
                if (!node || typeof node !== "object" || depth > 14)
                    return 0;
                var n = 0;
                if (Array.isArray(node)) {
                    for (var i = 0; i < node.length; i++)
                        n += clearWords(node[i], depth + 1);
                    return n;
                }
                for (var k in node) {
                    var v = node[k];
                    var lk = k.toLowerCase();
                    if (typeof v === "string") {
                        if (lk === "searchtext" || lk === "displaytext") {
                            if (v.length > 0) {
                                node[k] = "";
                                n++;
                            }
                        }
                    }
                    else if (v && typeof v === "object") {
                        n += clearWords(v, depth + 1);
                    }
                }
                return n;
            }
            function cleanSearchBar(sec) {
                var sub = sec && sec.subSection;
                if (!sub || typeof sub !== "object")
                    return 0;
                var n = 0;
                var tb = sub.tabBar;
                if (tb && tb.item && typeof tb.item === "object" && !Array.isArray(tb.item)) {
                    var keys = Object.keys(tb.item).sort(function (a, b) { return Number(a) - Number(b); });
                    var kept = [];
                    for (var i = 0; i < keys.length; i++) {
                        var it = tb.item[keys[i]];
                        var c = (it && it.content) || {};
                        var title = String(c.title || c.selectTitle || "");
                        var biz = String(c.bizCode || "").toLowerCase();
                        if (title.indexOf("推荐") >= 0 || title.indexOf("关注") >= 0 ||
                            biz.indexOf("tuijian") >= 0 || biz.indexOf("subscribe") >= 0) {
                            kept.push(it);
                        }
                        else {
                            n++;
                        }
                    }
                    if (n > 0) {
                        var m = {};
                        for (var j = 0; j < kept.length; j++)
                            m[String(j)] = kept[j];
                        tb.item = m;
                    }
                }
                var boxes = [];
                if (sub.intl_tuijian && sub.intl_tuijian.subSection && sub.intl_tuijian.subSection.searchBox) {
                    boxes.push(sub.intl_tuijian.subSection.searchBox);
                }
                for (var k in sub) {
                    if (k === "tabBar")
                        continue;
                    var node = sub[k];
                    if (node && typeof node === "object" && node.subSection && node.subSection.searchBox) {
                        boxes.push(node.subSection.searchBox);
                    }
                }
                for (var q = 0; q < boxes.length; q++)
                    n += clearWords(boxes[q], 0);
                return n;
            }
            function trimHome(root) {
                if (!IS_GLOBAL_SITE)
                    return 0;
                var conts = root && root.data && root.data.containers;
                if (!conts || typeof conts !== "object")
                    return 0;
                var n = 0;
                for (var ck in conts) {
                    var c = conts[ck];
                    if (!c || typeof c !== "object")
                        continue;
                    for (var bi = 0; bi < 2; bi++) {
                        var b = c[bi === 0 ? "base" : "delta"];
                        if (!b || typeof b !== "object" || !Array.isArray(b.sections))
                            continue;
                        var secs = b.sections;
                        var next = [];
                        for (var i = 0; i < secs.length; i++) {
                            var sec = secs[i];
                            if (!sec || typeof sec !== "object") {
                                next.push(sec);
                                continue;
                            }
                            var bc = String(sec.sectionBizCode || "").toLowerCase();
                            var intl = isIntlSection(sec);
                            if (intl && (bc === "bigsales" || bc.indexOf("bigsales") === 0)) {
                                n++;
                                continue;
                            }
                            if (intl && (bc === "newbox" || bc.indexOf("newbox") === 0)) {
                                n++;
                                continue;
                            }
                            if (intl && (bc.indexOf("icon_convert_slide") === 0 || bc.indexOf("icon_slider") >= 0 || bc.indexOf("slider_icons") >= 0)) {
                                n++;
                                continue;
                            }
                            if (intl && (bc === "dxsearchbar" || bc.indexOf("searchbar") >= 0))
                                n += cleanSearchBar(sec);
                            next.push(sec);
                        }
                        if (next.length !== secs.length)
                            b.sections = next;
                    }
                }
                return n;
            }
            var MINE_DROP_PREFIX = ["promotioncardmodule", "appmodule"];
            function stripStructure(structure, names) {
                var set = {};
                for (var i = 0; i < names.length; i++)
                    set[names[i]] = 1;
                for (var k in structure) {
                    var v = structure[k];
                    if (!Array.isArray(v))
                        continue;
                    var next = [];
                    for (var j = 0; j < v.length; j++) {
                        if (typeof v[j] === "string" && set[v[j]])
                            continue;
                        next.push(v[j]);
                    }
                    structure[k] = next;
                }
            }
            function trimMine(root) {
                if (!IS_GLOBAL_SITE)
                    return 0;
                var d = root && root.data;
                if (!d || typeof d !== "object")
                    return 0;
                var n = 0;
                var removed = [];
                var maps = [];
                if (d.data && typeof d.data === "object")
                    maps.push(d.data);
                if (d.hierarchyData && typeof d.hierarchyData === "object")
                    maps.push(d.hierarchyData);
                for (var mi = 0; mi < maps.length; mi++) {
                    var mp = maps[mi];
                    for (var k in mp) {
                        var lk = k.toLowerCase();
                        var hit = false;
                        for (var pi = 0; pi < MINE_DROP_PREFIX.length; pi++) {
                            if (lk.indexOf(MINE_DROP_PREFIX[pi]) === 0) {
                                hit = true;
                                break;
                            }
                        }
                        if (!hit)
                            continue;
                        delete mp[k];
                        removed.push(k);
                        n++;
                    }
                }
                if (removed.length > 0 && d.hierarchy && d.hierarchy.structure && typeof d.hierarchy.structure === "object") {
                    stripStructure(d.hierarchy.structure, removed);
                }
                return n;
            }
            function strToBytes(s) {
                var a = [];
                try {
                    var e = unescape(encodeURIComponent(s));
                    for (var i = 0; i < e.length; i++)
                        a.push(e.charCodeAt(i) & 0xff);
                }
                catch (err) {
                    for (var j = 0; j < s.length; j++)
                        a.push(s.charCodeAt(j) & 0xff);
                }
                return a;
            }
            var url = $request.url;
            var raw = bodyToString($response.body);
            var layers = 0;
            var text = raw;
            while (layers < 3 && text.charAt(0) !== "{") {
                var next = toStr(b64dec(text));
                if (!next || next === text)
                    break;
                text = next;
                layers++;
            }
            var j = null;
            try {
                j = JSON.parse(text);
            }
            catch (e) {
                j = null;
            }
            if (!j || typeof j !== "object") {
                $done({});
            }
            else {
                var n = trim(j);
                var n2 = 0;
                try {
                    n2 = trimHome(j) + trimMine(j);
                }
                catch (e2) { }
                console.log("TAOBAO_TRIM removed=" + n + "+" + n2 + " url=" + url.slice(0, 60));
                var outStr = JSON.stringify(j);
                for (var L = 0; L < layers; L++) {
                    outStr = b64enc(strToBytes(outStr));
                }
                $done({ body: outStr });
            }
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request), Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done));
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
                trailerView(result, "h2_trailers", null, true);
            if (own(value, "statusCode")) {
                result["status"] = status(value["statusCode"]);
                delete result["statusCode"];
            }
            const data = binaryBody(value);
            {
                if (data !== undefined && (typeof result.body !== 'string')) {
                    const body = bytes(data);
                    result.body = ("response" === (requestRole ? 'request' : 'response') || requestRole && false)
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
            if (!synthetic && false && false && own(out, 'path')) {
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
                if (!['url', 'headers', 'body', 'bodyBytes', 'status', 'abort', ...([]), ...([]), ...([])].includes(key)) {
                    delete out[key];
                }
            delete out.abort;
            if (!synthetic && true && own(out, 'headers') && !own(out, 'body') && !own(out, 'bodyBytes') && true) {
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
            else
                ;
            const out = message(payload, synthetic);
            if (synthetic) {
                {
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
            $request: request, $response: response, $done: done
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
