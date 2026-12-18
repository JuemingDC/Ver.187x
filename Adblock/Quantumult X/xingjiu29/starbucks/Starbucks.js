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
        })((undefined), { TextDecoder: typeof TextDecoder === 'undefined' ? undefined : TextDecoder }), response: typeof $response === 'undefined' ? undefined : $response, done: $done, global: globalThis };
    const __rtContexts = { "response": { "qx": { "apiPlan": { "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" } }, "to": "qx" }, "surge": { "apiPlan": { "target": { "responseStatus": "status", "responseTrailers": "trailers", "scriptStartTime": "epoch-seconds", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": false }, "http": { "responseTrailers": "trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "policy", "timeoutMs": 1000, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": false } }, "notification": { "root": "$notification.post", "open": "url", "media": "media-url", "action": "action", "openAction": "open-url", "stringLink": false, "delay": false }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "string" } }, "to": "surge" } } }, __rtConfig = __rtContexts[__rtHost.response === undefined ? 'request' : 'response']?.[__rtTarget];
    if (!__rtConfig)
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($response, $done, $request) {
            (function () {
                "use strict";
                const AES_KEY_STR = "53a8ac0c7764b962103226addd259e87";
                const AES_IV_STR = "0123456789abcdef";
                function utf8ToBytes(str) {
                    const out = [];
                    for (let i = 0; i < str.length; i++) {
                        let cp = str.charCodeAt(i);
                        if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < str.length) {
                            const lo = str.charCodeAt(i + 1);
                            if (lo >= 0xdc00 && lo <= 0xdfff) {
                                cp = 0x10000 + ((cp - 0xd800) << 10) + (lo - 0xdc00);
                                i++;
                            }
                        }
                        if (cp < 0x80) {
                            out.push(cp);
                        }
                        else if (cp < 0x800) {
                            out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
                        }
                        else if (cp < 0x10000) {
                            out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
                        }
                        else {
                            out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
                        }
                    }
                    return new Uint8Array(out);
                }
                function bytesToUtf8(bytes) {
                    const chunks = [];
                    let buf = "";
                    let i = 0;
                    const len = bytes.length;
                    while (i < len) {
                        const b0 = bytes[i++];
                        let cp;
                        if (b0 < 0x80) {
                            cp = b0;
                        }
                        else if ((b0 & 0xe0) === 0xc0 && i < len) {
                            cp = ((b0 & 0x1f) << 6) | (bytes[i++] & 0x3f);
                        }
                        else if ((b0 & 0xf0) === 0xe0 && i + 1 < len) {
                            cp =
                                ((b0 & 0x0f) << 12) |
                                    ((bytes[i++] & 0x3f) << 6) |
                                    (bytes[i++] & 0x3f);
                        }
                        else if ((b0 & 0xf8) === 0xf0 && i + 2 < len) {
                            cp =
                                ((b0 & 0x07) << 18) |
                                    ((bytes[i++] & 0x3f) << 12) |
                                    ((bytes[i++] & 0x3f) << 6) |
                                    (bytes[i++] & 0x3f);
                        }
                        else {
                            cp = 0xfffd;
                        }
                        if (cp <= 0xffff) {
                            buf += String.fromCharCode(cp);
                        }
                        else {
                            cp -= 0x10000;
                            buf += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
                        }
                        if (buf.length >= 4096) {
                            chunks.push(buf);
                            buf = "";
                        }
                    }
                    if (buf.length)
                        chunks.push(buf);
                    return chunks.join("");
                }
                const B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
                const B64_MAP = new Int16Array(128);
                B64_MAP.fill(-1);
                for (let i = 0; i < B64_CHARS.length; i++) {
                    B64_MAP[B64_CHARS.charCodeAt(i)] = i;
                }
                function base64ToBytes(b64) {
                    const cleaned = b64.replace(/[\r\n\s]/g, "");
                    const len = cleaned.length;
                    if (len === 0 || len % 4 !== 0)
                        return null;
                    let pad = 0;
                    if (cleaned[len - 1] === "=")
                        pad++;
                    if (cleaned[len - 2] === "=")
                        pad++;
                    const out = new Uint8Array((len >> 2) * 3 - pad);
                    let o = 0;
                    for (let i = 0; i < len; i += 4) {
                        const c0 = cleaned.charCodeAt(i);
                        const c1 = cleaned.charCodeAt(i + 1);
                        const c2 = cleaned.charCodeAt(i + 2);
                        const c3 = cleaned.charCodeAt(i + 3);
                        if (c0 >= 128 || c1 >= 128 || c2 >= 128 || c3 >= 128)
                            return null;
                        const v0 = B64_MAP[c0];
                        const v1 = B64_MAP[c1];
                        const v2 = c2 === 61 ? 0 : B64_MAP[c2];
                        const v3 = c3 === 61 ? 0 : B64_MAP[c3];
                        if (v0 < 0 || v1 < 0 || v2 < 0 || v3 < 0)
                            return null;
                        const n = (v0 << 18) | (v1 << 12) | (v2 << 6) | v3;
                        out[o++] = (n >> 16) & 0xff;
                        if (c2 !== 61)
                            out[o++] = (n >> 8) & 0xff;
                        if (c3 !== 61)
                            out[o++] = n & 0xff;
                    }
                    return out;
                }
                function bytesToBase64(bytes) {
                    const chunks = [];
                    let buf = "";
                    const len = bytes.length;
                    for (let i = 0; i < len; i += 3) {
                        const b0 = bytes[i];
                        const has1 = i + 1 < len;
                        const has2 = i + 2 < len;
                        const b1 = has1 ? bytes[i + 1] : 0;
                        const b2 = has2 ? bytes[i + 2] : 0;
                        const n = (b0 << 16) | (b1 << 8) | b2;
                        buf +=
                            B64_CHARS[(n >> 18) & 63] +
                                B64_CHARS[(n >> 12) & 63] +
                                (has1 ? B64_CHARS[(n >> 6) & 63] : "=") +
                                (has2 ? B64_CHARS[n & 63] : "=");
                        if (buf.length >= 4096) {
                            chunks.push(buf);
                            buf = "";
                        }
                    }
                    if (buf.length)
                        chunks.push(buf);
                    return chunks.join("");
                }
                const SBOX = new Uint8Array([
                    0x63, 0x7c, 0x77, 0x7b, 0xf2, 0x6b, 0x6f, 0xc5, 0x30, 0x01, 0x67, 0x2b, 0xfe, 0xd7, 0xab, 0x76,
                    0xca, 0x82, 0xc9, 0x7d, 0xfa, 0x59, 0x47, 0xf0, 0xad, 0xd4, 0xa2, 0xaf, 0x9c, 0xa4, 0x72, 0xc0,
                    0xb7, 0xfd, 0x93, 0x26, 0x36, 0x3f, 0xf7, 0xcc, 0x34, 0xa5, 0xe5, 0xf1, 0x71, 0xd8, 0x31, 0x15,
                    0x04, 0xc7, 0x23, 0xc3, 0x18, 0x96, 0x05, 0x9a, 0x07, 0x12, 0x80, 0xe2, 0xeb, 0x27, 0xb2, 0x75,
                    0x09, 0x83, 0x2c, 0x1a, 0x1b, 0x6e, 0x5a, 0xa0, 0x52, 0x3b, 0xd6, 0xb3, 0x29, 0xe3, 0x2f, 0x84,
                    0x53, 0xd1, 0x00, 0xed, 0x20, 0xfc, 0xb1, 0x5b, 0x6a, 0xcb, 0xbe, 0x39, 0x4a, 0x4c, 0x58, 0xcf,
                    0xd0, 0xef, 0xaa, 0xfb, 0x43, 0x4d, 0x33, 0x85, 0x45, 0xf9, 0x02, 0x7f, 0x50, 0x3c, 0x9f, 0xa8,
                    0x51, 0xa3, 0x40, 0x8f, 0x92, 0x9d, 0x38, 0xf5, 0xbc, 0xb6, 0xda, 0x21, 0x10, 0xff, 0xf3, 0xd2,
                    0xcd, 0x0c, 0x13, 0xec, 0x5f, 0x97, 0x44, 0x17, 0xc4, 0xa7, 0x7e, 0x3d, 0x64, 0x5d, 0x19, 0x73,
                    0x60, 0x81, 0x4f, 0xdc, 0x22, 0x2a, 0x90, 0x88, 0x46, 0xee, 0xb8, 0x14, 0xde, 0x5e, 0x0b, 0xdb,
                    0xe0, 0x32, 0x3a, 0x0a, 0x49, 0x06, 0x24, 0x5c, 0xc2, 0xd3, 0xac, 0x62, 0x91, 0x95, 0xe4, 0x79,
                    0xe7, 0xc8, 0x37, 0x6d, 0x8d, 0xd5, 0x4e, 0xa9, 0x6c, 0x56, 0xf4, 0xea, 0x65, 0x7a, 0xae, 0x08,
                    0xba, 0x78, 0x25, 0x2e, 0x1c, 0xa6, 0xb4, 0xc6, 0xe8, 0xdd, 0x74, 0x1f, 0x4b, 0xbd, 0x8b, 0x8a,
                    0x70, 0x3e, 0xb5, 0x66, 0x48, 0x03, 0xf6, 0x0e, 0x61, 0x35, 0x57, 0xb9, 0x86, 0xc1, 0x1d, 0x9e,
                    0xe1, 0xf8, 0x98, 0x11, 0x69, 0xd9, 0x8e, 0x94, 0x9b, 0x1e, 0x87, 0xe9, 0xce, 0x55, 0x28, 0xdf,
                    0x8c, 0xa1, 0x89, 0x0d, 0xbf, 0xe6, 0x42, 0x68, 0x41, 0x99, 0x2d, 0x0f, 0xb0, 0x54, 0xbb, 0x16
                ]);
                const INV_SBOX = new Uint8Array(256);
                for (let i = 0; i < 256; i++)
                    INV_SBOX[SBOX[i]] = i;
                const RCON = new Uint8Array([0x00, 0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80]);
                function xtime(a) {
                    return ((a << 1) ^ ((a & 0x80) ? 0x1b : 0)) & 0xff;
                }
                function gmul(a, b) {
                    let p = 0;
                    for (let i = 0; i < 8; i++) {
                        if (b & 1)
                            p ^= a;
                        const hi = a & 0x80;
                        a = (a << 1) & 0xff;
                        if (hi)
                            a ^= 0x1b;
                        b >>= 1;
                    }
                    return p;
                }
                const MUL2 = new Uint8Array(256);
                const MUL3 = new Uint8Array(256);
                const MUL9 = new Uint8Array(256);
                const MUL11 = new Uint8Array(256);
                const MUL13 = new Uint8Array(256);
                const MUL14 = new Uint8Array(256);
                for (let i = 0; i < 256; i++) {
                    MUL2[i] = xtime(i);
                    MUL3[i] = MUL2[i] ^ i;
                    MUL9[i] = gmul(i, 9);
                    MUL11[i] = gmul(i, 11);
                    MUL13[i] = gmul(i, 13);
                    MUL14[i] = gmul(i, 14);
                }
                function expandKey256(keyBytes) {
                    const rk = new Uint8Array(240);
                    rk.set(keyBytes);
                    const temp = new Uint8Array(4);
                    let i = 8;
                    while (i < 60) {
                        const prev = (i - 1) * 4;
                        temp[0] = rk[prev];
                        temp[1] = rk[prev + 1];
                        temp[2] = rk[prev + 2];
                        temp[3] = rk[prev + 3];
                        if (i % 8 === 0) {
                            const t = temp[0];
                            temp[0] = SBOX[temp[1]] ^ RCON[i / 8];
                            temp[1] = SBOX[temp[2]];
                            temp[2] = SBOX[temp[3]];
                            temp[3] = SBOX[t];
                        }
                        else if (i % 8 === 4) {
                            temp[0] = SBOX[temp[0]];
                            temp[1] = SBOX[temp[1]];
                            temp[2] = SBOX[temp[2]];
                            temp[3] = SBOX[temp[3]];
                        }
                        const dst = i * 4;
                        const src = (i - 8) * 4;
                        rk[dst] = rk[src] ^ temp[0];
                        rk[dst + 1] = rk[src + 1] ^ temp[1];
                        rk[dst + 2] = rk[src + 2] ^ temp[2];
                        rk[dst + 3] = rk[src + 3] ^ temp[3];
                        i++;
                    }
                    return rk;
                }
                const ROUND_KEYS = expandKey256(utf8ToBytes(AES_KEY_STR));
                const IV_BYTES = utf8ToBytes(AES_IV_STR);
                function encryptBlock(s) {
                    for (let i = 0; i < 16; i++)
                        s[i] ^= ROUND_KEYS[i];
                    for (let r = 1; r <= 14; r++) {
                        for (let i = 0; i < 16; i++)
                            s[i] = SBOX[s[i]];
                        let t = s[1];
                        s[1] = s[5];
                        s[5] = s[9];
                        s[9] = s[13];
                        s[13] = t;
                        t = s[2];
                        s[2] = s[10];
                        s[10] = t;
                        t = s[6];
                        s[6] = s[14];
                        s[14] = t;
                        t = s[15];
                        s[15] = s[11];
                        s[11] = s[7];
                        s[7] = s[3];
                        s[3] = t;
                        if (r < 14) {
                            for (let c = 0; c < 16; c += 4) {
                                const a0 = s[c], a1 = s[c + 1], a2 = s[c + 2], a3 = s[c + 3];
                                s[c] = MUL2[a0] ^ MUL3[a1] ^ a2 ^ a3;
                                s[c + 1] = a0 ^ MUL2[a1] ^ MUL3[a2] ^ a3;
                                s[c + 2] = a0 ^ a1 ^ MUL2[a2] ^ MUL3[a3];
                                s[c + 3] = MUL3[a0] ^ a1 ^ a2 ^ MUL2[a3];
                            }
                        }
                        const ro = r * 16;
                        for (let i = 0; i < 16; i++)
                            s[i] ^= ROUND_KEYS[ro + i];
                    }
                }
                function decryptBlock(s) {
                    for (let i = 0; i < 16; i++)
                        s[i] ^= ROUND_KEYS[224 + i];
                    for (let r = 13; r >= 0; r--) {
                        let t = s[13];
                        s[13] = s[9];
                        s[9] = s[5];
                        s[5] = s[1];
                        s[1] = t;
                        t = s[2];
                        s[2] = s[10];
                        s[10] = t;
                        t = s[6];
                        s[6] = s[14];
                        s[14] = t;
                        t = s[3];
                        s[3] = s[7];
                        s[7] = s[11];
                        s[11] = s[15];
                        s[15] = t;
                        for (let i = 0; i < 16; i++)
                            s[i] = INV_SBOX[s[i]];
                        const ro = r * 16;
                        for (let i = 0; i < 16; i++)
                            s[i] ^= ROUND_KEYS[ro + i];
                        if (r > 0) {
                            for (let c = 0; c < 16; c += 4) {
                                const a0 = s[c], a1 = s[c + 1], a2 = s[c + 2], a3 = s[c + 3];
                                s[c] = MUL14[a0] ^ MUL11[a1] ^ MUL13[a2] ^ MUL9[a3];
                                s[c + 1] = MUL9[a0] ^ MUL14[a1] ^ MUL11[a2] ^ MUL13[a3];
                                s[c + 2] = MUL13[a0] ^ MUL9[a1] ^ MUL14[a2] ^ MUL11[a3];
                                s[c + 3] = MUL11[a0] ^ MUL13[a1] ^ MUL9[a2] ^ MUL14[a3];
                            }
                        }
                    }
                }
                function aesDecryptBase64(b64) {
                    const cipher = base64ToBytes(b64);
                    if (!cipher || cipher.length === 0 || cipher.length % 16 !== 0)
                        return null;
                    const out = new Uint8Array(cipher.length);
                    const block = new Uint8Array(16);
                    let prev = IV_BYTES;
                    for (let off = 0; off < cipher.length; off += 16) {
                        for (let i = 0; i < 16; i++)
                            block[i] = cipher[off + i];
                        decryptBlock(block);
                        for (let i = 0; i < 16; i++)
                            out[off + i] = block[i] ^ prev[i];
                        prev = cipher.subarray(off, off + 16);
                    }
                    const pad = out[out.length - 1];
                    if (pad < 1 || pad > 16 || pad > out.length)
                        return null;
                    for (let i = out.length - pad; i < out.length; i++) {
                        if (out[i] !== pad)
                            return null;
                    }
                    return bytesToUtf8(out.subarray(0, out.length - pad));
                }
                function aesEncryptBase64(plainText) {
                    const raw = utf8ToBytes(plainText);
                    const pad = 16 - (raw.length % 16);
                    const total = raw.length + pad;
                    const out = new Uint8Array(total);
                    const block = new Uint8Array(16);
                    let prev = IV_BYTES;
                    for (let off = 0; off < total; off += 16) {
                        for (let i = 0; i < 16; i++) {
                            const idx = off + i;
                            const b = idx < raw.length ? raw[idx] : pad;
                            block[i] = b ^ prev[i];
                        }
                        encryptBlock(block);
                        out.set(block, off);
                        prev = out.subarray(off, off + 16);
                    }
                    return bytesToBase64(out);
                }
                function handleAppConfigFull(obj) {
                    if (!Array.isArray(obj.data))
                        return false;
                    let modified = false;
                    for (let i = 0; i < obj.data.length; i++) {
                        const item = obj.data[i];
                        if (!item || !item.config)
                            continue;
                        if (item.category === "SF_LAUNCH_PAGE") {
                            item.config.hasUpdate = true;
                            item.config.useDefault = false;
                            item.config.version = "0";
                            item.config.data = [];
                            modified = true;
                        }
                        else if (item.category === "ADS") {
                            if (item.config.data !== undefined && item.config.data !== null) {
                                item.config.hasUpdate = true;
                                item.config.useDefault = false;
                                item.config.version = "0";
                                item.config.data = Array.isArray(item.config.data) ? [] : {};
                                modified = true;
                            }
                        }
                    }
                    return modified;
                }
                function handlePromotionDistribution(obj) {
                    if (!obj.data || !Array.isArray(obj.data.contents))
                        return false;
                    const before = obj.data.contents.length;
                    if (before === 0)
                        return false;
                    obj.data.contents = obj.data.contents.filter(function (item) {
                        if (!item)
                            return false;
                        const type = String(item.type || "").toLowerCase();
                        const boothId = String(item.boothId || "");
                        if (type === "popup" || /popup/i.test(boothId)) {
                            return false;
                        }
                        if (boothId === "homeMiddleInline" ||
                            boothId === "homeBottomInline" ||
                            boothId === "homeBottomFloating" ||
                            boothId === "meMidInline" ||
                            boothId === "mopMenuAboveInline" ||
                            boothId === "modMenuAboveInline" ||
                            boothId === "mopMenuTopInline" ||
                            boothId === "modMenuTopInline") {
                            return false;
                        }
                        return true;
                    });
                    return obj.data.contents.length !== before;
                }
                function handleHomeV2(obj) {
                    if (!obj.data || typeof obj.data !== "object")
                        return false;
                    const d = obj.data;
                    let modified = false;
                    if (d.marketAutoComponent &&
                        Array.isArray(d.marketAutoComponent.contents) &&
                        d.marketAutoComponent.contents.length > 0) {
                        d.marketAutoComponent.contents = [];
                        modified = true;
                    }
                    if (d.newProduct !== undefined) {
                        delete d.newProduct;
                        modified = true;
                    }
                    if (d.miniNewProduct !== undefined) {
                        delete d.miniNewProduct;
                        modified = true;
                    }
                    if (Array.isArray(d.interestSpace) && d.interestSpace.length > 0) {
                        d.interestSpace = [];
                        modified = true;
                    }
                    if (d.starNews !== undefined) {
                        delete d.starNews;
                        modified = true;
                    }
                    return modified;
                }
                function handleAccountProfile(obj) {
                    if (!obj.data || typeof obj.data !== "object")
                        return false;
                    const d = obj.data;
                    let modified = false;
                    if (d.minePopup &&
                        Array.isArray(d.minePopup.contents) &&
                        d.minePopup.contents.length > 0) {
                        d.minePopup.contents = [];
                        modified = true;
                    }
                    if (d.benefits !== undefined) {
                        delete d.benefits;
                        modified = true;
                    }
                    if (d.aggregatedBanner !== undefined) {
                        delete d.aggregatedBanner;
                        modified = true;
                    }
                    return modified;
                }
                function handleStoreMenuSSE(rawBody) {
                    let modified = false;
                    const updated = rawBody.replace(/(event:\s*banners\r?\ndata:\s*)([^\r\n]+)/g, function (match, prefix, payload) {
                        const trimmed = payload.trim();
                        const quoted = trimmed.length >= 2 &&
                            trimmed[0] === '"' &&
                            trimmed[trimmed.length - 1] === '"';
                        const inner = quoted ? trimmed.slice(1, -1) : trimmed;
                        const isPlain = inner[0] === "{" || inner[0] === "[";
                        const jsonStr = isPlain ? inner : aesDecryptBase64(inner);
                        if (!jsonStr)
                            return match;
                        let obj;
                        try {
                            obj = JSON.parse(jsonStr);
                        }
                        catch (e) {
                            return match;
                        }
                        if (!obj ||
                            !obj.data ||
                            !Array.isArray(obj.data.contents) ||
                            obj.data.contents.length === 0) {
                            return match;
                        }
                        obj.data.contents = [];
                        const outJson = JSON.stringify(obj);
                        const outInner = isPlain ? outJson : aesEncryptBase64(outJson);
                        modified = true;
                        return prefix + (quoted ? '"' + outInner + '"' : outInner);
                    });
                    return modified ? updated : null;
                }
                function handleFallbackEndpoints(url, obj) {
                    if (!obj || typeof obj !== "object")
                        return false;
                    if (url.indexOf("/getRecommendStarNews") !== -1) {
                        delete obj.data;
                        return true;
                    }
                    if (url.indexOf("/mine/info") !== -1) {
                        if (obj.data &&
                            Array.isArray(obj.data.bannerData) &&
                            obj.data.bannerData.length > 0) {
                            obj.data.bannerData = [];
                            return true;
                        }
                    }
                    if (url.indexOf("/bff2/marketing/banners") !== -1) {
                        if (Array.isArray(obj.data) && obj.data.length > 0) {
                            obj.data = [];
                            return true;
                        }
                        if (obj.data &&
                            Array.isArray(obj.data.contents) &&
                            obj.data.contents.length > 0) {
                            obj.data.contents = [];
                            return true;
                        }
                    }
                    return false;
                }
                function main() {
                    if (typeof $response === "undefined" ||
                        !$response ||
                        typeof $response.body !== "string" ||
                        !$response.body) {
                        $done({});
                        return;
                    }
                    const url = (typeof $request !== "undefined" && $request && $request.url) || "";
                    const rawBody = $response.body;
                    if (url.indexOf("/bff2/merge/mop/store-menu") !== -1 ||
                        url.indexOf("/bff2/merge/mod/store-menu") !== -1) {
                        const sseOut = handleStoreMenuSSE(rawBody);
                        $done(sseOut ? { body: sseOut } : {});
                        return;
                    }
                    const trimmed = rawBody.trim();
                    if (!trimmed) {
                        $done({});
                        return;
                    }
                    const isPlainJson = trimmed[0] === "{" || trimmed[0] === "[";
                    const jsonStr = isPlainJson ? trimmed : aesDecryptBase64(trimmed);
                    if (!jsonStr) {
                        $done({});
                        return;
                    }
                    let obj;
                    try {
                        obj = JSON.parse(jsonStr);
                    }
                    catch (e) {
                        $done({});
                        return;
                    }
                    let modified = false;
                    if (url.indexOf("/app-config/full") !== -1) {
                        modified = handleAppConfigFull(obj);
                    }
                    else if (url.indexOf("/event/promotion/distribution") !== -1) {
                        modified = handlePromotionDistribution(obj);
                    }
                    else if (url.indexOf("/bff2/home/v2") !== -1 ||
                        url.indexOf("/bff2/api/home/v2") !== -1) {
                        modified = handleHomeV2(obj);
                    }
                    else if (url.indexOf("/bff2/user/account/profile") !== -1) {
                        modified = handleAccountProfile(obj);
                    }
                    else {
                        modified = handleFallbackEndpoints(url, obj);
                    }
                    if (!modified) {
                        $done({});
                        return;
                    }
                    const outJson = JSON.stringify(obj);
                    const outBody = isPlainJson ? outJson : aesEncryptBase64(outJson);
                    $done({ body: outBody });
                }
                try {
                    main();
                }
                catch (err) {
                    console.log("[StarbucksClean] Error: " + err);
                    $done({});
                }
            })();
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done), Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request));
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
                trailerView(result, "h2_trailers", target.responseTrailers, true);
            if (own(value, target.responseStatus)) {
                result["status"] = status(value[target.responseStatus]);
                if ("status" !== target.responseStatus)
                    delete result[target.responseStatus];
            }
            const data = binaryBody(value);
            {
                if (data !== undefined && (typeof result.body !== 'string')) {
                    const body = bytes(data);
                    result.body = config.to === 'qx' && true && true && ("response" === (requestRole ? 'request' : 'response') || requestRole && false)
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
                ;
                if (own(out, 'h2_trailers') && true && true && true && !synthetic)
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
                if (!['url', 'headers', 'body', 'bodyBytes', 'status', 'abort', ...(config.to === 'qx' && false && !synthetic ? ['path'] : []), ...(config.to === 'loon' ? ['h2_trailers'] : []), ...(config.to === 'surge' ? ['trailers'] : [])].includes(key)) {
                    if (config.to === 'qx')
                        delete out[key];
                    else
                        fail('unmapped completion field: ' + key);
                }
            if (target.completion.synthetic === 'flat')
                delete out.abort;
            if (target.completion.synthetic === 'flat' && !synthetic && true && own(out, 'headers') && !own(out, 'body') && !own(out, 'bodyBytes') && true) {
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
                if (target.completion.synthetic === 'flat') {
                    fail('QX synthetic response requires an echo declaration');
                    return finish(out);
                }
                return finish({ response: out });
            }
            return finish(out);
        }
        ;
        ;
        ;
        const overlay = {
            $request: request, $response: response, $done: done
        };
        return run.call(host.global, overlay);
    });
    const __rtExecute = () => __rtApplyApis(__rtConfig, __rtHost, __rtRunSource);
    if (({ "response": ["qx", "surge"] }[__rtHost.response === undefined ? 'request' : 'response'] || []).includes(__rtTarget)) {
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
