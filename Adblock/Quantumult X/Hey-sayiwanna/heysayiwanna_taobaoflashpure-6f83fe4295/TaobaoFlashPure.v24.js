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
    const __rtContexts = { "request": { "qx": { "apiPlan": { "source": { "responseStatus": "status", "responseTrailers": "h2_trailers", "scriptStartTime": "date", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": true }, "http": { "responseTrailers": "h2_trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "node", "timeoutMs": 1, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": true } }, "notification": { "root": "$notification.post", "open": "openUrl", "media": "mediaUrl", "action": null, "openAction": null, "stringLink": true, "delay": true }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "typed" }, "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" }, "qxHttp": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "methods": ["get", "post", "put", "delete", "head", "options", "patch"] }, "phase": "request", "responseBody": false, "name": "TaobaoFlashPure.v24.js" } }, "response": { "qx": { "apiPlan": { "source": { "responseStatus": "status", "responseTrailers": "h2_trailers", "scriptStartTime": "date", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": true }, "http": { "responseTrailers": "h2_trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "node", "timeoutMs": 1, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": true } }, "notification": { "root": "$notification.post", "open": "openUrl", "media": "mediaUrl", "action": null, "openAction": null, "stringLink": true, "delay": true }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "typed" }, "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" }, "qxHttp": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "methods": ["get", "post", "put", "delete", "head", "options", "patch"] }, "phase": "response", "responseBody": true, "name": "淘宝闪购核心净化" } } }, __rtConfig = __rtContexts[__rtHost.response === undefined ? 'request' : 'response']?.[__rtTarget];
    if (!__rtConfig)
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($loon, $task, $prefs, $persistentStore, $request, $done, $response, TextDecoder) {
            function tbpure() {
                const IS_LOON = typeof $loon !== "undefined";
                const IS_QX = !IS_LOON && (typeof $task !== "undefined" || (typeof $prefs !== "undefined" && typeof $persistentStore === "undefined"));
                const url = (typeof $request !== "undefined" && $request && $request.url) || "";
                const rStore = (k) => { try {
                    return IS_QX ? $prefs.valueForKey(k) : $persistentStore.read(k);
                }
                catch (_) {
                    return null;
                } };
                const wStore = (v, k) => {
                    try {
                        if (IS_QX)
                            return v ? $prefs.setValueForKey(v, k) : $prefs.removeValueForKey(k);
                        return $persistentStore.write(v, k);
                    }
                    catch (_) {
                        return false;
                    }
                };
                const echo = (status, type, body) => {
                    const headers = { "Content-Type": type, "Cache-Control": "no-store" };
                    return IS_QX ? $done({ status: "HTTP/1.1 " + status + (status === 200 ? " OK" : " Bad Request"), headers, body })
                        : $done({ response: { status, headers, body } });
                };
                const SET_KEY = "TaobaoFlashPure_settings", POOL_KEY = "TaobaoFlashPure_kk_pool", FILT_KEY = "TaobaoFlashPure_filter_cache_mini", TB_POOL_KEY = "TaobaoFlashPure_kk_pool_tb";
                if (typeof $response === "undefined") {
                    if (url.includes("/tbpure/"))
                        return settingsPage();
                    const OK = '"ret":["SUCCESS::调用成功"]';
                    const EMPTY_PAGE = '{"data":{"data":{},"structure":{"root":[]}},' + OK + ',"v":"1.0"}';
                    const GW = (p) => new RegExp("^https?:\\/\\/(?:[\\w-]+\\.)?ele\\.me\\/gw\\/mtop\\." + p);
                    const LOCAL = [
                        [GW("alsc\\.eleme\\.bootup\\.screen\\.data\\.get\\/"), '{"data":{"code":0,"data":{"fields":{"cacheStrategy":1,"items":[],"ext":{},"content":{"compareThresholdValue":0}},"items":[]},"message":"SUCCESS"},' + OK + ',"v":"1.0"}'],
                        [GW("alsc\\.eleme\\.trigger\\.respond(?:\\.v\\d+)?\\/"), '{"data":{"code":"500","errorName":"TRIGGER_DECISION_EMPTY","isSuccess":false,"msg":"触点供给决策空"},' + OK + ',"v":"1.0"}'],
                        [GW("alsc\\.eleme\\.trigger\\.opportunity\\.query\\/"), '{"data":{"code":"200","data":{"events":{},"features":[],"opportunities":[]},"errorName":"SUCCESS","isSuccess":true,"msg":"请求成功"},' + OK + ',"v":"1.0"}'],
                        [GW("alsc\\.card\\.carddatarecallfacade\\/.+?%22bizSource%22%3A%22app_popup%22"), '{"data":{"data":{},"resulFlag":true,"resultMsg":"SUCCESS"},' + OK + ',"v":"1.0"}'],
                        [GW("alsc\\.eleme\\.(?:secondfloor|cart\\.feeds)\\/"), EMPTY_PAGE],
                        [GW("alsc\\.eleme\\.bottomtab\\/"), '{"data":{"fields":{},"userTracks":{}},' + OK + ',"v":"1.0"}'],
                        [GW("(?:o2o\\.ad(?:\\.(?:exposure|click)\\.get)?|life\\.ad\\.click\\.get|alsc\\.kbtcdp\\.ele\\.(?:feedback|batchfeedback)|alsc\\.notify\\.marketbanneruserfeedback|alsc\\.playgame\\.widget\\.token\\.query|alsc\\.eleme\\.miniapp\\.popup|eleme\\.bulletin|taobao\\.upp\\.service\\.gateway)\\/"), '{"data":{},' + OK + '}'],
                        [/^https?:\/\/(?:acs|guide-acs)\.m\.taobao\.com\/gw\/mtop\.(?:o2o\.ad\.gateway\.get|alibaba\.advertisementservice\.getadv|etao\.noah\.query\/.*tao_splash|fliggy\.crm\.screen\.(?:allresource|predict)|alimama\.etao\.config\.query\/.+?etao_advertise|film\.mtopadvertiseapi\.queryadvertise|taobao\.(?:wireless\.home\.splash|cloudvideo\.video\.query))/, '{"data":{},' + OK + '}']
                    ];
                    for (const [re, body] of LOCAL)
                        if (re.test(url))
                            return echo(200, body[0] === "{" ? "application/json" : "text/plain", body);
                    return $done({});
                }
                let raw = $response && $response.body;
                if (raw && typeof raw !== "string") {
                    try {
                        raw = new TextDecoder("utf-8").decode(raw);
                    }
                    catch (_) {
                        return $done({});
                    }
                }
                if (typeof raw !== "string" || raw.length < 10)
                    return $done({});
                const del = (o, keys) => {
                    let hit = false;
                    if (o && typeof o === "object")
                        for (const k of keys)
                            if (k in o && o[k] != null) {
                                delete o[k];
                                hit = true;
                            }
                    return hit;
                };
                const filt = (o, k, keep) => {
                    const a = o && o[k];
                    if (!Array.isArray(a))
                        return false;
                    const b = a.filter(keep);
                    if (b.length === a.length)
                        return false;
                    o[k] = b;
                    return true;
                };
                const hasAny = (s, arr) => arr.some((x) => s.includes(x));
                const IS_TB = (() => {
                    const h = (typeof $request !== "undefined" && $request && $request.headers) || {};
                    for (const k of Object.keys(h))
                        if (k.toLowerCase() === "x-appkey")
                            return String(h[k]) === "21380790";
                    return false;
                })();
                const span = (s, from, to, key) => {
                    const kq = '"' + key + '"';
                    let i = s.indexOf(kq, from);
                    while (i >= 0 && i < to) {
                        let j = i + kq.length;
                        while (s[j] === " ")
                            j++;
                        if (s[j] === ":") {
                            j++;
                            while (s[j] === " ")
                                j++;
                            if (s[j] === "{" || s[j] === "[") {
                                let depth = 0, inStr = false;
                                for (let q = j; q < to; q++) {
                                    const c = s[q];
                                    if (inStr) {
                                        if (c === "\\")
                                            q++;
                                        else if (c === '"')
                                            inStr = false;
                                        continue;
                                    }
                                    if (c === '"')
                                        inStr = true;
                                    else if (c === "{" || c === "[")
                                        depth++;
                                    else if (c === "}" || c === "]") {
                                        if (--depth === 0)
                                            return { k: i, start: j, end: q + 1 };
                                    }
                                }
                                return null;
                            }
                        }
                        i = s.indexOf(kq, i + kq.length);
                    }
                    return null;
                };
                const elems = (s, start, end) => {
                    const out = [];
                    let depth = 0, inStr = false, b = -1;
                    for (let q = start + 1; q < end - 1; q++) {
                        const c = s[q];
                        if (inStr) {
                            if (c === "\\")
                                q++;
                            else if (c === '"')
                                inStr = false;
                            continue;
                        }
                        if (c === " " || c === "\n" || c === "\r" || c === "\t")
                            continue;
                        if (b < 0)
                            b = q;
                        if (c === '"')
                            inStr = true;
                        else if (c === "{" || c === "[")
                            depth++;
                        else if (c === "}" || c === "]")
                            depth--;
                        else if (c === "," && depth === 0) {
                            out.push([b, q]);
                            b = -1;
                        }
                    }
                    if (b >= 0) {
                        let e = end - 1;
                        while (e > b && /\s/.test(s[e - 1]))
                            e--;
                        out.push([b, e]);
                    }
                    return out;
                };
                const dropMember = (s, sp) => {
                    let a = sp.k, b = sp.end;
                    let r = b;
                    while (s[r] === " ")
                        r++;
                    if (s[r] === ",")
                        return s.slice(0, a) + s.slice(r + 1);
                    let l = a - 1;
                    while (l >= 0 && s[l] === " ")
                        l--;
                    if (s[l] === ",")
                        return s.slice(0, l) + s.slice(b);
                    return s.slice(0, a) + s.slice(b);
                };
                const send = (obj, dropHeaders) => {
                    const body = JSON.stringify(obj);
                    if (!dropHeaders)
                        return $done({ body });
                    const headers = Object.assign({}, $response.headers || {});
                    for (const hk of Object.keys(headers))
                        if (dropHeaders.test(hk))
                            delete headers[hk];
                    return $done({ headers, body });
                };
                const KK_DROP = new Set(["0元领水果", "免费领水果", "天天抽奖", "天天赚现金", "天天夺宝", "赚吃货豆", "借钱", "信用卡", "数字藏品", "先享后付", "下单返"]);
                const isDropKk = (n, bc) => KK_DROP.has(n) || bc.startsWith("JR#") || ["XXHF#1", "YH#1", "YH#4", "YH#7", "YH#9"].includes(bc);
                const DROP_FUNC = new Set(["下单返", "天天赚现金", "天天夺宝", "天天抽奖", "免费领水果", "0元领水果", "邀友跑单", "合作开店", "先享后付", "小饿评审", "碳账户", "我的公益", "借钱", "信用卡"]);
                if (url.includes("expired-exp-config.json")) {
                    if (!hasAny(raw, ["globalTriggerEngine", "eleme_global_trigger_jgs_popup_template", "home_recommendList_refreshEnable_tianjiang"]))
                        return $done({});
                    const next = raw
                        .replace(/"globalTriggerEngine"\s*:\s*"(?:\\.|[^"\\])*"/g, '"globalTriggerEngine":"{}"')
                        .replace(/"eleme_global_trigger_jgs_popup_template\\":\\"1\\"/g, '"eleme_global_trigger_jgs_popup_template\\":\\"0\\"')
                        .replace(/"home_recommendList_refreshEnable_tianjiang"\s*:\s*"(?:\\.|[^"\\])*"/g, '"home_recommendList_refreshEnable_tianjiang":"{\\"enable\\":\\"0\\"}"');
                    if (next === raw)
                        return $done({});
                    const headers = Object.assign({}, $response.headers || {});
                    for (const hk of Object.keys(headers))
                        if (/^(?:content-length|etag|content-md5|x-oss-hash-crc64ecma|last-modified)$/i.test(hk))
                            delete headers[hk];
                    return $done({ headers, body: next });
                }
                if (url.includes("alsc-config.ele.me/api/config/app/route")) {
                    const NS = ["popupWindow_globalConfig", "et_home_return", "ios_extlink_page", "extlink_page", "bootup_screen_config", "eleme_splash_config", "eleme_tabbar", "ele_tab_container", "eleme_iOS_H3", "lmagex_prepush_config_home", "lmagex_prepush_config"];
                    if (!hasAny(raw, NS))
                        return $done({});
                    const obj = JSON.parse(raw), DROP_NS = new Set(NS);
                    if (!obj || !obj.data || !Array.isArray(obj.data.allNamespaces))
                        return $done({});
                    let ch = false;
                    if (rStore("TaobaoFlashPure_tab_touched") === "1")
                        DROP_NS.delete("eleme_tabbar");
                    if (filt(obj.data, "allNamespaces", (it) => !DROP_NS.has(String((it && it.namespace) || ""))))
                        ch = true;
                    return ch ? send(obj, /^(?:content-length|etag)$/i) : $done({});
                }
                if (url.includes("mtop.alsc.eleme.order.detail.")) {
                    const AD_MARK = "ALSC_ELEMAP_GAMEWINDOW";
                    let out = raw;
                    if (url.includes("order.detail.tb.window")) {
                        const sp = span(out, 0, out.length, "orderDetailTbWindow");
                        if (sp && out[sp.start] === "[" && sp.end - sp.start > 2)
                            out = out.slice(0, sp.start) + "[]" + out.slice(sp.end);
                    }
                    else {
                        if (!hasAny(raw, [AD_MARK, '"order_detail_feeds"']))
                            return $done({});
                        let svc = span(out, 0, out.length, "order_detail_services");
                        if (svc && out.slice(svc.start, svc.end).includes(AD_MARK)) {
                            const tr = span(out, svc.start, svc.end, "triggerService");
                            if (tr && out[tr.start] === "[") {
                                const els = elems(out, tr.start, tr.end);
                                const keep = els.filter((e) => !out.slice(e[0], e[1]).includes(AD_MARK));
                                if (keep.length !== els.length)
                                    out = out.slice(0, tr.start) + "[" + keep.map((e) => out.slice(e[0], e[1])).join(",") + "]" + out.slice(tr.end);
                            }
                            svc = span(out, 0, out.length, "order_detail_services");
                            const ap = svc && span(out, svc.start, svc.end, "afterPurchaseService");
                            if (ap && out.slice(ap.start, ap.end).includes(AD_MARK))
                                out = dropMember(out, ap);
                        }
                        const fd = span(out, 0, out.length, "order_detail_feeds");
                        if (fd) {
                            const it = span(out, fd.start, fd.end, "items");
                            if (it && out[it.start] === "[" && it.end - it.start > 2) {
                                out = out.slice(0, it.start) + "[]" + out.slice(it.end);
                                const fd2 = span(out, 0, out.length, "order_detail_feeds");
                                const eb = fd2 && span(out, fd2.start, fd2.end, "extendBlock");
                                if (eb) {
                                    const seg = out.slice(eb.start, eb.end), seg2 = seg.replace(/"hasMore":\s*true/, '"hasMore":false');
                                    if (seg2 !== seg)
                                        out = out.slice(0, eb.start) + seg2 + out.slice(eb.end);
                                }
                            }
                        }
                    }
                    if (out === raw)
                        return $done({});
                    try {
                        JSON.parse(out);
                    }
                    catch (_) {
                        return $done({});
                    }
                    return $done({ body: out });
                }
                if (url.includes("notify.querymisthomecenterbyuserid")) {
                    const next = raw.replace(/"activityMsgUnReadCount"\s*:\s*"[1-9]\d*"/g, '"activityMsgUnReadCount":"0"');
                    return next !== raw ? $done({ body: next }) : $done({});
                }
                if (url.includes("notify.msgcenterfirstpageinfo") || url.includes("notify.msgcentersecondpageinfo")) {
                    const keepHb = getCfg().keep_hb;
                    if (!hasAny(raw, ['"marketBanner"', '"热门活动"', '"accountId":349', '"subjectId":"130321"', '"exposureMsgAccountInfoList":[{'].concat(keepHb ? [] : ["红包助手"])))
                        return $done({});
                    const obj = JSON.parse(raw), d = obj && obj.data;
                    if (!d || typeof d !== "object")
                        return $done({});
                    let ch = del(d, ["marketBanner"]);
                    if (Array.isArray(d.exposureMsgAccountInfoList) && d.exposureMsgAccountInfoList.length) {
                        d.exposureMsgAccountInfoList = [];
                        ch = true;
                    }
                    if (filt(d, "notifyMsgs", (m) => m && m.accountName !== "热门活动" && String(m.accountId || "") !== "349" && String(m.subjectId || "") !== "130321"))
                        ch = true;
                    const isHb = (m) => !!m && typeof m === "object" && [m.accountName, m.name, m.nickName, m.title && m.accountId != null ? m.title : null].some((v) => v === "红包助手");
                    const dropHb = (o, depth) => {
                        if (!o || typeof o !== "object" || depth > 6)
                            return;
                        for (const k of Object.keys(o)) {
                            const v = o[k];
                            if (Array.isArray(v)) {
                                const kept = v.filter((m) => !isHb(m));
                                if (kept.length !== v.length) {
                                    o[k] = kept;
                                    ch = true;
                                }
                                for (const m of o[k])
                                    dropHb(m, depth + 1);
                            }
                            else if (v && typeof v === "object")
                                dropHb(v, depth + 1);
                        }
                    };
                    if (!keepHb && raw.includes("红包助手"))
                        dropHb(d, 0);
                    return ch ? send(obj) : $done({});
                }
                if (url.includes("pizzaservice.getresourcesdata")) {
                    if (!raw.includes("retail_bottom_tab"))
                        return $done({});
                    const obj = JSON.parse(raw), inner = obj && obj.data && obj.data.data;
                    return inner && filt(inner, "retail_bottom_tab", (t) => {
                        if (!t || typeof t !== "object")
                            return false;
                        const n = String(t.tabName || "").trim(), td = t.tabData || {}, pt = String(td.pageTitle || "").trim();
                        return !(n === "领福利" || pt === "领福利" || td.data === "retail_welfare" || n.includes("红包") || n.includes("福利"));
                    }) ? send(obj) : $done({});
                }
                if (url.includes("upp.tbet.send")) {
                    if (!(url.includes("_POP") || raw.includes("popupWindow") || raw.includes("ALSC_ELEPOPUP")))
                        return $done({});
                    const obj = JSON.parse(raw);
                    if (!(obj && obj.data && obj.data.resultObj && Object.keys(obj.data.resultObj).length))
                        return $done({});
                    obj.data.resultObj = {};
                    obj.data.canRetry = false;
                    return send(obj);
                }
                if (url.includes("rights.page.recall") || url.includes("rights.component.recall")) {
                    const obj = JSON.parse(raw), inner = obj && obj.data && obj.data.data;
                    if (!inner || typeof inner !== "object")
                        return $done({});
                    const KEEP = new Set(["emod-eat-coupon-center-get-coupon", "emod-coupon-center-coupon-list"]);
                    const isPage = url.includes("rights.page.recall");
                    const tgt = isPage ? inner.componentListRecallResult : inner;
                    if (!tgt || !Array.isArray(tgt.componentData))
                        return $done({});
                    const rh = ($request && $request.headers) || {};
                    let pageUrl = "";
                    for (const hk of Object.keys(rh))
                        if (/^(?:x-page-url|referer)$/i.test(hk))
                            pageUrl += " " + String(rh[hk] || "");
                    try {
                        pageUrl = decodeURIComponent(pageUrl);
                    }
                    catch (_) { }
                    const pageName = String((inner.pageConfig && inner.pageConfig.name) || "");
                    if (!(pageUrl.includes("eat-coupon-center") || pageName === "天天红包" || tgt.componentData.some((c) => c && KEEP.has(String(c.componentName || "")))))
                        return $done({});
                    let ch = false;
                    const kept = [], ids = [];
                    for (const c of tgt.componentData) {
                        if (!(c && KEEP.has(String(c.componentName || "")))) {
                            ch = true;
                            continue;
                        }
                        const arr = c.componentName === "emod-eat-coupon-center-get-coupon" && c.resourceRecallDataMap && c.resourceRecallDataMap.item && c.resourceRecallDataMap.item.data;
                        if (Array.isArray(arr))
                            for (const e of arr) {
                                const rc = e && e.ET_RIGHTS_CENTER_PAGE && e.ET_RIGHTS_CENTER_PAGE.RC_RED_PACKET_DAILY_RIGHTS_CENTER;
                                if (del(rc, ["skuSellResult"]))
                                    ch = true;
                            }
                        kept.push(c);
                        if (c.spComponentId)
                            ids.push(String(c.spComponentId));
                    }
                    if (kept.length !== tgt.componentData.length) {
                        tgt.componentData = kept;
                        if (isPage) {
                            if (Array.isArray(inner.recalledComponentIdList))
                                inner.recalledComponentIdList = ids;
                            inner.hasMoreComponents = false;
                        }
                    }
                    return ch ? send(obj) : $done({});
                }
                if (url.includes("elemetinyapprecommend.recommend")) {
                    if (getCfg().show_search || !hasAny(raw, ['"SEARCH_HOT_WORDS"', '"HOT_BOARDS"']))
                        return $done({});
                    const obj = JSON.parse(raw), res = obj && obj.data && obj.data.result;
                    if (!Array.isArray(res))
                        return $done({});
                    let ch = false;
                    for (const r of res)
                        if (r && filt(r, "blocks", (b) => !(b && (b.code === "SEARCH_HOT_WORDS" || b.code === "HOT_BOARDS"))))
                            ch = true;
                    return ch ? send(obj) : $done({});
                }
                if (url.includes("kingkong.querykingkongs")) {
                    const obj = JSON.parse(raw), inner = obj && obj.data && obj.data.data;
                    return inner && filt(inner, "kingkongs", (it) => !isDropKk(String((it && (it.name || it.title)) || "").trim(), String((it && it.bizCode) || ""))) ? send(obj) : $done({});
                }
                if (url.includes("abtest.app.query")) {
                    if (!hasAny(raw, ["GlobalCartsFeeds", "popShow", "ASTRA_POP_TIMES", "浮层", "isSecondFloor"]))
                        return $done({});
                    const obj = JSON.parse(raw), scenes = obj && obj.data && Array.isArray(obj.data.abScenes) ? obj.data.abScenes : null;
                    if (!scenes)
                        return $done({});
                    let ch = false;
                    for (const sc of scenes) {
                        if (!sc || !Array.isArray(sc.abExperiments))
                            continue;
                        if (sc.sceneCode === "ELEME_HOME_PAGE" && filt(sc, "abExperiments", (e) => {
                            const bv = String((e && e.bucketValue) || ""), bn = String((e && e.bucketName) || "");
                            return !(bv.includes("popShow") || bv.includes("ASTRA_POP_TIMES") || bn.includes("浮层"));
                        }))
                            ch = true;
                        if (filt(sc, "abExperiments", (e) => !String((e && e.bucketValue) || "").includes("isSecondFloor=true")))
                            ch = true;
                        for (const exp of sc.abExperiments) {
                            if (exp && exp.experimentCode === "GlobalCartsFeeds" && exp.bucketValue !== '{"enable":"0"}') {
                                exp.bucketValue = '{"enable":"0"}';
                                ch = true;
                            }
                        }
                    }
                    return ch ? send(obj) : $done({});
                }
                if (url.includes("waimai.channel.pagequery")) {
                    if (!hasAny(raw, ['"pintuan_et_head"', '"pintuan_float_template"']))
                        return $done({});
                    const obj = JSON.parse(raw), pd = obj && obj.data;
                    if (!pd || typeof pd !== "object")
                        return $done({});
                    const PT = ["pintuan_et_head", "pintuan_float_template"];
                    let ch = false;
                    if (pd.structure && filt(pd.structure, "root", (n) => !PT.includes(String((n && n.code) || n || ""))))
                        ch = true;
                    if (pd.data && del(pd.data, PT))
                        ch = true;
                    return ch ? send(obj) : $done({});
                }
                if (url.includes("homepagev")) {
                    const isFeed = url.includes("collection.homepagev") || url.includes("homepagev1.meishi");
                    if (isFeed && !hasAny(raw, ['"bizCode":"banner"', '"cardType":"banner"', "_ad_", '_ad"', "ad_carousel", "brand_1tN"]))
                        return $done({});
                    const cfg = getCfg(), isStatic = url.includes(".static");
                    const obj = JSON.parse(raw), pd = obj && obj.data;
                    if (!pd || typeof pd !== "object")
                        return $done({});
                    const dm = pd.data && typeof pd.data === "object" ? pd.data : null;
                    let ch = false;
                    const DROP = new Set([
                        "suspension_template", "homepage_floating_template", "anonymous_float_template", "flexible_jgs_float", "flexible_jgs_float_popup",
                        "home_float_redpacket_v1", "tab_guide_v1", "bottomTabGuideV2", "homepage_shake_action", "home_secondFloor_guide_template",
                        "top_magnetic_template", "frontend_magnetic_template", "magnetic_1t2_template_cdp", "sync_magnetic_template",
                        "miniapp_xsd_super_subsidy_new", "home_sceneCard_container_v3", "home_sceneCardV3_timelinerefresh", "homepage_redpackage_use_banner_v1",
                        "home_navigation_atmosphere"
                    ]);
                    if (IS_TB)
                        DROP.add("frontend_float_template");
                    if (pd.structure && filt(pd.structure, "root", (n) => !DROP.has(String((n && n.code) || ""))))
                        ch = true;
                    if (dm && del(dm, DROP))
                        ch = true;
                    if (dm && !isFeed) {
                        const ptr = pd.pageInfo && pd.pageInfo.pullToRefresh;
                        if (ptr && ptr.show !== true) {
                            ptr.show = true;
                            ch = true;
                        }
                        const FK = "frontend_page_filter_recommend";
                        if (!isStatic && cfg.kk_mode === "none" && dm[FK] && dm[FK].fields)
                            wStore(JSON.stringify(dm[FK]), FILT_KEY);
                        else if (isStatic && !(dm[FK] && dm[FK].fields)) {
                            try {
                                const fc = JSON.parse(rStore(FILT_KEY) || "null");
                                if (fc && fc.fields) {
                                    dm[FK] = fc;
                                    ch = true;
                                }
                            }
                            catch (_) { }
                        }
                        const hwComp = dm.frontend_top_search_bar || dm.home_hotplace_words;
                        const hw = hwComp && hwComp.fields;
                        if (hw) {
                            for (const k of ["homeBgTextList", "homeHotTextList", "bgWordsCands", "homeCornerHotTextList"])
                                if (Array.isArray(hw[k]) && hw[k].length) {
                                    hw[k] = [];
                                    ch = true;
                                }
                            if (hw.extras && hw.extras.abConfigs && hw.extras.abConfigs.refreshSwitchPageHome) {
                                hw.extras.abConfigs.refreshSwitchPageHome = false;
                                ch = true;
                            }
                        }
                        const KK = "miniapp_xsd_kingkong_new";
                        const mk = dm[KK] && dm[KK].fields;
                        if (mk) {
                            const stripB = (it) => {
                                let h = del(it, ["alsc_ad_infos", "cdpFeedBackCode", "cdpFeedBackId", "label", "labelObjectId", "labelImgUrl", "labelImgUrlV2", "labelStyleInfo", "iconTag", "bubble", "superscript", "cornerMark", "badge", "kingKongTag"]);
                                if (it.isNeedCDPFeedBack === true || it.isNeedCDPFeedBack === "true") {
                                    it.isNeedCDPFeedBack = false;
                                    h = true;
                                }
                                return h;
                            };
                            const fixLayout = () => {
                                const s = (mk.staticKingKong || []).length, d = (mk.dynamicKingKong || []).length;
                                const first = { countPerRow: 5.0, dynamicKingKongRange: [0, Math.min(d, 5)], staticKingKongRange: [0, Math.min(s, 5)] };
                                mk.splitScreenLayout = d > 5 ? [first, { countPerRow: 5.0, dynamicKingKongRange: [5, Math.min(d, 15)] }] : [first];
                            };
                            const rawS = Array.isArray(mk.staticKingKong) ? mk.staticKingKong : [];
                            const rawD = Array.isArray(mk.dynamicKingKong) ? mk.dynamicKingKong : [];
                            const titleOf = (it) => String(it.title || it.entryName || it.name || "").trim();
                            let pool = [];
                            try {
                                pool = JSON.parse(rStore(POOL_KEY) || "[]");
                            }
                            catch (_) {
                                pool = [];
                            }
                            const pMap = new Map();
                            for (const b of getBuiltinKk())
                                pMap.set(b.title, b);
                            if (Array.isArray(pool))
                                for (const p of pool)
                                    if (p && p.title)
                                        pMap.set(String(p.title).trim(), p);
                            let dirty = false;
                            for (const it of rawS.concat(rawD)) {
                                if (!it || typeof it !== "object")
                                    continue;
                                const t = titleOf(it);
                                if (!t || isDropKk(t, String(it.bizCode || "")) || !it.herfUrl || !it.actionUrl)
                                    continue;
                                const pv = pMap.get(t);
                                if (!pv || pv.actionUrl !== it.actionUrl || pv.herfUrl !== it.herfUrl) {
                                    pMap.set(t, { title: t, actionUrl: it.actionUrl, herfUrl: it.herfUrl, bizCode: it.bizCode, id: it.id });
                                    dirty = true;
                                }
                            }
                            if (dirty)
                                wStore(JSON.stringify(Array.from(pMap.values()).slice(0, 32)), POOL_KEY);
                            const hideKk = () => {
                                if (pd.structure)
                                    filt(pd.structure, "root", (n) => String((n && n.code) || "") !== KK);
                                delete dm[KK];
                                ch = true;
                            };
                            if (cfg.kk_mode === "none")
                                hideKk();
                            else if (cfg.kk_mode === "custom") {
                                const ALIAS = { "买药": "看病买药", "买菜": "水果买菜", "鲜花": "鲜花礼品", "水果鲜花": "鲜花礼品", "天天爆红包": "天天红包", "红包": "天天红包", "更多": "全部" };
                                const lMap = new Map();
                                for (const it of rawS.concat(rawD)) {
                                    if (!it || typeof it !== "object")
                                        continue;
                                    const t = titleOf(it);
                                    if (t && !lMap.has(t)) {
                                        const cp = Object.assign({}, it, { title: t });
                                        stripB(cp);
                                        lMap.set(t, cp);
                                    }
                                }
                                const picked = [], used = new Set();
                                for (const rn of cfg.kk_list) {
                                    const tgt = ALIAS[rn] || rn, cand = lMap.get(rn) || lMap.get(tgt) || pMap.get(rn) || pMap.get(tgt);
                                    if (cand && !used.has(cand.title)) {
                                        used.add(cand.title);
                                        picked.push(Object.assign({}, cand));
                                    }
                                }
                                if (!picked.length)
                                    hideKk();
                                else {
                                    mk.staticKingKong = picked.slice(0, 5).map((x) => Object.assign(x, { type: "statickingkong" }));
                                    mk.dynamicKingKong = picked.slice(5, 20).map((x) => Object.assign(x, { type: "dynamickingkong" }));
                                    mk.fallback = false;
                                    fixLayout();
                                    ch = true;
                                }
                            }
                            else {
                                for (const it of rawS)
                                    if (it && typeof it === "object" && stripB(it))
                                        ch = true;
                                const nd = rawD.filter((it) => it && typeof it === "object" && !isDropKk(titleOf(it), String(it.bizCode || "")));
                                for (const it of nd)
                                    if (stripB(it))
                                        ch = true;
                                if (nd.length !== rawD.length) {
                                    mk.dynamicKingKong = nd;
                                    fixLayout();
                                    ch = true;
                                }
                            }
                        }
                    }
                    const LK = IS_TB && dm && !isFeed && dm.miniapp_xsd_links && dm.miniapp_xsd_links.fields;
                    if (LK && Array.isArray(LK.landingPageList) && !LK.landingPageList.some((x) => x && (x.bizType === "hey_search" || x.pageText === "搜索"))) {
                        LK.landingPageList.unshift({
                            bizType: "hey_search", isNeedCDPFeedBack: false, pageText: "搜索",
                            pageIcon: "https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/TaobaoFlash/search.png",
                            pageUrl: "https://h5.ele.me/minisearch?uniapp_id=1100347&uniapp_page=eleme_tb_search&channel_code=20202&from=miniapp.taobao&channelInfo=%7B%22subSubChannel%22%3A%22miniapp.taobao.et%22%7D&disableNav=YES&forceThemis=true&alsc_exsrc=ES0006273380"
                        });
                        ch = true;
                    }
                    const TK = "miniapp_xsd_kingkong", tk = IS_TB && dm && !isFeed && dm[TK] && dm[TK].fields;
                    if (tk) {
                        const tS = Array.isArray(tk.staticKingKong) ? tk.staticKingKong : [], tD = Array.isArray(tk.dynamicKingKong) ? tk.dynamicKingKong : [];
                        const tOf = (it) => String(it.title || it.entryName || it.name || "").trim();
                        const stripT = (it) => {
                            let h = del(it, ["alsc_ad_infos", "cdpFeedBackCode", "cdpFeedBackId", "label", "labelColor", "labelObjectId", "labelImgUrl", "labelImgUrlV2", "labelStyleInfo", "iconTag", "bubble", "superscript", "cornerMark", "badge", "kingKongTag"]);
                            if (it.isNeedCDPFeedBack === true || it.isNeedCDPFeedBack === "true") {
                                it.isNeedCDPFeedBack = false;
                                h = true;
                            }
                            return h;
                        };
                        const items = tS.concat(tD).filter((it) => it && typeof it === "object");
                        let tp = [];
                        try {
                            tp = JSON.parse(rStore(TB_POOL_KEY) || "[]");
                        }
                        catch (_) {
                            tp = [];
                        }
                        const tMap = new Map();
                        if (Array.isArray(tp))
                            for (const x of tp)
                                if (x && x.title)
                                    tMap.set(String(x.title).trim(), x);
                        let tDirty = false;
                        for (const it of items) {
                            const t = tOf(it);
                            if (!t || isDropKk(t, String(it.bizCode || "")) || !it.herfUrl || !it.actionUrl)
                                continue;
                            const pv = tMap.get(t);
                            if (!pv || pv.actionUrl !== it.actionUrl || pv.herfUrl !== it.herfUrl) {
                                tMap.set(t, { title: t, actionUrl: it.actionUrl, herfUrl: it.herfUrl, bizCode: it.bizCode, id: it.id });
                                tDirty = true;
                            }
                        }
                        if (tDirty)
                            wStore(JSON.stringify(Array.from(tMap.values()).slice(0, 32)), TB_POOL_KEY);
                        const hideT = () => {
                            if (pd.structure)
                                filt(pd.structure, "root", (n) => String((n && n.code) || "") !== TK);
                            delete dm[TK];
                            ch = true;
                        };
                        if (cfg.kk_mode === "none")
                            hideT();
                        else if (cfg.kk_mode === "custom") {
                            const bMap = new Map();
                            for (const b of getBuiltinKk()) {
                                const m = /^eleme:\/\/web\?[^#]*?[?&]url=([^&]+)/.exec(b.actionUrl);
                                if (m) {
                                    try {
                                        bMap.set(b.title, { title: b.title, herfUrl: b.herfUrl, actionUrl: decodeURIComponent(m[1]), bizCode: b.bizCode });
                                    }
                                    catch (_) { }
                                }
                            }
                            const ALIAS = { "买药": "看病买药", "买菜": "水果买菜", "鲜花": "鲜花礼品", "水果鲜花": "鲜花礼品", "天天爆红包": "天天红包", "红包": "天天红包" };
                            const lMap = new Map();
                            for (const it of items) {
                                const t = tOf(it);
                                if (t && !lMap.has(t)) {
                                    const cp = Object.assign({}, it, { title: t });
                                    stripT(cp);
                                    lMap.set(t, cp);
                                }
                            }
                            const tpl = tS[0] && tS[0].type, picked = [], used = new Set();
                            for (const rn of cfg.kk_list) {
                                const tgt = ALIAS[rn] || rn, cand = lMap.get(rn) || lMap.get(tgt) || tMap.get(rn) || tMap.get(tgt) || bMap.get(rn) || bMap.get(tgt);
                                if (cand && !used.has(cand.title)) {
                                    used.add(cand.title);
                                    const o = Object.assign({}, cand);
                                    if (tpl !== undefined && o.type === undefined)
                                        o.type = tpl;
                                    picked.push(o);
                                }
                            }
                            if (!picked.length)
                                hideT();
                            else {
                                tk.staticKingKong = picked;
                                tk.dynamicKingKong = [];
                                ch = true;
                            }
                        }
                        else {
                            const keep = (it) => it && typeof it === "object" && !isDropKk(tOf(it), String(it.bizCode || ""));
                            if (filt(tk, "staticKingKong", keep))
                                ch = true;
                            if (filt(tk, "dynamicKingKong", keep))
                                ch = true;
                            for (const it of (tk.staticKingKong || []).concat(tk.dynamicKingKong || []))
                                if (it && typeof it === "object" && stripT(it))
                                    ch = true;
                        }
                    }
                    const AD_RE = /(?:^banner$|_ad_(?:1tn|cell|magex)|ad_carousel|puzzle_ad|brand_1tN|coupons_plus_ad|creative_erect_ad|creative_extra_ad|newretail_ad|hot_pot_lover_ad)/i;
                    const isAd = (it) => {
                        if (!it || typeof it !== "object")
                            return false;
                        const bc = String(it.bizCode || ""), f = it.fields, ct = String((f && f.cardType) || "");
                        return bc === "banner" || ct === "banner" || AD_RE.test(bc) || AD_RE.test(ct);
                    };
                    const FILL_KEY = "TaobaoFlashPure_feed_last";
                    if (dm)
                        for (const k of Object.keys(dm)) {
                            const f = dm[k] && dm[k].fields;
                            if (!f)
                                continue;
                            const n0 = Array.isArray(f.items) ? f.items.length : 0;
                            if (!filt(f, "items", (it) => !isAd(it)))
                                continue;
                            ch = true;
                            const rid = String((dm[k].customized && dm[k].customized.rankId) || (dm[k].extendBlock && dm[k].extendBlock.rankId) || "");
                            if (!rid || !/shop_list/.test(k))
                                continue;
                            if (f.items.length)
                                wStore(JSON.stringify({ rid, it: f.items[f.items.length - 1] }), FILL_KEY);
                            else if (n0) {
                                let last = null;
                                try {
                                    last = JSON.parse(rStore(FILL_KEY) || "null");
                                }
                                catch (_) {
                                    last = null;
                                }
                                if (last && last.rid === rid && last.it && typeof last.it === "object")
                                    f.items.push(last.it);
                            }
                        }
                    return ch ? send(obj) : $done({});
                }
                if (url.includes("personal.queryminecenter") || url.includes("personal.collectminecenterfeeds")) {
                    const obj = JSON.parse(raw), pd = obj && obj.data;
                    if (!pd || typeof pd !== "object")
                        return $done({});
                    const dm = pd.data && typeof pd.data === "object" ? pd.data : null;
                    const isFeedApi = url.includes("minecenterfeeds");
                    let ch = false;
                    const MINE_DROP = new Set(["personal_my_wallet", "eleme_personal_game_center", "eat_personal_feeds", "eat_personal_operation_strip", "eat_personal_promotiona_popup"]);
                    if (!getCfg().show_follow)
                        MINE_DROP.add("eat_personal_myfollow");
                    if (pd.structure && filt(pd.structure, "root", (n) => {
                        const c = String((n && n.code) || "");
                        return !MINE_DROP.has(c) || (isFeedApi && c === "eat_personal_feeds");
                    }))
                        ch = true;
                    if (!dm)
                        return ch ? send(obj) : $done({});
                    if (isFeedApi) {
                        const fd = dm.eat_personal_feeds;
                        if (fd && typeof fd === "object") {
                            if (fd.fields && Array.isArray(fd.fields.items) && fd.fields.items.length) {
                                fd.fields.items = [];
                                ch = true;
                            }
                            if (fd.extendBlock && typeof fd.extendBlock === "object") {
                                if (fd.extendBlock.hasMore !== false) {
                                    fd.extendBlock.hasMore = false;
                                    ch = true;
                                }
                                if (del(fd.extendBlock, ["tasteProfileCard"]))
                                    ch = true;
                            }
                            if (fd.customized && fd.customized.hasNext !== false) {
                                fd.customized.hasNext = false;
                                ch = true;
                            }
                        }
                        for (const k of Object.keys(dm))
                            if (k !== "eat_personal_feeds" && MINE_DROP.has(k)) {
                                delete dm[k];
                                ch = true;
                            }
                        return ch ? send(obj) : $done({});
                    }
                    if (del(dm, MINE_DROP))
                        ch = true;
                    const keepVip = getCfg().keep_vip, uc = dm.eat_personal_userinfo_multi;
                    if (uc && uc.fields && !keepVip) {
                        if (del(uc.fields, ["vipRankInfo", "bodyBgIcon", "floatBgIcon", "smallBodyBgIcon"]))
                            ch = true;
                        if (uc.props && uc.props.supportSkin === "true") {
                            uc.props.supportSkin = "false";
                            ch = true;
                        }
                    }
                    const rc = dm.eat_personal_cards_multi && dm.eat_personal_cards_multi.fields;
                    if (rc && Array.isArray(rc.items))
                        for (const it of rc.items) {
                            if (!it)
                                continue;
                            if (del(it, ["badge", "cdpLogExtInfo", "cdpLogExtInfos"]))
                                ch = true;
                            if (!keepVip && it.bizType === "vipCard" && Array.isArray(it.subTitles) && filt(it, "subTitles", (x) => !(x && String(x.title || "").includes("购卡"))))
                                ch = true;
                        }
                    const nf = dm.eat_personal_more_functions && dm.eat_personal_more_functions.fields;
                    if (nf && typeof nf === "object") {
                        if (Array.isArray(nf.items) && filt(nf, "items", (it) => it && (it.allFunctionsEntry || !DROP_FUNC.has(String(it.title || "").trim()))))
                            ch = true;
                        const setItem = {
                            bizId: "tbpure_settings", entry: false, needLogin: "0", position: 1, title: "去广告设置",
                            image: "https://nr-op.elemecdn.com/image/mussel-1776429866260677.png",
                            jumpUrl: IS_TB ? "https://shopping.ele.me/tbpure/settings" : "eleme://web?target_name=&navType=0&animation_type=1&title=%E5%8E%BB%E5%B9%BF%E5%91%8A%E8%AE%BE%E7%BD%AE&navColor=&url=https%3A%2F%2Fshopping.ele.me%2Ftbpure%2Fsettings",
                            userTrack: { bizParamMap: { groupName: "常用功能", realtitle: "去广告设置" } }
                        };
                        if (nf.moreFunctionsInlineMode !== true && Array.isArray(nf.items) && !nf.items.some((it) => it && it.allFunctionsEntry)) {
                            const rest = nf.items.filter((it) => it && it.title !== "去广告设置");
                            nf.items = [Object.assign({}, setItem)].concat(rest);
                            nf.items.forEach((it, idx) => { it.position = idx + 1; });
                            ch = true;
                        }
                        if (Array.isArray(nf.allFunctions)) {
                            const groups = [];
                            for (const g of nf.allFunctions) {
                                if (!g || typeof g !== "object")
                                    continue;
                                const gt = String(g.title || "").trim();
                                if (gt === "活动中心" || gt === "互动娱乐" || gt === "为你推荐" || !Array.isArray(g.items))
                                    continue;
                                const ci = g.items.filter((it) => {
                                    const t = String((it && it.title) || "").trim();
                                    if (!t || t === "去广告设置" || DROP_FUNC.has(t))
                                        return false;
                                    del(it, ["badge"]);
                                    return true;
                                });
                                if (!groups.length)
                                    ci.unshift(Object.assign({}, setItem));
                                if (ci.length) {
                                    g.items = ci;
                                    groups.push(g);
                                }
                            }
                            let pos = 1;
                            for (const g of groups)
                                for (const it of g.items)
                                    it.position = pos++;
                            nf.allFunctions = groups;
                            ch = true;
                        }
                    }
                    return ch ? send(obj) : $done({});
                }
                return $done({});
                function getBuiltinKk() {
                    const WX = "wh_weex=true&weex_mode=dom", IMM = "&tms_force=true&_wx_statusbar_hidden=true&wx_navbar_hidden=true&disableNav=YES&status_bar_transparent=true";
                    const img = (id) => "https://nr-op.elemecdn.com/image/mussel-" + id + ".png";
                    const web = (u, ex) => "eleme://web?target_name=&navType=0&animation_type=1&title=&navColor=&url=" + encodeURIComponent(u) + (ex || "");
                    const ch = (col, spm, t, aid, cid, bc) => "eleme://wm_channel?globe_theme_color=" + col + "&theme_color=" + col + "&structure_type=1&title_bar_image_width=87&target_name=&spmB=" + spm +
                        "&navType=0&animation_type=1&title=" + encodeURIComponent(t) + "&theme_type=1&activityId=" + aid + "&category_id=" + cid +
                        "&entryName=" + encodeURIComponent(t) + "&navColor=&bizCode=" + encodeURIComponent(bc);
                    const nr = (tp) => "https://tb.ele.me/app/elenr/et-channel/home-eleme?" + WX + "&isIndependent=true" + IMM + "&iconBizType=" + tp;
                    return [
                        { title: "美食外卖", herfUrl: img("1764730675612514"), actionUrl: web("https://tb.ele.me/app/TBTakeout/et-scene-site/home?" + WX + IMM + "&isTab=false&iconBizType=meishi_channel&isIndependent=true&skiplocation=true") },
                        { title: "超市便利", herfUrl: img("176472973261268"), actionUrl: web("https://tb.ele.me/app/elenr/channel/uchannel?" + WX + "&_awlays_show_loading=false&_ms_immersive_container=true&wx_use_layoutng=true&page_name=supermarket&lifecycle=retail&componentCode=retail_supermarket_first_async&sceneCode=ELEME_RETAIL_SUPERMARKET_H5&_use_data_prefetch_=true&isInnerPage=false&from=kingkong") },
                        { title: "看病买药", herfUrl: img("1770277608881304"), actionUrl: "eleme://weex_page?weex_tpl=" + encodeURIComponent("https://tb.ele.me/app/elenr/health/health-channel?" + WX + "&show_bottom_tab=1") + "&lifecycle=retail&wx_use_layoutng=true&target_name=&page_name=ehealth-channel&navType=0&animation_type=1&title=&navColor=" },
                        { title: "水果买菜", herfUrl: img("1795070522285280"), actionUrl: web(nr("nt_vb")) },
                        { title: "鲜花礼品", herfUrl: img("1777540001309721"), actionUrl: web(nr("nt_fw")) },
                        { title: "甜品饮品", bizCode: "DJCY#2", herfUrl: img("1721634164543223"), actionUrl: ch("ff5773", "DessertDrinks", "甜品饮品", 2110048, 3110247, "DJCY#2") },
                        { title: "奶茶果汁", bizCode: "DJCY#27", herfUrl: img("1692777453010751"), actionUrl: ch("009efe", "MilkTeaJuice", "奶茶果汁", 2110049, 3110255, "DJCY#27") },
                        { title: "汉堡西餐", bizCode: "DJCY#4", herfUrl: img("170062206923147"), actionUrl: ch("009efe", "HamburgerWestFood", "汉堡西餐", 2110050, 3110256, "DJCY#4") },
                        { title: "炸卤小吃", bizCode: "DJCY#10", herfUrl: img("1700621140035491"), actionUrl: ch("009efe", "LittleEat", "炸卤小吃", 2110051, 3110262, "DJCY#10") },
                        { title: "咖啡馆", bizCode: "DJCY#21", herfUrl: img("170062381737457"), actionUrl: ch("009efe", "Coffee", "咖啡馆", 2110055, 3110287, "DJCY#21") },
                        { title: "跑腿", bizCode: "WL#1", herfUrl: img("1764902657139683"), actionUrl: "eleme://miniapp?url=" + encodeURIComponent("https://m.duanqu.com?_ariver_appid=2021001139691483&query=entrance%3Dnewguide") + "&bizCode=WL%231" },
                        { title: "校园食堂", bizCode: "XYST#1", herfUrl: img("1792064219399946"), actionUrl: web("https://tb.ele.me/wow/alsc/mod/7f3b7a9e3297365cd33aa5b2", "&bizCode=XYST%231") },
                        { title: "学生福利", bizCode: "XSFL#99", herfUrl: img("1770197642409705"), actionUrl: web("https://tb.ele.me/app/alsc-user-growth/alsc-student-discount/?pha=true", "&bizCode=XSFL%2399") },
                        { title: "天天红包", bizCode: "GN#1", herfUrl: img("1765299656442511"), actionUrl: web("https://tb.ele.me/app/conch-page/eat-coupon-center/home?" + WX + "&wx_use_layoutng=true&_wx_statusbar_hidden=true&wx_navbar_hidden=true&disableNav=YES&status_bar_transparent=true&sceneCode=ET_RIGHTS_CENTER&from=jgw&page_name=eat-coupon-center", "&bizCode=GN%231") },
                        { title: "爆品团", bizCode: "YH#2", herfUrl: img("1785834908467833"), actionUrl: web("https://tb.ele.me/app/TBTakeout/et-pintuan/groupBuy?" + WX + IMM + "&forceThemis=true&weex_force_tms=true&hideNavbar=1&wx_navbar_transparent=true&ptScene=taobao_et_venue&ptChannel=kingkong", "&bizCode=YH%232") },
                        { title: "全部", bizCode: "quanbu", herfUrl: "https://cube.elemecdn.com/9/3a/c397c2c1967a3dc702e091686c2aepng.png", actionUrl: "eleme://weex_page?weex_tpl=" + encodeURIComponent("https://tb.ele.me/app/mini-foundation/kingkongeditpage/kingkongeditpage?" + WX) + "&page_name=kingkongeditpage&sourceFrom=homepage&revisionAbCode=true" }
                    ];
                }
                function getCfg() {
                    if (getCfg.c)
                        return getCfg.c;
                    const c = { kk_mode: "default", kk_list: [], keep_hb: true, keep_vip: false, show_search: true, show_follow: false };
                    try {
                        const sv = JSON.parse(rStore(SET_KEY) || "null");
                        if (sv && sv.keep_hb === false)
                            c.keep_hb = false;
                        if (sv && sv.keep_vip === true)
                            c.keep_vip = true;
                        if (sv && sv.show_search === false)
                            c.show_search = false;
                        if (sv && sv.show_follow === true)
                            c.show_follow = true;
                        if (sv && (sv.kk_mode === "none" || sv.kk_mode === "custom")) {
                            c.kk_mode = sv.kk_mode;
                            c.kk_list = Array.isArray(sv.kk_list) ? sv.kk_list.map((x) => String(x || "").trim()).filter(Boolean) : [];
                            if (c.kk_mode === "custom" && !c.kk_list.length)
                                c.kk_mode = "none";
                        }
                    }
                    catch (_) { }
                    return (getCfg.c = c);
                }
                function settingsPage() {
                    const reply = echo;
                    if (/\/tbpure\/reset/.test(url)) {
                        wStore("", SET_KEY);
                        return reply(200, "application/json; charset=utf-8", '{"ok":true}');
                    }
                    if (/\/tbpure\/save/.test(url)) {
                        let rawP = "";
                        const qm = url.match(/[?&]d=([^&#]+)/);
                        if (qm && qm[1]) {
                            try {
                                rawP = decodeURIComponent(qm[1]);
                            }
                            catch (_) { }
                        }
                        if (!rawP && $request && typeof $request.body === "string")
                            rawP = $request.body;
                        let inc;
                        try {
                            inc = JSON.parse(rawP || "{}");
                        }
                        catch (_) {
                            return reply(400, "application/json; charset=utf-8", '{"ok":false}');
                        }
                        const mode = inc.kk_mode === "none" || inc.kk_mode === "custom" ? inc.kk_mode : "default";
                        const list = Array.isArray(inc.kk_list) ? Array.from(new Set(inc.kk_list.map((x) => String(x || "").trim()).filter(Boolean))) : [];
                        wStore(JSON.stringify({
                            kk_mode: mode === "custom" && !list.length ? "none" : mode,
                            kk_list: mode === "custom" ? list.slice(0, 20) : [],
                            keep_hb: inc.keep_hb !== false,
                            keep_vip: inc.keep_vip === true,
                            show_search: inc.show_search !== false,
                            show_follow: inc.show_follow === true
                        }), SET_KEY);
                        return reply(200, "application/json; charset=utf-8", '{"ok":true}');
                    }
                    const cfg = getCfg();
                    let pool = [];
                    try {
                        const pr = rStore(POOL_KEY);
                        if (pr)
                            pool = JSON.parse(pr);
                    }
                    catch (_) {
                        pool = [];
                    }
                    const names = [], seen = new Set();
                    const addN = (t) => { t = String(t || "").trim(); if (t && !seen.has(t)) {
                        seen.add(t);
                        names.push(t);
                    } };
                    for (const b of getBuiltinKk())
                        addN(b.title);
                    if (Array.isArray(pool))
                        for (const p of pool)
                            addN(p && p.title);
                    try {
                        const tp = JSON.parse(rStore(TB_POOL_KEY) || "[]");
                        if (Array.isArray(tp))
                            for (const p of tp)
                                addN(p && p.title);
                    }
                    catch (_) { }
                    for (const t of cfg.kk_list)
                        addN(t);
                    const D = JSON.stringify({ cur: cfg, options: names }).replace(/</g, "\\u003c");
                    const ua = (() => { const h = ($request && $request.headers) || {}; for (const k of Object.keys(h))
                        if (k.toLowerCase() === "user-agent")
                            return String(h[k]); return ""; })();
                    const tbLink = /AliApp\(TB\//.test(ua) ? '<a class="card link" href="https://guide-acs.m.taobao.com/heyglobal/settings"><span>淘宝首页的去广告设置</span><small>顶栏频道、活动横幅、图标栏（需要装 Hey淘宝Global！）</small><i>›</i></a>' : "";
                    const html = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>去广告设置</title><style>' +
                        ':root{--bg:#f2f2f7;--card:#fff;--fg:#1c1c1e;--sub:#8e8e93;--line:#e5e5ea;--acc:#ff3b30;--pill:#f2f2f7;--sel:#ff6200}' +
                        '@media(prefers-color-scheme:dark){:root{--bg:#000;--card:#1c1c1e;--fg:#f2f2f7;--sub:#98989f;--line:#38383a;--pill:#2c2c2e}}' +
                        '*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}body{margin:0;background:var(--bg);color:var(--fg);font:16px -apple-system,"PingFang SC",sans-serif;padding:12px 16px calc(96px + env(safe-area-inset-bottom))}' +
                        '.sec{font-size:13px;color:var(--sub);margin:6px 4px 8px}.card{background:var(--card);border-radius:12px;overflow:hidden}' +
                        '.seg{display:flex;gap:6px;padding:12px 16px}.seg button{flex:1;height:38px;border:1px solid var(--line);border-radius:9px;background:var(--pill);color:var(--fg);font-size:14px;font-weight:500}' +
                        '.seg button.on{background:var(--sel);border-color:var(--sel);color:#fff;font-weight:600}#kkBox{padding:0 16px 14px;border-top:1px solid var(--line)}' +
                        '#modeDesc{font-size:13px;color:var(--sub);padding:0 16px 13px;line-height:1.45}#orderTip{font-size:12px;color:var(--sub);padding:10px 0 8px;line-height:1.45}.chips{display:flex;flex-wrap:wrap;gap:8px}' +
                        '.chip{padding:7px 11px;border-radius:8px;background:var(--pill);color:var(--fg);font-size:13px;border:1px solid transparent;display:inline-flex;align-items:center;gap:5px;user-select:none}' +
                        '.chip.on{background:rgba(255,98,0,.13);border-color:var(--sel);color:var(--sel);font-weight:600}.chip b{display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:var(--sel);color:#fff;font-size:11px}' +
                        '.tools{display:flex;gap:8px;margin-top:12px}.tools button{height:30px;padding:0 10px;border-radius:7px;border:1px solid var(--line);background:transparent;color:var(--sub);font-size:12px}' +
                        '.extra{width:100%;margin-top:10px;height:36px;padding:0 10px;border-radius:8px;border:1px solid var(--line);background:var(--pill);color:var(--fg);font-size:13px;outline:none}' +
                        '.bar{position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:var(--bg);border-top:.5px solid var(--line)}' +
                        '.bar button{flex:1;height:46px;border:0;border-radius:12px;font-size:16px;font-weight:600}.save{background:var(--acc);color:#fff}.reset{background:var(--card);color:var(--fg)}' +
                        '.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 16px}.row span{font-size:15px}.row small{display:block;font-size:12px;color:var(--sub);margin-top:3px;line-height:1.4}' +
                        '.sw{position:relative;flex:none;width:51px;height:31px;border-radius:16px;background:var(--line);transition:background .2s}.sw:after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.2);transition:transform .2s}.sw.on{background:#34c759}.sw.on:after{transform:translateX(20px)}' +
                        '.link{display:flex;flex-wrap:wrap;align-items:center;padding:13px 16px;margin-bottom:14px;color:var(--fg);text-decoration:none}.link span{flex:1;font-size:15px}.link i{font-style:normal;color:var(--sub);font-size:20px}.link small{order:3;width:100%;font-size:12px;color:var(--sub);margin-top:3px}' +
                        '.note{font-size:12px;color:var(--sub);margin:10px 4px;line-height:1.5}#toast{position:fixed;left:50%;top:42%;transform:translateX(-50%);background:rgba(0,0,0,.82);color:#fff;padding:10px 18px;border-radius:10px;font-size:14px;display:none;z-index:99;white-space:nowrap}' +
                        '</style></head><body>' + tbLink + '<div class="sec">首页顶部按钮</div>' +
                        '<div class="card"><div class="seg" id="seg">' +
                        '<button type="button" data-m="default">默认精简</button><button type="button" data-m="custom">自选显示</button><button type="button" data-m="none">全部去除</button>' +
                        '</div><div id="modeDesc"></div><div id="kkBox" style="display:none"><div id="orderTip"></div><div class="chips" id="chips"></div>' +
                        '<div class="tools"><button type="button" id="preset5">只留首排常用 5 项</button><button type="button" id="clearAll">清空重选</button></div>' +
                        '<input class="extra" id="extraIn" placeholder="补充其他按钮名（可选，逗号分隔）"></div></div>' +
                        '<div class="sec" style="margin-top:18px">消息页</div><div class="card"><div class="row" id="hbRow"><div><span>平台消息保留「红包助手」</span><small>关掉会去掉红包到账提醒，但 App 会在那里留一块「暂无消息」空白</small></div><div class="sw" id="hbSw"></div></div></div>' +
                        '<div class="sec" style="margin-top:18px">「我的」页</div><div class="card"><div class="row" id="vipRow"><div><span>悦享会员</span><small>打开：显示顶部悦享会员卡和超级吃货卡「购卡即享优惠」；关闭：不显示。会员页（悦享频道、领红包）开关都能点进去</small></div><div class="sw" id="vipSw"></div></div>' +
                        '<div class="row" id="followRow" style="border-top:1px solid var(--line)"><div><span>我的关注 · 常点的店</span><small>AI 点外卖版排在更多功能上面的那块卡片，普通版本来就不显示</small></div><div class="sw" id="followSw"></div></div></div>' +
                        '<div class="sec" style="margin-top:18px">底栏</div><div class="card"><div class="row"><div><span>底栏中间是「AI 点外卖」？</span><small>这是服务器早先下发、App 存在手机里的。开着本模块把淘宝闪购卸载重装一次，打开后中间就变回自带的「爆红包」，之后不会再变回来</small></div></div></div>' +
                        '<div class="sec" style="margin-top:18px">搜索页</div><div class="card"><div class="row" id="searchRow"><div><span>搜索发现和推荐榜单</span><small>点搜索框后下面的热词和「专属好店 / 为你精选」榜单；历史搜索一直保留</small></div><div class="sw" id="searchSw"></div></div></div>' +
                        '<div class="note">其余去广告与底栏精简一直开着。「首页顶部按钮」同时管淘宝里「闪购」频道顶部那一排。保存后把淘宝闪购（或淘宝）从后台划掉重新打开生效；点「恢复默认」切回默认精简。</div>' +
                        '<div class="bar"><button type="button" class="reset" id="reset">恢复默认</button><button type="button" class="save" id="save">保存</button></div><div id="toast"></div>' +
                        '<script>var D=' + D + ',S={kk_mode:D.cur.kk_mode||"default",kk_list:(D.cur.kk_list||[]).slice(),keep_hb:D.cur.keep_hb!==false,keep_vip:D.cur.keep_vip===true,show_search:D.cur.show_search!==false,show_follow:D.cur.show_follow===true};' +
                        'var segs=document.querySelectorAll("#seg button"),descEl=document.getElementById("modeDesc"),kkBox=document.getElementById("kkBox"),chipsEl=document.getElementById("chips"),tipEl=document.getElementById("orderTip"),extraEl=document.getElementById("extraIn");' +
                        'function rSeg(){for(var i=0;i<segs.length;i++)segs[i].className=segs[i].getAttribute("data-m")===S.kk_mode?"on":"";' +
                        'if(S.kk_mode==="custom"){descEl.style.display="none";kkBox.style.display="block";rChips()}else{kkBox.style.display="none";descEl.style.display="block";descEl.textContent=S.kk_mode==="none"?"整块隐藏首页顶部按钮区，搜索框下方直接显示筛选栏与店铺列表。":"保留常用频道入口，自动剔除赚吃货豆、0元领水果、抽奖、借钱等推广杂项与角标。"}}' +
                        'function rChips(){chipsEl.innerHTML="";var n=S.kk_list.length;' +
                        'tipEl.textContent=n?("已按顺序选 "+n+" 项（"+(n<=5?"单排大图标":"前 5 个排首排大图标，其余排第二排")+"）："+S.kk_list.join(" → ")):"请按顺序点选要显示的按钮（不选直接保存将全部去除）";' +
                        'D.options.forEach(function(nm){var idx=S.kk_list.indexOf(nm),c=document.createElement("div");c.className=idx>=0?"chip on":"chip";' +
                        'if(idx>=0){var b=document.createElement("b");b.textContent=String(idx+1);c.appendChild(b)}var sp=document.createElement("span");sp.textContent=nm;c.appendChild(sp);' +
                        'c.onclick=function(){var p=S.kk_list.indexOf(nm);if(p>=0)S.kk_list.splice(p,1);else S.kk_list.push(nm);rChips()};chipsEl.appendChild(c)})}' +
                        'for(var i=0;i<segs.length;i++)segs[i].onclick=function(){S.kk_mode=this.getAttribute("data-m");if(S.kk_mode==="custom"&&!S.kk_list.length)S.kk_list=["美食外卖","超市便利","看病买药","水果买菜","甜品饮品"];rSeg()};' +
                        'document.getElementById("preset5").onclick=function(){S.kk_list=["美食外卖","超市便利","看病买药","水果买菜","甜品饮品"];rChips()};' +
                        'document.getElementById("clearAll").onclick=function(){S.kk_list=[];rChips()};' +
                        'function tg(row,sw,k){var e=document.getElementById(sw);function r(){e.className=S[k]?"sw on":"sw"}document.getElementById(row).onclick=function(){S[k]=!S[k];r()};r()}' +
                        'tg("hbRow","hbSw","keep_hb");tg("vipRow","vipSw","keep_vip");tg("followRow","followSw","show_follow");tg("searchRow","searchSw","show_search");' +
                        'function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none"},1700)}' +
                        'document.getElementById("save").onclick=function(){var list=S.kk_list.slice();if(S.kk_mode==="custom"&&extraEl.value.trim()){extraEl.value.split(/[,，、;\\s]+/).forEach(function(x){x=x.trim();if(x&&list.indexOf(x)<0){list.push(x);if(D.options.indexOf(x)<0)D.options.push(x)}});extraEl.value="";S.kk_list=list;rChips()}' +
                        'var p={kk_mode:S.kk_mode==="custom"&&!list.length?"none":S.kk_mode,kk_list:S.kk_mode==="custom"?list:[],keep_hb:S.keep_hb,keep_vip:S.keep_vip,show_search:S.show_search,show_follow:S.show_follow};' +
                        'req("/tbpure/save?d="+encodeURIComponent(JSON.stringify(p))+"&t="+Date.now(),function(j){toast(j&&j.ok?"已保存，划掉 App 重开生效":"保存失败：代理软件没接管这个页面");if(j&&j.ok){S.kk_mode=p.kk_mode;rSeg()}})};' +
                        'function req(u,cb){try{var x=new XMLHttpRequest();x.open("GET",u,true);x.timeout=8000;x.onload=function(){var j=null;try{j=JSON.parse(x.responseText)}catch(e){}cb(j)};x.onerror=x.ontimeout=function(){cb(null)};x.send()}catch(e){cb(null)}}' +
                        'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}' +
                        'req("/tbpure/reset?t="+Date.now(),function(j){toast(j&&j.ok?"已恢复默认":"恢复失败：代理软件没接管这个页面");if(j&&j.ok)setTimeout(function(){location.reload()},800)})};' +
                        'rSeg();</script></body></html>';
                    return reply(200, "text/html; charset=utf-8", html);
                }
            }
            try {
                tbpure();
            }
            catch (_) {
                $done({});
            }
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$loon") ? __rtScope["$loon"] : (typeof $loon === 'undefined' ? undefined : $loon), Object.prototype.hasOwnProperty.call(__rtScope, "$task") ? __rtScope["$task"] : (typeof $task === 'undefined' ? undefined : $task), Object.prototype.hasOwnProperty.call(__rtScope, "$prefs") ? __rtScope["$prefs"] : (typeof $prefs === 'undefined' ? undefined : $prefs), Object.prototype.hasOwnProperty.call(__rtScope, "$persistentStore") ? __rtScope["$persistentStore"] : (typeof $persistentStore === 'undefined' ? undefined : $persistentStore), Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done), Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response), Object.prototype.hasOwnProperty.call(__rtScope, "TextDecoder") ? __rtScope["TextDecoder"] : (typeof TextDecoder === 'undefined' ? undefined : TextDecoder));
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
            $prefs: prefs, $persistentStore: store,
            $loon: undefined
        };
        overlay.TextDecoder = host.codecs.TextDecoder;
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
