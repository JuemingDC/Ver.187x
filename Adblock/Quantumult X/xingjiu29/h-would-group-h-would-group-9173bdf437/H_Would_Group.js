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
    const __rtContexts = { "request": { "qx": { "apiPlan": { "source": { "responseStatus": "status", "responseTrailers": "h2_trailers", "scriptStartTime": "date", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": true }, "http": { "responseTrailers": "h2_trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "node", "timeoutMs": 1, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": true } }, "notification": { "root": "$notification.post", "open": "openUrl", "media": "mediaUrl", "action": null, "openAction": null, "stringLink": true, "delay": true }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "typed" }, "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" }, "qxHttp": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "methods": ["get", "post", "put", "delete", "head", "options", "patch"] }, "phase": "request", "responseBody": false } }, "response": { "qx": { "apiPlan": { "source": { "responseStatus": "status", "responseTrailers": "h2_trailers", "scriptStartTime": "date", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": true }, "http": { "responseTrailers": "h2_trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "node", "timeoutMs": 1, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": true } }, "notification": { "root": "$notification.post", "open": "openUrl", "media": "mediaUrl", "action": null, "openAction": null, "stringLink": true, "delay": true }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "typed" }, "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" }, "qxHttp": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "methods": ["get", "post", "put", "delete", "head", "options", "patch"] }, "phase": "response", "responseBody": true } } }, __rtConfig = __rtContexts[__rtHost.response === undefined ? 'request' : 'response']?.[__rtTarget];
    if (!__rtConfig)
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($argument, $persistentStore, $done, $httpClient, $request, $response) {
            (function () {
                "use strict";
                const DEFAULT_OPTS = {
                    removeTabMall: true,
                    removeTabService: true,
                    removeTabMember: true,
                    removeSearchWord: true,
                    removeHomeNewGuest: true,
                    removeHomeQuickEntry: true,
                    removeHomeMember: true,
                    removeHomeActivity: true,
                    removeHomeBrand: true,
                    removeHomeAbout: true,
                    removeMeTools: true,
                    removeDetailRecommend: true,
                };
                const FORCE_REFRESH_CFGS = {
                    tabbarConfig_45: true,
                    HomeConfig_45: true,
                    PersonalConfig: true,
                    memberCenterMarketingConfig: true,
                };
                const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
                const CFG_STORE_PREFIX = "hz_clean_cfg_v4_";
                const BODY_STORE_PREFIX = "hz_clean_body_v4_";
                const RAW_STORE_PREFIX = "hz_clean_raw_v4_";
                function toBool(val, fallback) {
                    if (typeof val === "boolean")
                        return val;
                    if (typeof val === "number")
                        return val !== 0;
                    if (typeof val === "string") {
                        const s = val.replace(/^['"]|['"]$/g, "").trim().toLowerCase();
                        if (s === "false" || s === "0" || s === "no" || s === "off")
                            return false;
                        if (s === "true" || s === "1" || s === "yes" || s === "on")
                            return true;
                    }
                    return fallback;
                }
                function parseOptions() {
                    const opts = Object.assign({}, DEFAULT_OPTS);
                    if (typeof $argument === "undefined" || $argument === null)
                        return opts;
                    if (typeof $argument === "object") {
                        for (const k in DEFAULT_OPTS) {
                            if (Object.prototype.hasOwnProperty.call($argument, k)) {
                                opts[k] = toBool($argument[k], DEFAULT_OPTS[k]);
                            }
                        }
                        return opts;
                    }
                    if (typeof $argument === "string") {
                        let trimmed = $argument.trim();
                        if ((trimmed.length >= 2 && trimmed[0] === '"' && trimmed[trimmed.length - 1] === '"') ||
                            (trimmed.length >= 2 && trimmed[0] === "'" && trimmed[trimmed.length - 1] === "'")) {
                            trimmed = trimmed.slice(1, -1).trim();
                        }
                        if (!trimmed)
                            return opts;
                        if (trimmed[0] === "{") {
                            try {
                                const parsed = JSON.parse(trimmed);
                                for (const k in DEFAULT_OPTS) {
                                    if (Object.prototype.hasOwnProperty.call(parsed, k)) {
                                        opts[k] = toBool(parsed[k], DEFAULT_OPTS[k]);
                                    }
                                }
                                return opts;
                            }
                            catch (e) { }
                        }
                        const pairs = trimmed.split("&");
                        for (let i = 0; i < pairs.length; i++) {
                            const idx = pairs[i].indexOf("=");
                            if (idx <= 0)
                                continue;
                            const k = pairs[i].slice(0, idx).replace(/^['"]|['"]$/g, "").trim();
                            const v = pairs[i].slice(idx + 1).replace(/^['"]|['"]$/g, "").trim();
                            if (Object.prototype.hasOwnProperty.call(DEFAULT_OPTS, k)) {
                                opts[k] = toBool(v, DEFAULT_OPTS[k]);
                            }
                        }
                    }
                    return opts;
                }
                function utf8Bytes(str) {
                    const out = [];
                    for (let i = 0; i < str.length; i++) {
                        let c = str.charCodeAt(i);
                        if (c < 0x80) {
                            out.push(c);
                        }
                        else if (c < 0x800) {
                            out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
                        }
                        else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
                            const next = str.charCodeAt(i + 1);
                            if (next >= 0xdc00 && next <= 0xdfff) {
                                c = 0x10000 + ((c - 0xd800) << 10) + (next - 0xdc00);
                                i++;
                                out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 0x3f), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
                            }
                            else {
                                out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
                            }
                        }
                        else {
                            out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
                        }
                    }
                    return out;
                }
                const MD5_S = [
                    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
                    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
                    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
                    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
                ];
                const MD5_K = [
                    0xd76aa478, 0xe8c7b756, 0x242070db, 0xc1bdceee, 0xf57c0faf, 0x4787c62a, 0xa8304613, 0xfd469501,
                    0x698098d8, 0x8b44f7af, 0xffff5bb1, 0x895cd7be, 0x6b901122, 0xfd987193, 0xa679438e, 0x49b40821,
                    0xf61e2562, 0xc040b340, 0x265e5a51, 0xe9b6c7aa, 0xd62f105d, 0x02441453, 0xd8a1e681, 0xe7d3fbc8,
                    0x21e1cde6, 0xc33707d6, 0xf4d50d87, 0x455a14ed, 0xa9e3e905, 0xfcefa3f8, 0x676f02d9, 0x8d2a4c8a,
                    0xfffa3942, 0x8771f681, 0x6d9d6122, 0xfde5380c, 0xa4beea44, 0x4bdecfa9, 0xf6bb4b60, 0xbebfbc70,
                    0x289b7ec6, 0xeaa127fa, 0xd4ef3085, 0x04881d05, 0xd9d4d039, 0xe6db99e5, 0x1fa27cf8, 0xc4ac5665,
                    0xf4292244, 0x432aff97, 0xab9423a7, 0xfc93a039, 0x655b59c3, 0x8f0ccc92, 0xffeff47d, 0x85845dd1,
                    0x6fa87e4f, 0xfe2ce6e0, 0xa3014314, 0x4e0811a1, 0xf7537e82, 0xbd3af235, 0x2ad7d2bb, 0xeb86d391,
                ];
                function md5Utf8(str) {
                    const bytes = utf8Bytes(str);
                    const origBitLen = bytes.length * 8;
                    bytes.push(0x80);
                    while (bytes.length % 64 !== 56)
                        bytes.push(0);
                    const lo = origBitLen >>> 0;
                    const hi = Math.floor(origBitLen / 4294967296) >>> 0;
                    bytes.push(lo & 0xff, (lo >>> 8) & 0xff, (lo >>> 16) & 0xff, (lo >>> 24) & 0xff, hi & 0xff, (hi >>> 8) & 0xff, (hi >>> 16) & 0xff, (hi >>> 24) & 0xff);
                    let a0 = 0x67452301;
                    let b0 = 0xefcdab89;
                    let c0 = 0x98badcfe;
                    let d0 = 0x10325476;
                    const m = new Array(16);
                    for (let offset = 0; offset < bytes.length; offset += 64) {
                        for (let j = 0; j < 16; j++) {
                            const idx = offset + j * 4;
                            m[j] =
                                bytes[idx] |
                                    (bytes[idx + 1] << 8) |
                                    (bytes[idx + 2] << 16) |
                                    (bytes[idx + 3] << 24);
                        }
                        let a = a0;
                        let b = b0;
                        let c = c0;
                        let d = d0;
                        for (let i = 0; i < 64; i++) {
                            let f, g;
                            if (i < 16) {
                                f = (b & c) | (~b & d);
                                g = i;
                            }
                            else if (i < 32) {
                                f = (d & b) | (~d & c);
                                g = (5 * i + 1) % 16;
                            }
                            else if (i < 48) {
                                f = b ^ c ^ d;
                                g = (3 * i + 5) % 16;
                            }
                            else {
                                f = c ^ (b | ~d);
                                g = (7 * i) % 16;
                            }
                            const sum = (a + f + MD5_K[i] + m[g]) | 0;
                            const rot = (sum << MD5_S[i]) | (sum >>> (32 - MD5_S[i]));
                            a = d;
                            d = c;
                            c = b;
                            b = (b + rot) | 0;
                        }
                        a0 = (a0 + a) | 0;
                        b0 = (b0 + b) | 0;
                        c0 = (c0 + c) | 0;
                        d0 = (d0 + d) | 0;
                    }
                    function toHexLE(n) {
                        let s = "";
                        for (let i = 0; i < 4; i++) {
                            const v = (n >>> (i * 8)) & 0xff;
                            s += (v < 16 ? "0" : "") + v.toString(16);
                        }
                        return s;
                    }
                    return toHexLE(a0) + toHexLE(b0) + toHexLE(c0) + toHexLE(d0);
                }
                function getOptsSignature(cfgCode, opts) {
                    if (cfgCode === "tabbarConfig_45") {
                        return ("t:" +
                            (opts.removeTabMall ? "1" : "0") +
                            (opts.removeTabService ? "1" : "0") +
                            (opts.removeTabMember ? "1" : "0"));
                    }
                    if (cfgCode === "HomeConfig_45") {
                        return ("h:" +
                            (opts.removeHomeNewGuest ? "1" : "0") +
                            (opts.removeHomeQuickEntry ? "1" : "0") +
                            (opts.removeHomeMember ? "1" : "0") +
                            (opts.removeHomeActivity ? "1" : "0") +
                            (opts.removeHomeBrand ? "1" : "0") +
                            (opts.removeHomeAbout ? "1" : "0"));
                    }
                    if (cfgCode === "PersonalConfig") {
                        return "p:" + (opts.removeMeTools ? "1" : "0");
                    }
                    if (cfgCode === "memberCenterMarketingConfig") {
                        return "m:1";
                    }
                    return "";
                }
                function parseVerNum(ver) {
                    if (typeof ver === "string" && ver.length >= 17 && ver.indexOf("PRD") === 0) {
                        const n = Number(ver.slice(3, 17));
                        if (!isNaN(n))
                            return n;
                    }
                    return 0;
                }
                function makeNextVersion(prevVer, reqVer) {
                    const tail = String(Date.now()).slice(-11);
                    const padTail = ("00000000000" + tail).slice(-11);
                    let num = Number("209" + padTail);
                    const p1 = parseVerNum(prevVer);
                    const p2 = parseVerNum(reqVer);
                    const maxPrev = p1 > p2 ? p1 : p2;
                    if (num <= maxPrev) {
                        num = maxPrev + 1;
                    }
                    return "PRD" + String(num);
                }
                function appendQueryParam(url, key, val) {
                    const sep = url.indexOf("?") === -1 ? "?" : "&";
                    return url + sep + encodeURIComponent(key) + "=" + encodeURIComponent(val);
                }
                function extractQueryParam(url, key) {
                    const qIdx = url.indexOf("?");
                    if (qIdx === -1)
                        return "";
                    const query = url.slice(qIdx + 1);
                    const pairs = query.split("&");
                    for (let i = 0; i < pairs.length; i++) {
                        const eq = pairs[i].indexOf("=");
                        if (eq <= 0)
                            continue;
                        if (decodeURIComponent(pairs[i].slice(0, eq)) === key) {
                            return decodeURIComponent(pairs[i].slice(eq + 1));
                        }
                    }
                    return "";
                }
                function detectCfgCodeFromUrl(url) {
                    if (url.indexOf("/frontconf/tabbarconfig_45/") !== -1)
                        return "tabbarConfig_45";
                    if (url.indexOf("/frontconf/homeconfig_45/") !== -1)
                        return "HomeConfig_45";
                    if (url.indexOf("/frontconf/personalconfig/") !== -1)
                        return "PersonalConfig";
                    if (url.indexOf("/frontconf/membercentermarketingconfig/") !== -1)
                        return "memberCenterMarketingConfig";
                    return "";
                }
                function readRawStore(key) {
                    try {
                        if (typeof $persistentStore !== "undefined" && $persistentStore && $persistentStore.read) {
                            return $persistentStore.read(key) || null;
                        }
                    }
                    catch (e) { }
                    return null;
                }
                function writeRawStore(key, str) {
                    try {
                        if (typeof $persistentStore !== "undefined" && $persistentStore && $persistentStore.write) {
                            return $persistentStore.write(String(str), key);
                        }
                    }
                    catch (e) { }
                    return false;
                }
                function readStore(key) {
                    const raw = readRawStore(key);
                    if (!raw)
                        return null;
                    try {
                        return JSON.parse(raw);
                    }
                    catch (e) {
                        return null;
                    }
                }
                function writeStore(key, val) {
                    try {
                        return writeRawStore(key, JSON.stringify(val));
                    }
                    catch (e) { }
                    return false;
                }
                function handleTabbarConfig(obj, opts) {
                    if (!obj.content || !Array.isArray(obj.content.tabbar))
                        return false;
                    let modified = false;
                    if (Array.isArray(obj.content.guideToast) && obj.content.guideToast.length > 0) {
                        obj.content.guideToast = [];
                        modified = true;
                    }
                    const before = obj.content.tabbar.length;
                    obj.content.tabbar = obj.content.tabbar.filter(function (item) {
                        if (!item || !item.attributes)
                            return true;
                        const type = String(item.attributes.type || "");
                        const name = String(item.attributes.tabName || "");
                        if (opts.removeTabMall && (type === "5" || name === "商城" || name === "逛逛")) {
                            return false;
                        }
                        if (opts.removeTabService && (type === "2" || name === "服务")) {
                            return false;
                        }
                        if (opts.removeTabMember && (type === "6" || name === "华住号" || (name === "会员" && type !== "4"))) {
                            return false;
                        }
                        return true;
                    });
                    if (obj.content.tabbar.length !== before)
                        modified = true;
                    return modified;
                }
                function handleHomeConfig(obj, opts) {
                    if (!obj.content || typeof obj.content !== "object")
                        return false;
                    let modified = false;
                    if (Array.isArray(obj.content.components)) {
                        const next = [];
                        for (let i = 0; i < obj.content.components.length; i++) {
                            const item = obj.content.components[i];
                            const t = item && item.attributes && item.attributes.type;
                            if (t === "dynamic_banner") {
                                modified = true;
                                continue;
                            }
                            if (opts.removeHomeNewGuest && t === "dynamic_coupon_notice") {
                                modified = true;
                                continue;
                            }
                            if (opts.removeHomeQuickEntry &&
                                (t === "dynamic_function_btn" ||
                                    t === "dynamic_function_position" ||
                                    t === "dynamic_function_btn_harmony" ||
                                    t === "dynamic_function_btn_xcx")) {
                                modified = true;
                                continue;
                            }
                            if (opts.removeHomeMember &&
                                (t === "dynamic_member_group" || t === "dynamic_member_group_new")) {
                                modified = true;
                                continue;
                            }
                            if (opts.removeHomeActivity && t === "dynamic_selection_group") {
                                modified = true;
                                continue;
                            }
                            if (opts.removeHomeAbout && t === "dynamic_huazhuWorld_group") {
                                modified = true;
                                continue;
                            }
                            if (t === "dynamic_brand_group" && opts.removeHomeBrand) {
                                modified = true;
                                continue;
                            }
                            if (t === "dynamic_brand_zone_group") {
                                if (opts.removeHomeBrand && opts.removeHomeAbout) {
                                    modified = true;
                                    continue;
                                }
                                if (opts.removeHomeAbout && item.attributes.data && item.attributes.data.footer) {
                                    delete item.attributes.data.footer;
                                    modified = true;
                                }
                            }
                            next.push(item);
                        }
                        if (modified)
                            obj.content.components = next;
                    }
                    if (opts.removeHomeAbout && Array.isArray(obj.content.commonData)) {
                        for (let i = 0; i < obj.content.commonData.length; i++) {
                            const cd = obj.content.commonData[i];
                            if (cd &&
                                cd.attributes &&
                                Array.isArray(cd.attributes.understandList) &&
                                cd.attributes.understandList.length > 0) {
                                cd.attributes.understandList = [];
                                modified = true;
                            }
                        }
                    }
                    return modified;
                }
                function handlePersonalConfig(obj, opts) {
                    if (!obj.content || typeof obj.content !== "object")
                        return false;
                    let modified = false;
                    if (Array.isArray(obj.content.middleBanner) && obj.content.middleBanner.length > 0) {
                        obj.content.middleBanner = [];
                        modified = true;
                    }
                    if (opts.removeMeTools) {
                        if (Array.isArray(obj.content.usualTools) && obj.content.usualTools.length > 0) {
                            obj.content.usualTools = [];
                            modified = true;
                        }
                        if (Array.isArray(obj.content.usualToolsIndex) && obj.content.usualToolsIndex.length > 0) {
                            obj.content.usualToolsIndex = [];
                            modified = true;
                        }
                        if (Array.isArray(obj.content.usualToolsNew) && obj.content.usualToolsNew.length > 0) {
                            obj.content.usualToolsNew = [];
                            modified = true;
                        }
                    }
                    return modified;
                }
                function handleMemberMarketingConfig(obj) {
                    if (!obj.content || typeof obj.content !== "object")
                        return false;
                    let modified = false;
                    if (Array.isArray(obj.content.middleBanner) && obj.content.middleBanner.length > 0) {
                        obj.content.middleBanner = [];
                        modified = true;
                    }
                    return modified;
                }
                function transformStaticConfig(cfgCode, obj, opts, forcedVer) {
                    let modified = false;
                    if (forcedVer && obj.cfgVersion !== forcedVer) {
                        obj.cfgVersion = forcedVer;
                        modified = true;
                    }
                    if (cfgCode === "tabbarConfig_45") {
                        if (handleTabbarConfig(obj, opts))
                            modified = true;
                    }
                    else if (cfgCode === "HomeConfig_45") {
                        if (handleHomeConfig(obj, opts))
                            modified = true;
                    }
                    else if (cfgCode === "PersonalConfig") {
                        if (handlePersonalConfig(obj, opts))
                            modified = true;
                    }
                    else if (cfgCode === "memberCenterMarketingConfig") {
                        if (handleMemberMarketingConfig(obj))
                            modified = true;
                    }
                    return modified;
                }
                function buildStaticConfigResponse(cfgCode, meta) {
                    return {
                        status: 200,
                        headers: { "Content-Type": "application/json;charset=UTF-8" },
                        body: JSON.stringify({
                            ResultType: 0,
                            obj: {
                                alloIncrement: false,
                                cfgCode: cfgCode,
                                cfgVersion: meta.newVer,
                                isSame: false,
                                md5: meta.newMd5,
                                updateConent: "",
                                url: appendQueryParam(meta.origUrl, "_hzver", meta.newVer),
                            },
                        }),
                    };
                }
                function rebuildFromRaw(cfgCode, rawStr, origUrl, origMd5, opts, prevVer, reqVer, ts) {
                    let cfgObj;
                    try {
                        cfgObj = JSON.parse(rawStr);
                    }
                    catch (e) {
                        return null;
                    }
                    const newVer = makeNextVersion(prevVer, reqVer);
                    transformStaticConfig(cfgCode, cfgObj, opts, newVer);
                    const outBody = JSON.stringify(cfgObj);
                    const newMd5 = md5Utf8(outBody);
                    const meta = {
                        origUrl: origUrl,
                        origMd5: origMd5,
                        optsSig: getOptsSignature(cfgCode, opts),
                        newVer: newVer,
                        newMd5: newMd5,
                        bodyLen: outBody.length,
                        ts: ts || Date.now(),
                    };
                    writeRawStore(BODY_STORE_PREFIX + cfgCode, outBody);
                    writeStore(CFG_STORE_PREFIX + cfgCode, meta);
                    return meta;
                }
                function handleStaticConfigRequest(bodyObj) {
                    const cfgCode = bodyObj.cfgCode;
                    const reqVer = String(bodyObj.cfgVersion || "");
                    const opts = parseOptions();
                    const optsSig = getOptsSignature(cfgCode, opts);
                    const cached = readStore(CFG_STORE_PREFIX + cfgCode);
                    const now = Date.now();
                    const withinTtl = !!(cached && cached.origUrl && typeof cached.ts === "number" && now - cached.ts <= CACHE_TTL_MS);
                    if (withinTtl && cached.optsSig === optsSig && cached.newVer && cached.newMd5) {
                        if (reqVer === cached.newVer) {
                            $done({
                                response: {
                                    status: 200,
                                    headers: { "Content-Type": "application/json;charset=UTF-8" },
                                    body: JSON.stringify({ ResultType: 0, obj: { isSame: true } }),
                                },
                            });
                            return;
                        }
                        if (parseVerNum(reqVer) < parseVerNum(cached.newVer)) {
                            $done({ response: buildStaticConfigResponse(cfgCode, cached) });
                            return;
                        }
                    }
                    if (withinTtl) {
                        const rawStr = readRawStore(RAW_STORE_PREFIX + cfgCode);
                        if (rawStr) {
                            const meta = rebuildFromRaw(cfgCode, rawStr, cached.origUrl, cached.origMd5 || "", opts, cached.newVer, reqVer, cached.ts);
                            if (meta) {
                                $done({ response: buildStaticConfigResponse(cfgCode, meta) });
                                return;
                            }
                        }
                    }
                    if (typeof $httpClient === "undefined" ||
                        !$httpClient ||
                        !$httpClient.post ||
                        !$httpClient.get) {
                        if (bodyObj.cfgVersion) {
                            bodyObj.cfgVersion = "";
                            $done({ body: JSON.stringify(bodyObj) });
                        }
                        else {
                            $done({});
                        }
                        return;
                    }
                    const fetchReqBody = Object.assign({}, bodyObj, { cfgVersion: "" });
                    $httpClient.post({
                        url: $request.url,
                        headers: {
                            "Content-Type": "application/json",
                            "Cache-Control": "no-cache",
                        },
                        body: JSON.stringify(fetchReqBody),
                    }, function (err, resp, data) {
                        if (err || !data || typeof data !== "string") {
                            $done({});
                            return;
                        }
                        let resObj;
                        try {
                            resObj = JSON.parse(data);
                        }
                        catch (e) {
                            $done({});
                            return;
                        }
                        if (!resObj || resObj.ResultType !== 0 || !resObj.obj || !resObj.obj.url) {
                            $done({
                                response: {
                                    status: 200,
                                    headers: { "Content-Type": "application/json;charset=UTF-8" },
                                    body: data,
                                },
                            });
                            return;
                        }
                        const origUrl = String(resObj.obj.url);
                        const origMd5 = String(resObj.obj.md5 || "");
                        $httpClient.get({
                            url: origUrl,
                            headers: {
                                "Cache-Control": "no-cache",
                                Pragma: "no-cache",
                            },
                        }, function (err2, resp2, rawData) {
                            if (err2 || !rawData || typeof rawData !== "string") {
                                $done({});
                                return;
                            }
                            writeRawStore(RAW_STORE_PREFIX + cfgCode, rawData);
                            const meta = rebuildFromRaw(cfgCode, rawData, origUrl, origMd5, opts, cached && cached.newVer, reqVer, Date.now());
                            if (!meta) {
                                $done({});
                                return;
                            }
                            $done({ response: buildStaticConfigResponse(cfgCode, meta) });
                        });
                    });
                }
                function handleRequest() {
                    if (typeof $request === "undefined" || !$request) {
                        $done({});
                        return;
                    }
                    const url = $request.url || "";
                    if (url.indexOf("/frontconf/") !== -1) {
                        const cfgCode = detectCfgCodeFromUrl(url);
                        const hzver = extractQueryParam(url, "_hzver");
                        if (cfgCode && hzver) {
                            const cached = readStore(CFG_STORE_PREFIX + cfgCode);
                            if (cached && cached.newVer === hzver && cached.newMd5) {
                                const cachedBody = readRawStore(BODY_STORE_PREFIX + cfgCode);
                                if (cachedBody && cachedBody.length === cached.bodyLen) {
                                    $done({
                                        response: {
                                            status: 200,
                                            headers: {
                                                "Content-Type": "application/json;charset=UTF-8",
                                                "Cache-Control": "no-store",
                                            },
                                            body: cachedBody,
                                        },
                                    });
                                    return;
                                }
                            }
                        }
                        const headers = Object.assign({}, $request.headers || {});
                        let changed = false;
                        for (const k in headers) {
                            const lk = k.toLowerCase();
                            if (lk === "if-none-match" || lk === "if-modified-since") {
                                delete headers[k];
                                changed = true;
                            }
                        }
                        if (changed) {
                            $done({ headers: headers });
                        }
                        else {
                            $done({});
                        }
                        return;
                    }
                    if (url.indexOf("/config/getStaticConfig") !== -1 && typeof $request.body === "string") {
                        let bodyObj;
                        try {
                            bodyObj = JSON.parse($request.body);
                        }
                        catch (e) {
                            $done({});
                            return;
                        }
                        if (bodyObj && FORCE_REFRESH_CFGS[bodyObj.cfgCode]) {
                            handleStaticConfigRequest(bodyObj);
                            return;
                        }
                    }
                    $done({});
                }
                function handleResponse() {
                    if (typeof $response === "undefined" ||
                        !$response ||
                        typeof $response.body !== "string" ||
                        !$response.body) {
                        $done({});
                        return;
                    }
                    const url = (typeof $request !== "undefined" && $request && $request.url) || "";
                    let obj;
                    try {
                        obj = JSON.parse($response.body);
                    }
                    catch (e) {
                        $done({});
                        return;
                    }
                    const opts = parseOptions();
                    let modified = false;
                    if (url.indexOf("/start/getAppStartPage") !== -1) {
                        if (obj.content !== undefined && obj.content !== null) {
                            delete obj.content;
                            modified = true;
                        }
                    }
                    else if (url.indexOf("/notice/getAppPopupNotifyAlert") !== -1) {
                        obj.content = { isAlert: false };
                        modified = true;
                    }
                    else if (url.indexOf("/notice/getMemberCenterAlert") !== -1) {
                        if (obj.content && typeof obj.content === "object") {
                            obj.content.isAlert = false;
                            modified = true;
                        }
                    }
                    else if (url.indexOf("/rightAndInterest/getTabbarPop") !== -1) {
                        if (obj.content && typeof obj.content === "object") {
                            obj.content.havePop = false;
                            obj.content.popContent = "";
                            obj.content.popImageUrl = "";
                            modified = true;
                        }
                    }
                    else if (url.indexOf("/login/secNumVerify/guidePopup") !== -1) {
                        if (obj.content && typeof obj.content === "object") {
                            obj.content.showPopup = false;
                            modified = true;
                        }
                    }
                    else if (url.indexOf("/api/ma/v1/callback/client/popUp/list") !== -1) {
                        if (obj.data !== null) {
                            obj.data = null;
                            modified = true;
                        }
                    }
                    else if (url.indexOf("/hotels/ad/getHotelListNoticeMerge") !== -1) {
                        obj.content = { hotelListShowBanner: false };
                        modified = true;
                    }
                    else if (url.indexOf("/hotels/ad/getHotelListNotice") !== -1) {
                        obj.content = {};
                        modified = true;
                    }
                    else if (url.indexOf("/home/getHomeLoinBanner") !== -1) {
                        if (Array.isArray(obj.content) && obj.content.length > 0) {
                            obj.content = [];
                            modified = true;
                        }
                    }
                    else if (url.indexOf("/rightAndInterest/getLoinBanner") !== -1) {
                        if (obj.content && Array.isArray(obj.content.generalBannerList) && obj.content.generalBannerList.length > 0) {
                            obj.content.generalBannerList = [];
                            modified = true;
                        }
                    }
                    else if (url.indexOf("/frontconf/tabbarconfig_45/") !== -1) {
                        const hzver = extractQueryParam(url, "_hzver");
                        modified = transformStaticConfig("tabbarConfig_45", obj, opts, hzver);
                    }
                    else if (url.indexOf("/frontconf/homeconfig_45/") !== -1) {
                        const hzver = extractQueryParam(url, "_hzver");
                        modified = transformStaticConfig("HomeConfig_45", obj, opts, hzver);
                    }
                    else if (url.indexOf("/frontconf/personalconfig/") !== -1) {
                        const hzver = extractQueryParam(url, "_hzver");
                        modified = transformStaticConfig("PersonalConfig", obj, opts, hzver);
                    }
                    else if (url.indexOf("/frontconf/membercentermarketingconfig/") !== -1) {
                        const hzver = extractQueryParam(url, "_hzver");
                        modified = transformStaticConfig("memberCenterMarketingConfig", obj, opts, hzver);
                    }
                    else if (url.indexOf("/hotels/hotel/search/defaultword") !== -1) {
                        if (opts.removeSearchWord && Array.isArray(obj.content) && obj.content.length > 0) {
                            obj.content = [];
                            modified = true;
                        }
                    }
                    else if (url.indexOf("/home/queryNewNotice") !== -1) {
                        if (opts.removeHomeNewGuest && obj.content !== null && obj.content !== undefined) {
                            obj.content = null;
                            modified = true;
                        }
                    }
                    else if (url.indexOf("/home/v2/queryMemberRight") !== -1) {
                        if (opts.removeHomeMember && obj.content !== null && obj.content !== undefined) {
                            obj.content = null;
                            modified = true;
                        }
                    }
                    else if (url.indexOf("/home/querySelectHotel") !== -1) {
                        if (opts.removeHomeActivity && obj.content && Object.keys(obj.content).length > 0) {
                            obj.content = {};
                            modified = true;
                        }
                    }
                    else if (url.indexOf("/home/queryHotelBrand") !== -1) {
                        if (opts.removeHomeBrand && Array.isArray(obj.content) && obj.content.length > 0) {
                            obj.content = [];
                            modified = true;
                        }
                    }
                    else if (url.indexOf("/v2/hotels/hotelDetail/getMergeDetail") !== -1) {
                        if (opts.removeDetailRecommend && obj.content && obj.content.recommendedHotels) {
                            if (Array.isArray(obj.content.recommendedHotels) &&
                                obj.content.recommendedHotels.length > 0) {
                                obj.content.recommendedHotels = [];
                                modified = true;
                            }
                            else if (Array.isArray(obj.content.recommendedHotels.recommendedHotels) &&
                                obj.content.recommendedHotels.recommendedHotels.length > 0) {
                                obj.content.recommendedHotels.recommendedHotels = [];
                                modified = true;
                            }
                        }
                    }
                    if (!modified) {
                        $done({});
                        return;
                    }
                    $done({ body: JSON.stringify(obj) });
                }
                try {
                    if (typeof $response === "undefined") {
                        handleRequest();
                    }
                    else {
                        handleResponse();
                    }
                }
                catch (err) {
                    console.log("[HuazhuClean] Error: " + err);
                    $done({});
                }
            })();
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$argument") ? __rtScope["$argument"] : (typeof $argument === 'undefined' ? undefined : $argument), Object.prototype.hasOwnProperty.call(__rtScope, "$persistentStore") ? __rtScope["$persistentStore"] : (typeof $persistentStore === 'undefined' ? undefined : $persistentStore), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done), Object.prototype.hasOwnProperty.call(__rtScope, "$httpClient") ? __rtScope["$httpClient"] : (typeof $httpClient === 'undefined' ? undefined : $httpClient), Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request), Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response));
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
        const http = {};
        for (const method of config.apiPlan.methods)
            http[method] = (input, callback) => {
                if (typeof callback !== 'function')
                    return fail('HTTP callback required');
                const plan = transport(input, 'callback', method);
                ;
                return host.task.fetch(plan.req).then(r => {
                    if (!r)
                        return callback('HTTP transport returned no response', undefined, undefined);
                    return callback(null, { status: status(r.statusCode), headers: headers(r.headers || {}) }, input && input['binary-mode'] && own(r, 'bodyBytes') ? bytes(r.bodyBytes) : r.body);
                }, e => callback(e && e.error || e, undefined, undefined));
            };
        const nativeStore = host.prefs;
        const storageKey = key => {
            if (key === undefined) {
                const name = "H%20Would%20Group.js";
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
            $httpClient: http,
            $persistentStore: store,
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
