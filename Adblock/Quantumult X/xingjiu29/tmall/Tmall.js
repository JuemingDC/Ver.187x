/* SPDX-License-Identifier: GPL-3.0-only; ScriptHub derivative. */
(function () {
    const __rtTarget = typeof $loon === 'string' ? 'loon' : typeof $task !== 'undefined' && typeof $task.fetch === 'function' ? 'qx' : typeof $environment !== 'undefined' && $environment['surge-version'] ? 'surge' : null;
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
        })((undefined), { TextDecoder: typeof TextDecoder === 'undefined' ? undefined : TextDecoder }), response: typeof $response === 'undefined' ? undefined : $response, done: $done, argument: typeof $argument === 'undefined' ? undefined : $argument, environment: typeof $environment === 'undefined' ? undefined : $environment, prefs: typeof $prefs === 'undefined' ? undefined : $prefs, global: globalThis };
    const __rtContexts = { "request": { "qx": { "apiPlan": { "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" } }, "to": "qx", "phase": "request", "argumentSchema": { "kind": "object", "enumValues": {}, "fields": { "home_hide_cash_icon": "boolean", "home_hide_hot_words": "boolean", "home_hide_icon_bar": "boolean", "home_hide_promo_cards": "boolean", "tab_hide_alihealth": "boolean", "tab_hide_guobu": "boolean", "tab_hide_baibu": "boolean", "mine_hide_coupon_card": "boolean", "mine_hide_icon_bar": "boolean" } } }, "surge": { "apiPlan": { "target": { "responseStatus": "status", "responseTrailers": "trailers", "scriptStartTime": "epoch-seconds", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": false }, "http": { "responseTrailers": "trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "policy", "timeoutMs": 1000, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": false } }, "notification": { "root": "$notification.post", "open": "url", "media": "media-url", "action": "action", "openAction": "open-url", "stringLink": false, "delay": false }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "string" } }, "to": "surge", "phase": "request", "argumentSchema": { "kind": "object", "enumValues": {}, "fields": { "home_hide_cash_icon": "boolean", "home_hide_hot_words": "boolean", "home_hide_icon_bar": "boolean", "home_hide_promo_cards": "boolean", "tab_hide_alihealth": "boolean", "tab_hide_guobu": "boolean", "tab_hide_baibu": "boolean", "mine_hide_coupon_card": "boolean", "mine_hide_icon_bar": "boolean" } } } }, "response": { "qx": { "apiPlan": { "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" } }, "to": "qx", "phase": "response" }, "surge": { "apiPlan": { "target": { "responseStatus": "status", "responseTrailers": "trailers", "scriptStartTime": "epoch-seconds", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": false }, "http": { "responseTrailers": "trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "policy", "timeoutMs": 1000, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": false } }, "notification": { "root": "$notification.post", "open": "url", "media": "media-url", "action": "action", "openAction": "open-url", "stringLink": false, "delay": false }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "string" } }, "to": "surge", "phase": "response" } } }, __rtConfig = __rtContexts[__rtHost.response === undefined ? 'request' : 'response']?.[__rtTarget];
    if (!__rtConfig)
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($response, $request, $done, $argument) {
            (function () {
                const isRequestPhase = typeof $response === "undefined" || !$response;
                const url = ($request && $request.url) ? $request.url : "";
                const lowerUrl = url.toLowerCase();
                function getReqHeader(name) {
                    const hdrs = $request && $request.headers;
                    if (!hdrs || typeof hdrs !== "object")
                        return "";
                    const ln = name.toLowerCase();
                    for (const k in hdrs) {
                        if (String(k).toLowerCase() === ln)
                            return String(hdrs[k] || "");
                    }
                    return "";
                }
                const appKey = getReqHeader("x-appkey").trim();
                if (appKey && appKey !== "12615387") {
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
                    "home_hide_cash_icon",
                    "home_hide_hot_words",
                    "home_hide_icon_bar",
                    "home_hide_promo_cards",
                    "tab_hide_alihealth",
                    "tab_hide_guobu",
                    "tab_hide_baibu",
                    "mine_hide_coupon_card",
                    "mine_hide_icon_bar",
                ];
                const DEFAULT_CFG = {
                    home_hide_cash_icon: true,
                    home_hide_hot_words: true,
                    home_hide_icon_bar: true,
                    home_hide_promo_cards: true,
                    tab_hide_alihealth: true,
                    tab_hide_guobu: true,
                    tab_hide_baibu: true,
                    mine_hide_coupon_card: true,
                    mine_hide_icon_bar: true,
                };
                function parseArgs() {
                    const cfg = Object.assign({}, DEFAULT_CFG);
                    if (typeof $argument === "undefined" || $argument === null)
                        return cfg;
                    if (Array.isArray($argument)) {
                        for (let i = 0; i < ARG_KEYS.length && i < $argument.length; i++) {
                            const k = ARG_KEYS[i];
                            cfg[k] = toBool($argument[i], DEFAULT_CFG[k]);
                        }
                        return cfg;
                    }
                    if (typeof $argument === "object") {
                        for (const k of ARG_KEYS) {
                            if (k in $argument)
                                cfg[k] = toBool($argument[k], DEFAULT_CFG[k]);
                        }
                        return cfg;
                    }
                    if (typeof $argument === "string") {
                        const trimmed = $argument.trim();
                        if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
                            const parts = trimmed.slice(1, -1).split(",");
                            for (let i = 0; i < ARG_KEYS.length && i < parts.length; i++) {
                                const k = ARG_KEYS[i];
                                cfg[k] = toBool(parts[i].trim().replace(/^["']|["']$/g, ""), DEFAULT_CFG[k]);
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
                                        cfg[k] = toBool(v, DEFAULT_CFG[k]);
                                }
                            }
                            return cfg;
                        }
                    }
                    return cfg;
                }
                const CFG = parseArgs();
                function mockMtopJson(api, dataObj) {
                    $done({
                        response: {
                            status: 200,
                            headers: { "Content-Type": "application/json;charset=UTF-8" },
                            body: JSON.stringify({
                                api,
                                data: dataObj,
                                ret: ["SUCCESS::调用成功"],
                                v: "1.0",
                            }),
                        },
                    });
                }
                function decodeCombinedReq() {
                    const reqBody = ($request && typeof $request.body === "string") ? $request.body : "";
                    let combined = url + "\n" + reqBody;
                    for (let i = 0; i < 2; i++) {
                        try {
                            if (combined.includes("%"))
                                combined = decodeURIComponent(combined);
                        }
                        catch (_) {
                            break;
                        }
                    }
                    return combined;
                }
                if (isRequestPhase) {
                    if (lowerUrl.includes("mtop.tmall.fc.resource.popplayer.precheck")) {
                        mockMtopJson("mtop.tmall.fc.resource.popplayer.precheck", {
                            code: "200",
                            data: { moduleNotMatch: "1", poplayerShouldPop: "false" },
                            desc: "操作成功",
                            retCode: "0",
                        });
                        return;
                    }
                    if (lowerUrl.includes("mtop.fc.resource.float.protocol.get")) {
                        mockMtopJson("mtop.fc.resource.float.protocol.get", {
                            code: "200",
                            data: { protocol_pop: [], message_style_pop: [], float_point: [] },
                            desc: "操作成功",
                            retCode: "0",
                        });
                        return;
                    }
                    if (lowerUrl.includes("mtop.fc.touch.msgbox.topcard.get")) {
                        mockMtopJson("mtop.fc.touch.msgbox.topcard.get", {
                            code: 0,
                            data: [],
                            desc: "成功",
                        });
                        return;
                    }
                    if (lowerUrl.includes("mtop.tmallx.search.searchsign")) {
                        mockMtopJson("mtop.tmallx.search.searchsign", {});
                        return;
                    }
                    if (lowerUrl.includes("mtop.tmallx.search.hq")) {
                        mockMtopJson("mtop.tmallx.search.hq", {
                            hqStyleRowNum: "0",
                            model: { list: [] },
                        });
                        return;
                    }
                    if (lowerUrl.includes("mtop.tmallx.search.hotsalelist4xservice")) {
                        mockMtopJson("mtop.tmallx.search.hotsalelist4xservice", {});
                        return;
                    }
                    if (lowerUrl.includes("mtop.tmall.recommend.trade.rec.feeds")) {
                        mockMtopJson("mtop.tmall.recommend.trade.rec.feeds", {
                            data: [],
                            hasMore: "false",
                            success: "true",
                        });
                        return;
                    }
                    if (lowerUrl.includes("mtop.tmall.infinity.gateway.execute")) {
                        const combined = decodeCombinedReq();
                        if (combined.includes("GUSESS_WHAT_YOU_LIKE_PAGE_ULTRON") || combined.includes("TM_MESSAGE_RECMD")) {
                            mockMtopJson("mtop.tmall.infinity.gateway.execute", {
                                data: {},
                                global: { hasMore: "false" },
                                hierarchy: { root: "infinity_root_node", structure: { infinity_root_node: [] } },
                            });
                            return;
                        }
                    }
                    if (lowerUrl.includes("mtop.fc.resource.data.get")) {
                        const combined = decodeCombinedReq();
                        const matches = [];
                        const re = /\\?"regionMark\\?"\s*:\s*\\?"([^"\\]+)\\?"/g;
                        let m;
                        while ((m = re.exec(combined)) !== null) {
                            matches.push(m[1]);
                        }
                        if (matches.length > 0) {
                            const dataMap = {};
                            for (const r of matches) {
                                dataMap[r] = { frameList: [] };
                            }
                            mockMtopJson("mtop.fc.resource.data.get", {
                                code: "200",
                                data: dataMap,
                                retCode: "0",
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
                if (lowerUrl.includes("/amdc/mobiledispatch")) {
                    const B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
                    function b64DecodeUtf8(b64) {
                        const clean = b64.replace(/[^A-Za-z0-9+/=]/g, "");
                        const bytes = [];
                        for (let i = 0; i < clean.length; i += 4) {
                            const c1 = B64_CHARS.indexOf(clean[i]);
                            const c2 = B64_CHARS.indexOf(clean[i + 1]);
                            const c3 = clean[i + 2] === "=" ? -1 : B64_CHARS.indexOf(clean[i + 2]);
                            const c4 = clean[i + 3] === "=" ? -1 : B64_CHARS.indexOf(clean[i + 3]);
                            if (c1 < 0 || c2 < 0)
                                break;
                            bytes.push((c1 << 2) | (c2 >> 4));
                            if (c3 >= 0)
                                bytes.push(((c2 & 15) << 4) | (c3 >> 2));
                            if (c4 >= 0)
                                bytes.push(((c3 & 3) << 6) | c4);
                        }
                        let out = "";
                        for (let i = 0; i < bytes.length; i++) {
                            out += "%" + ("00" + bytes[i].toString(16)).slice(-2);
                        }
                        return decodeURIComponent(out);
                    }
                    function b64EncodeUtf8(str) {
                        const utf8 = unescape(encodeURIComponent(str));
                        let out = "";
                        for (let i = 0; i < utf8.length; i += 3) {
                            const b1 = utf8.charCodeAt(i);
                            const has2 = i + 1 < utf8.length;
                            const has3 = i + 2 < utf8.length;
                            const b2 = has2 ? utf8.charCodeAt(i + 1) : 0;
                            const b3 = has3 ? utf8.charCodeAt(i + 2) : 0;
                            out += B64_CHARS[b1 >> 2];
                            out += B64_CHARS[((b1 & 3) << 4) | (b2 >> 4)];
                            out += has2 ? B64_CHARS[((b2 & 15) << 2) | (b3 >> 6)] : "=";
                            out += has3 ? B64_CHARS[b3 & 63] : "=";
                        }
                        return out;
                    }
                    const MITM_HOSTS = new Set([
                        "acs.m.taobao.com",
                        "guide-acs.m.taobao.com",
                        "trade-acs.m.taobao.com",
                        "waimai-guide.ele.me",
                        "poplayer.template.alibaba.com",
                    ]);
                    try {
                        const raw = String($response.body).trim();
                        let isBase64 = false;
                        let jsonStr = raw;
                        if (!raw.startsWith("{")) {
                            jsonStr = b64DecodeUtf8(raw);
                            isBase64 = true;
                        }
                        const root = JSON.parse(jsonStr);
                        if (root && Array.isArray(root.dns)) {
                            let changed = false;
                            for (let i = 0; i < root.dns.length; i++) {
                                const item = root.dns[i];
                                if (!item || typeof item !== "object")
                                    continue;
                                const host = String(item.host || "").toLowerCase();
                                if (MITM_HOSTS.has(host)) {
                                    item.servers = [];
                                    item.aisles = [];
                                    item.ips = [];
                                    item.clear = true;
                                    item.safeAisles = "https";
                                    if (Array.isArray(item.strategies))
                                        item.strategies = [];
                                    item.ttl = Math.max(Number(item.ttl) || 0, 3600);
                                    changed = true;
                                }
                            }
                            if (changed) {
                                const nextJson = JSON.stringify(root);
                                $done({ body: isBase64 ? b64EncodeUtf8(nextJson) : nextJson });
                                return;
                            }
                            $done({});
                            return;
                        }
                    }
                    catch (_) { }
                    $done({ body: "" });
                    return;
                }
                const rawBody = $response.body;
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
                function isAdItem(obj) {
                    if (!obj || typeof obj !== "object")
                        return false;
                    if (String(obj.isAd || "").toLowerCase() === "true")
                        return true;
                    const cl = String(obj.clickUrl || obj.action || "").toLowerCase();
                    if (cl.includes("a.alimama.cn") || cl.includes("click.mz.simba.taobao.com"))
                        return true;
                    return false;
                }
                function isTmallHomeJunkCard(key, comp) {
                    const lk = String(key || "").toLowerCase();
                    const tp = String((comp && comp.type) || "").toLowerCase();
                    const f = comp && comp.fields;
                    if (CFG.home_hide_hot_words && (lk === "tmall_home_search_hot_word" || tp.includes("search_hot_word"))) {
                        return true;
                    }
                    if (CFG.home_hide_icon_bar &&
                        (lk === "tmall_home_mx_icon_v2_container" ||
                            lk === "tmall_home_mx_slider_icon_v1_designtoken" ||
                            tp.includes("mx_slider_icon") ||
                            lk.includes("mx_icon_v2"))) {
                        return true;
                    }
                    if (!CFG.home_hide_promo_cards)
                        return false;
                    if (tp.includes("tmall_home_mix_promotion_grid4") ||
                        tp.includes("tmall_home_mix_promotion") ||
                        tp.includes("tmall_home_mix_coupon") ||
                        tp.includes("tmall_home_mix_marketing") ||
                        tp.includes("tmall_home_mix_live_flash_sale") ||
                        tp.includes("tmall_home_mix_banner") ||
                        tp.includes("tmall_home_mix_rec_coupon") ||
                        tp.includes("tmall_home_grids_must_buy_list") ||
                        tp.includes("tmall_home_ai_recommend") ||
                        tp.includes("float_tips")) {
                        return true;
                    }
                    if (lk.includes("promotion_grid4") ||
                        lk.includes("live_flash_sale") ||
                        lk.includes("banner_fc_resource") ||
                        lk.includes("float_tips")) {
                        return true;
                    }
                    if (f && typeof f === "object") {
                        if (isAdItem(f) || isAdItem(f.item) || isAdItem(f.leftItem) || isAdItem(f.rightItem))
                            return true;
                    }
                    return false;
                }
                function purifyInfinityGateway(root) {
                    if (!root || !root.data || typeof root.data !== "object")
                        return false;
                    let changed = false;
                    const d = root.data;
                    const compMap = (d.data && typeof d.data === "object") ? d.data : null;
                    const isMyTmall = (d.global && (d.global.bizId === "tm_my_property" || d.global.scrollViewID === "mytmall")) ||
                        (compMap && ("tm_my_orderinfo_new" in compMap || "mytmall_select_waterfall" in compMap || "tm_my_benefit_tip" in compMap)) ||
                        (d.hierarchy && d.hierarchy.structure && "mytmall_select_waterfall" in d.hierarchy.structure);
                    const isMsgRec = d.pageCode === "GUSESS_WHAT_YOU_LIKE_PAGE_ULTRON" ||
                        rawBody.includes("GUSESS_WHAT_YOU_LIKE_PAGE_ULTRON") ||
                        (compMap && Object.keys(compMap).some((k) => {
                            const c = compMap[k];
                            return c && c.type === "tmall_common_recommend_template_ultron";
                        }));
                    if (isMsgRec) {
                        d.data = {};
                        d.hierarchy = { root: "infinity_root_node", structure: { infinity_root_node: [] } };
                        if (!d.global || typeof d.global !== "object")
                            d.global = {};
                        d.global.hasMore = "false";
                        return true;
                    }
                    if (isMyTmall) {
                        const removed = new Set();
                        if (compMap) {
                            for (const k of Object.keys(compMap)) {
                                const comp = compMap[k];
                                const tp = String((comp && comp.type) || "").toLowerCase();
                                const lk = k.toLowerCase();
                                if (CFG.mine_hide_coupon_card &&
                                    (tp.includes("tm_my_promotion") || tp.includes("tm_my_assets") || tp === "tm_my_benefit_tip" || lk === "tm_my_benefit_tip")) {
                                    delete compMap[k];
                                    removed.add(k);
                                    changed = true;
                                    continue;
                                }
                                if (CFG.mine_hide_icon_bar && tp.includes("tm_my_innovation")) {
                                    delete compMap[k];
                                    removed.add(k);
                                    changed = true;
                                    continue;
                                }
                                if (lk === "mytmall_select_waterfall" ||
                                    lk.includes("my_tmall_water_fall") ||
                                    tp.includes("tm_my_recommend_item") ||
                                    tp.includes("tm_my_fixed_recommend_item")) {
                                    delete compMap[k];
                                    removed.add(k);
                                    changed = true;
                                }
                            }
                        }
                        if (removed.size > 0 && d.hierarchy && d.hierarchy.structure) {
                            d.hierarchy.structure = stripStructureKeys(d.hierarchy.structure, removed);
                        }
                        if (d.global && typeof d.global === "object") {
                            if (d.global.hasMore !== "false") {
                                d.global.hasMore = "false";
                                changed = true;
                            }
                            if (d.global.inspireInsertConfig) {
                                delete d.global.inspireInsertConfig;
                                changed = true;
                            }
                            if (d.global.actionBar && d.global.actionBar.searchBox && typeof d.global.actionBar.searchBox === "object") {
                                const sb = d.global.actionBar.searchBox;
                                for (const sk of ["placeHolder", "defaultQuery", "query", "showQuery", "text"]) {
                                    if (typeof sb[sk] === "string" && sb[sk].length > 0) {
                                        sb[sk] = "";
                                        changed = true;
                                    }
                                }
                                if (typeof sb.action === "string" && (sb.action.includes("placeHolder=") || sb.action.includes("defaultQuery="))) {
                                    sb.action = "tmall://page.tm/searchinput?fromPage=mytmall&searchType=default";
                                    changed = true;
                                }
                                if (typeof sb.searchResultAction === "string" && sb.searchResultAction.includes("q=")) {
                                    sb.searchResultAction = "tmall://page.tm/searchinput?fromPage=mytmall&searchType=default";
                                    changed = true;
                                }
                            }
                            if (d.global.refreshCardV2 && typeof d.global.refreshCardV2 === "object") {
                                const rc = d.global.refreshCardV2;
                                if (rc.paramsWithWaterfall) {
                                    delete rc.paramsWithWaterfall;
                                    changed = true;
                                }
                                if (CFG.mine_hide_coupon_card && Array.isArray(rc.bizIds)) {
                                    const drop = new Set(["tm_my_fund", "tm_my_promotion", "tm_my_benefit_card"]);
                                    const nextIds = rc.bizIds.filter((id) => !drop.has(id));
                                    if (nextIds.length !== rc.bizIds.length) {
                                        rc.bizIds = nextIds;
                                        changed = true;
                                    }
                                }
                            }
                        }
                        return changed;
                    }
                    const shouldHideTopTab = (t) => {
                        if (!t || typeof t !== "object")
                            return false;
                        const tid = String(t.tabId || "").toLowerCase();
                        const title = String(t.title || "").trim();
                        if (tid === "subscribe" || tid === "recommend")
                            return false;
                        if (CFG.tab_hide_alihealth && (tid === "promotion_9nchannel" || title.includes("阿里健康")))
                            return true;
                        if (CFG.tab_hide_guobu && (tid === "promotion_fanhongbao" || title === "国补"))
                            return true;
                        if (CFG.tab_hide_baibu && (tid === "promotion_baibu" || title === "百补"))
                            return true;
                        return false;
                    };
                    const hiddenTabIds = new Set();
                    if (d.attachment && typeof d.attachment === "object") {
                        if ("floatTips" in d.attachment) {
                            delete d.attachment.floatTips;
                            changed = true;
                        }
                        if (d.attachment.tabHeader && d.attachment.tabHeader.fields) {
                            const thf = d.attachment.tabHeader.fields;
                            if (thf.enableAIMainTab && thf.enableAIMainTab !== "false") {
                                thf.enableAIMainTab = "false";
                                changed = true;
                            }
                            if (thf.search && typeof thf.search === "object") {
                                const sr = thf.search;
                                for (const sk of ["query", "showQuery", "text", "defaultQuery", "placeHolder", "queryBenefitText", "queryBenefitBackgroundColor", "queryBenefitTextColor", "icon", "queryIcon", "accessibilityText", "firstHotQueryColor"]) {
                                    if (typeof sr[sk] === "string" && sr[sk].length > 0) {
                                        sr[sk] = "";
                                        changed = true;
                                    }
                                }
                                if (sr.isBold && sr.isBold !== "false") {
                                    sr.isBold = "false";
                                    changed = true;
                                }
                                if (sr.animationData) {
                                    delete sr.animationData;
                                    changed = true;
                                }
                                if (typeof sr.action === "string" && (sr.action.includes("defaultQuery=") || sr.action.includes("placeHolder=") || sr.action.includes("showQuery=") || sr.action.includes("queryBenefitText="))) {
                                    sr.action = "tmall://page.tm/searchinput?fromPage=homepage&noRegulation=true&searchType=default";
                                    changed = true;
                                }
                                if (typeof sr.resultAction === "string" && (sr.resultAction.includes("q=") || sr.resultAction.includes("showQuery="))) {
                                    sr.resultAction = "tmall://page.tm/searchinput?fromPage=homepage&noRegulation=true&searchType=default";
                                    changed = true;
                                }
                            }
                            if (thf.tabHeader) {
                                const th = thf.tabHeader;
                                if (CFG.home_hide_cash_icon && "ext2" in th) {
                                    delete th.ext2;
                                    changed = true;
                                }
                                if (Array.isArray(th.tabs)) {
                                    const kept = [];
                                    for (let i = 0; i < th.tabs.length; i++) {
                                        const t = th.tabs[i];
                                        if (shouldHideTopTab(t)) {
                                            if (t && t.tabId)
                                                hiddenTabIds.add(t.tabId);
                                        }
                                        else {
                                            kept.push(t);
                                        }
                                    }
                                    if (kept.length > 0 && kept.length !== th.tabs.length) {
                                        let recIdx = 0;
                                        for (let i = 0; i < kept.length; i++) {
                                            kept[i].index = String(i);
                                            if (kept[i].tabId === "recommend")
                                                recIdx = i;
                                        }
                                        th.tabs = kept;
                                        th.selectedIndex = String(recIdx);
                                        changed = true;
                                    }
                                }
                            }
                        }
                    }
                    if (d.global && d.global.extraParams && typeof d.global.extraParams === "object") {
                        const ep = d.global.extraParams;
                        if (ep.showAITabbar && ep.showAITabbar !== "false") {
                            ep.showAITabbar = "false";
                            changed = true;
                        }
                        if (ep.enableInputDynamicHint && ep.enableInputDynamicHint !== "false") {
                            ep.enableInputDynamicHint = "false";
                            changed = true;
                        }
                        if (ep.aiTab2Config && typeof ep.aiTab2Config === "object" && ep.aiTab2Config.showAITab2 !== "false") {
                            ep.aiTab2Config.showAITab2 = "false";
                            changed = true;
                        }
                        if (hiddenTabIds.size > 0 && ep.homeImageChangeConfig && Array.isArray(ep.homeImageChangeConfig.subTabList)) {
                            const nextSub = ep.homeImageChangeConfig.subTabList.filter((s) => s && !hiddenTabIds.has(s.tabId));
                            if (nextSub.length !== ep.homeImageChangeConfig.subTabList.length) {
                                ep.homeImageChangeConfig.subTabList = nextSub;
                                changed = true;
                            }
                        }
                    }
                    if (hiddenTabIds.size > 0 && Array.isArray(d.pages)) {
                        const keptPages = d.pages.filter((p) => p && !hiddenTabIds.has(p.pageId));
                        if (keptPages.length > 0 && keptPages.length !== d.pages.length) {
                            d.pages = keptPages;
                            changed = true;
                        }
                    }
                    if (compMap) {
                        const removed = new Set(hiddenTabIds);
                        for (const k of Object.keys(compMap)) {
                            if (removed.has(k)) {
                                delete compMap[k];
                                changed = true;
                                continue;
                            }
                            const comp = compMap[k];
                            if (isTmallHomeJunkCard(k, comp)) {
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
                function purifyPlaceholder(root) {
                    if (!root || !root.data || !Array.isArray(root.data.result))
                        return false;
                    let changed = false;
                    for (let i = 0; i < root.data.result.length; i++) {
                        const item = root.data.result[i];
                        if (!item || typeof item !== "object")
                            continue;
                        for (const fk of ["text", "showQuery", "query", "defaultQuery", "placeHolder", "queryBenefitText", "queryBenefitBackgroundColor", "queryBenefitTextColor", "queryIcon", "mmbCount", "extendparam", "firstHotQueryColor"]) {
                            if (typeof item[fk] === "string" && item[fk].length > 0) {
                                item[fk] = "";
                                changed = true;
                            }
                        }
                        if (item.mmb && item.mmb !== "false") {
                            item.mmb = "false";
                            changed = true;
                        }
                        if (item.isBold && item.isBold !== "false") {
                            item.isBold = "false";
                            changed = true;
                        }
                    }
                    return changed;
                }
                function purifyTacData(root) {
                    if (!root || !root.data || typeof root.data !== "object")
                        return false;
                    let changed = false;
                    const fudian = root.data["2019121901"];
                    if (fudian && typeof fudian === "object" && fudian.data && Object.keys(fudian.data).length > 0) {
                        fudian.data = {};
                        changed = true;
                    }
                    const cfgBlock = root.data["2020041300"];
                    if (cfgBlock && Array.isArray(cfgBlock.data)) {
                        const DROP_CONTACTORS = new Set(["myTmallPullRefresh", "homePullRefresh", "tmall-tabbar-ai"]);
                        for (let i = 0; i < cfgBlock.data.length; i++) {
                            const entry = cfgBlock.data[i];
                            if (!entry || typeof entry !== "object")
                                continue;
                            const inner = entry.data;
                            if (inner && inner.contactors && typeof inner.contactors === "object") {
                                for (const ck of DROP_CONTACTORS) {
                                    if (ck in inner.contactors) {
                                        delete inner.contactors[ck];
                                        changed = true;
                                    }
                                }
                            }
                            if (Array.isArray(entry.activities)) {
                                const before = entry.activities.length;
                                entry.activities = entry.activities.filter((act) => {
                                    if (!act || !Array.isArray(act.executeRule))
                                        return true;
                                    return !act.executeRule.some((r) => r && DROP_CONTACTORS.has(r.contactorId));
                                });
                                if (entry.activities.length !== before)
                                    changed = true;
                            }
                        }
                    }
                    return changed;
                }
                function purifyResourceData(root) {
                    if (!root || !root.data || !root.data.data || typeof root.data.data !== "object")
                        return false;
                    const map = root.data.data;
                    let changed = false;
                    for (const k of Object.keys(map)) {
                        const entry = map[k];
                        if (entry && Array.isArray(entry.frameList) && entry.frameList.length > 0) {
                            entry.frameList = [];
                            changed = true;
                        }
                    }
                    return changed;
                }
                function purifyMsgModulesConfig(root) {
                    if (!root || !root.data || !Array.isArray(root.data.data))
                        return false;
                    let changed = false;
                    for (const item of root.data.data) {
                        if (!item || typeof item !== "object")
                            continue;
                        if ("TopCard" in item && item.TopCard !== false) {
                            item.TopCard = false;
                            changed = true;
                        }
                        if ("Feeds" in item && item.Feeds !== false) {
                            item.Feeds = false;
                            changed = true;
                        }
                    }
                    return changed;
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
                if (lowerUrl.includes("mtop.tmall.infinity.gateway.execute")) {
                    if (processSingleJson(purifyInfinityGateway))
                        return;
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.tmallx.search.placeholder")) {
                    if (processSingleJson(purifyPlaceholder))
                        return;
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.fc.resource.tacdata.get")) {
                    if (processSingleJson(purifyTacData))
                        return;
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.fc.resource.data.get")) {
                    if (processSingleJson(purifyResourceData))
                        return;
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.fc.resource.float.protocol.get")) {
                    if (processSingleJson((root) => {
                        if (!root || !root.data || !root.data.data)
                            return false;
                        root.data.data.protocol_pop = [];
                        root.data.data.message_style_pop = [];
                        root.data.data.float_point = [];
                        return true;
                    }))
                        return;
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.fc.touch.msgboxfrontfacade.querymodulesconfig")) {
                    if (processSingleJson(purifyMsgModulesConfig))
                        return;
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.fc.touch.msgbox.topcard.get")) {
                    if (processSingleJson((root) => {
                        if (!root || !root.data || !Array.isArray(root.data.data) || root.data.data.length === 0)
                            return false;
                        root.data.data = [];
                        return true;
                    }))
                        return;
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.tmall.recommend.trade.rec.feeds")) {
                    if (processSingleJson((root) => {
                        if (!root || !root.data || !Array.isArray(root.data.data) || root.data.data.length === 0)
                            return false;
                        root.data.data = [];
                        root.data.hasMore = "false";
                        return true;
                    }))
                        return;
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.tmallx.search.searchsign")) {
                    if (processSingleJson((root) => {
                        if (!root || !root.data || Object.keys(root.data).length === 0)
                            return false;
                        root.data = {};
                        return true;
                    }))
                        return;
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.tmallx.search.hq")) {
                    if (processSingleJson((root) => {
                        if (!root || !root.data || !root.data.model)
                            return false;
                        root.data.model.list = [];
                        return true;
                    }))
                        return;
                    $done({});
                    return;
                }
                if (lowerUrl.includes("mtop.tmallx.search.hotsalelist4xservice")) {
                    if (processSingleJson((root) => {
                        if (!root || !root.data || Object.keys(root.data).length === 0)
                            return false;
                        root.data = {};
                        return true;
                    }))
                        return;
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
        const binaryBody = value => { const field = target.binaryField, alternate = field === 'body' ? 'bodyBytes' : 'body'; return binary(value[field]) ? value[field] : binary(value[alternate]) ? value[alternate] : undefined; };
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
            ;
            if (requestRole && false && config.to === 'qx' && !own(result, 'id') && host.request && typeof host.request.sessionIndex === 'string') {
                result.id = host.request.sessionIndex;
            }
            const nativeHeaders = value.headers;
            if (nativeHeaders !== undefined)
                result.headers = headerView(nativeHeaders);
            if (!requestRole)
                trailerView(result, "h2_trailers", target.responseTrailers, config.phase === 'response' && true);
            if (own(value, target.responseStatus)) {
                result["status"] = status(value[target.responseStatus]);
                if ("status" !== target.responseStatus)
                    delete result[target.responseStatus];
            }
            const data = binaryBody(value);
            {
                if (data !== undefined && (typeof result.body !== 'string')) {
                    const body = bytes(data);
                    result.body = config.to === 'qx' && true && true && (config.phase === (requestRole ? 'request' : 'response') || requestRole && config.phase === 'echo')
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
                if (config.phase === 'response' && false && !synthetic)
                    delete out.body;
                if (own(out, 'h2_trailers') && true && config.phase === 'response' && true && !synthetic)
                    out.trailers = out.h2_trailers;
                for (const key of ['h2_trailers', 'node', 'policy'])
                    delete out[key];
                if (own(out, 'trailers')) {
                    if (config.phase === 'response' && true && !synthetic && out.trailers !== undefined)
                        out.trailers = trailers(out.trailers);
                    else
                        delete out.trailers;
                }
            }
            for (const key of Object.keys(out))
                if (!['url', 'headers', 'body', 'bodyBytes', 'status', 'abort', ...(config.to === 'qx' && config.phase === 'request' && !synthetic ? ['path'] : []), ...(config.to === 'loon' ? ['h2_trailers'] : []), ...(config.to === 'surge' ? ['trailers'] : [])].includes(key)) {
                    if (config.to === 'qx')
                        delete out[key];
                    else
                        fail('unmapped completion field: ' + key);
                }
            if (target.completion.synthetic === 'flat')
                delete out.abort;
            if (target.completion.synthetic === 'flat' && !synthetic && config.phase === 'response' && own(out, 'headers') && !own(out, 'body') && !own(out, 'bodyBytes') && true) {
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
                if (target.completion.synthetic === 'flat') {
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
        let argument = target.argument === 'absent' ? undefined : host.argument;
        if (config.to === 'qx') {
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
        }
        if (config.argumentSchema && config.argumentSchema.kind === 'object' && typeof argument === 'string')
            argument = JSON.parse(argument);
        const overlay = {
            $request: request, $response: response, $done: done,
            $argument: argument
        };
        return run.call(host.global, overlay);
    });
    const __rtExecute = () => __rtApplyApis(__rtConfig, __rtHost, __rtRunSource);
    if (({ "request": ["qx", "surge"], "response": ["qx", "surge"] }[__rtHost.response === undefined ? 'request' : 'response'] || []).includes(__rtTarget)) {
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
            return __rtExecute();
        });
    }
    return __rtExecute();
})();
