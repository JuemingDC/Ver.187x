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
    const __rtContexts = { "response": { "qx": { "apiPlan": { "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" } }, "to": "qx" }, "surge": { "apiPlan": { "target": { "responseStatus": "status", "responseTrailers": "trailers", "scriptStartTime": "epoch-seconds", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": false }, "http": { "responseTrailers": "trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "policy", "timeoutMs": 1000, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": false } }, "notification": { "root": "$notification.post", "open": "url", "media": "media-url", "action": "action", "openAction": "open-url", "stringLink": false, "delay": false }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "string" } }, "to": "surge" } } }, __rtConfig = __rtContexts[__rtHost.response === undefined ? 'request' : 'response']?.[__rtTarget];
    if (!__rtConfig)
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($argument, $response, $done, $request) {
            var DP_KEY = [0x44, 0x37, 0x43, 0x36, 0x46, 0x37, 0x31, 0x41, 0x31, 0x32, 0x31, 0x35, 0x33, 0x45, 0x45, 0x35];
            var DP_IV = [0x35, 0x35, 0x43, 0x39, 0x33, 0x30, 0x44, 0x38, 0x32, 0x37, 0x42, 0x44, 0x41, 0x42, 0x46, 0x44];
            function gfMul(a, b) { var p = 0; for (var i = 0; i < 8; i++) {
                if (b & 1)
                    p ^= a;
                var hi = a & 0x80;
                a = (a << 1) & 0xff;
                if (hi)
                    a ^= 0x1b;
                b >>= 1;
            } return p; }
            var SBOX = [], INV_SBOX = [], MUL2 = [], MUL3 = [], MUL9 = [], MUL11 = [], MUL13 = [], MUL14 = [];
            (function buildTables() {
                var inv = [0];
                for (var i = 1; i < 256; i++) {
                    for (var j = 1; j < 256; j++)
                        if (gfMul(i, j) === 1) {
                            inv[i] = j;
                            break;
                        }
                }
                function affine(x) { return (x ^ ((x << 1) | (x >> 7)) ^ ((x << 2) | (x >> 6)) ^ ((x << 3) | (x >> 5)) ^ ((x << 4) | (x >> 4)) ^ 0x63) & 0xff; }
                for (var k = 0; k < 256; k++) {
                    var s = affine(inv[k]);
                    SBOX[k] = s;
                    INV_SBOX[s] = k;
                    MUL2[k] = gfMul(k, 2);
                    MUL3[k] = gfMul(k, 3);
                    MUL9[k] = gfMul(k, 9);
                    MUL11[k] = gfMul(k, 11);
                    MUL13[k] = gfMul(k, 13);
                    MUL14[k] = gfMul(k, 14);
                }
            })();
            var RCON = [1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
            function aesExpandKey(key) {
                var w = key.slice(0, 16);
                for (var i = 4; i < 44; i++) {
                    var t = [w[(i - 1) * 4], w[(i - 1) * 4 + 1], w[(i - 1) * 4 + 2], w[(i - 1) * 4 + 3]];
                    if (i % 4 === 0)
                        t = [SBOX[t[1]] ^ RCON[i / 4 - 1], SBOX[t[2]], SBOX[t[3]], SBOX[t[0]]];
                    for (var j = 0; j < 4; j++)
                        w.push(w[(i - 4) * 4 + j] ^ t[j]);
                }
                return w;
            }
            function aesBlock(block, w, decrypt) {
                var s = block.slice(0, 16), r, c;
                function addKey(round) { for (var i = 0; i < 16; i++)
                    s[i] ^= w[round * 16 + i]; }
                function sub(inv) { for (var i = 0; i < 16; i++)
                    s[i] = inv ? INV_SBOX[s[i]] : SBOX[s[i]]; }
                function shift(inv) {
                    var o = s.slice(0, 16);
                    for (var row = 0; row < 4; row++)
                        for (var col = 0; col < 4; col++) {
                            var src = inv ? (col - row + 4) % 4 : (col + row) % 4;
                            s[col * 4 + row] = o[src * 4 + row];
                        }
                }
                function mix() {
                    for (c = 0; c < 4; c++) {
                        var a0 = s[c * 4], a1 = s[c * 4 + 1], a2 = s[c * 4 + 2], a3 = s[c * 4 + 3];
                        s[c * 4] = MUL2[a0] ^ MUL3[a1] ^ a2 ^ a3;
                        s[c * 4 + 1] = a0 ^ MUL2[a1] ^ MUL3[a2] ^ a3;
                        s[c * 4 + 2] = a0 ^ a1 ^ MUL2[a2] ^ MUL3[a3];
                        s[c * 4 + 3] = MUL3[a0] ^ a1 ^ a2 ^ MUL2[a3];
                    }
                }
                function invMix() {
                    for (c = 0; c < 4; c++) {
                        var a0 = s[c * 4], a1 = s[c * 4 + 1], a2 = s[c * 4 + 2], a3 = s[c * 4 + 3];
                        s[c * 4] = MUL14[a0] ^ MUL11[a1] ^ MUL13[a2] ^ MUL9[a3];
                        s[c * 4 + 1] = MUL9[a0] ^ MUL14[a1] ^ MUL11[a2] ^ MUL13[a3];
                        s[c * 4 + 2] = MUL13[a0] ^ MUL9[a1] ^ MUL14[a2] ^ MUL11[a3];
                        s[c * 4 + 3] = MUL11[a0] ^ MUL13[a1] ^ MUL9[a2] ^ MUL14[a3];
                    }
                }
                if (!decrypt) {
                    addKey(0);
                    for (r = 1; r < 10; r++) {
                        sub(false);
                        shift(false);
                        mix();
                        addKey(r);
                    }
                    sub(false);
                    shift(false);
                    addKey(10);
                }
                else {
                    addKey(10);
                    for (r = 9; r >= 1; r--) {
                        sub(true);
                        shift(true);
                        addKey(r);
                        invMix();
                    }
                    sub(true);
                    shift(true);
                    addKey(0);
                }
                return s;
            }
            function aesCbc(data, key, iv, decrypt) {
                var w = aesExpandKey(key), out = [], prev = iv.slice(0, 16), i, j;
                for (i = 0; i < data.length; i += 16) {
                    var blk = [];
                    for (j = 0; j < 16; j++)
                        blk[j] = data[i + j];
                    if (!decrypt) {
                        for (j = 0; j < 16; j++)
                            blk[j] ^= prev[j];
                        var enc = aesBlock(blk, w, false);
                        for (j = 0; j < 16; j++)
                            out.push(enc[j]);
                        prev = enc;
                    }
                    else {
                        var dec = aesBlock(blk, w, true);
                        for (j = 0; j < 16; j++)
                            out.push(dec[j] ^ prev[j]);
                        prev = blk;
                    }
                }
                return out;
            }
            function inflate(data) {
                var pos = 0, bitbuf = 0, bitcnt = 0, out = [];
                function bits(n) { while (bitcnt < n) {
                    bitbuf |= data[pos++] << bitcnt;
                    bitcnt += 8;
                } var v = bitbuf & ((1 << n) - 1); bitbuf >>= n; bitcnt -= n; return v; }
                function huff(lengths) {
                    var max = 0, i;
                    for (i = 0; i < lengths.length; i++)
                        if (lengths[i] > max)
                            max = lengths[i];
                    var bl = new Array(max + 1).fill(0);
                    for (i = 0; i < lengths.length; i++)
                        if (lengths[i])
                            bl[lengths[i]]++;
                    var code = 0, next = new Array(max + 1).fill(0);
                    for (i = 1; i <= max; i++) {
                        code = (code + bl[i - 1]) << 1;
                        next[i] = code;
                    }
                    var map = {};
                    for (i = 0; i < lengths.length; i++)
                        if (lengths[i]) {
                            var c = next[lengths[i]]++;
                            map[lengths[i] + ':' + c] = i;
                        }
                    return { map: map, max: max };
                }
                function decode(h) {
                    var code = 0;
                    for (var len = 1; len <= h.max; len++) {
                        code = (code << 1) | bits(1);
                        var k = len + ':' + code;
                        if (k in h.map)
                            return h.map[k];
                    }
                    throw new Error('inflate: bad code');
                }
                var LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
                var LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
                var DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
                var DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
                var last = 0;
                while (!last) {
                    last = bits(1);
                    var type = bits(2);
                    if (type === 0) {
                        bitbuf = 0;
                        bitcnt = 0;
                        var len = data[pos] | (data[pos + 1] << 8);
                        pos += 4;
                        for (var i = 0; i < len; i++)
                            out.push(data[pos++]);
                    }
                    else {
                        var lh, dh;
                        if (type === 2) {
                            var hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4;
                            var order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
                            var cl = new Array(19).fill(0);
                            for (var j = 0; j < hclen; j++)
                                cl[order[j]] = bits(3);
                            var ch = huff(cl), lens = [];
                            while (lens.length < hlit + hdist) {
                                var sym = decode(ch);
                                if (sym < 16)
                                    lens.push(sym);
                                else if (sym === 16) {
                                    var rep = 3 + bits(2), pv = lens[lens.length - 1];
                                    while (rep--)
                                        lens.push(pv);
                                }
                                else if (sym === 17) {
                                    var r2 = 3 + bits(3);
                                    while (r2--)
                                        lens.push(0);
                                }
                                else {
                                    var r3 = 11 + bits(7);
                                    while (r3--)
                                        lens.push(0);
                                }
                            }
                            lh = huff(lens.slice(0, hlit));
                            dh = huff(lens.slice(hlit));
                        }
                        else {
                            var fl = [], fd = [], q;
                            for (q = 0; q < 288; q++)
                                fl.push(q < 144 ? 8 : q < 256 ? 9 : q < 280 ? 7 : 8);
                            for (q = 0; q < 32; q++)
                                fd.push(5);
                            lh = huff(fl);
                            dh = huff(fd);
                        }
                        while (true) {
                            var s2 = decode(lh);
                            if (s2 === 256)
                                break;
                            if (s2 < 256)
                                out.push(s2);
                            else {
                                var li = s2 - 257, length = LB[li] + bits(LE[li]);
                                var ds = decode(dh), dist = DB[ds] + bits(DE[ds]);
                                for (var m = 0; m < length; m++)
                                    out.push(out[out.length - dist]);
                            }
                        }
                    }
                }
                return out;
            }
            function gunzip(data) {
                if (data[0] !== 0x1f || data[1] !== 0x8b || data[2] !== 8)
                    throw new Error('not gzip');
                var flg = data[3], pos = 10;
                if (flg & 4) {
                    var xlen = data[pos] | (data[pos + 1] << 8);
                    pos += 2 + xlen;
                }
                if (flg & 8) {
                    while (data[pos++]) { }
                }
                if (flg & 16) {
                    while (data[pos++]) { }
                }
                if (flg & 2)
                    pos += 2;
                return inflate(data.slice(pos));
            }
            var CRC_TABLE = (function () { var t = []; for (var n = 0; n < 256; n++) {
                var c = n;
                for (var k = 0; k < 8; k++)
                    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
                t[n] = c >>> 0;
            } return t; })();
            function crc32(data) { var c = 0xffffffff; for (var i = 0; i < data.length; i++)
                c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
            function gzipStored(data) {
                var out = [0x1f, 0x8b, 8, 0, 0, 0, 0, 0, 0, 3], pos = 0;
                if (data.length === 0)
                    out.push(1, 0, 0, 0xff, 0xff);
                while (pos < data.length) {
                    var chunk = Math.min(65535, data.length - pos);
                    out.push(pos + chunk >= data.length ? 1 : 0, chunk & 0xff, (chunk >> 8) & 0xff, (~chunk) & 0xff, ((~chunk) >> 8) & 0xff);
                    for (var i = 0; i < chunk; i++)
                        out.push(data[pos + i]);
                    pos += chunk;
                }
                var crc = crc32(data), sz = data.length >>> 0;
                out.push(crc & 0xff, (crc >>> 8) & 0xff, (crc >>> 16) & 0xff, (crc >>> 24) & 0xff, sz & 0xff, (sz >>> 8) & 0xff, (sz >>> 16) & 0xff, (sz >>> 24) & 0xff);
                return out;
            }
            function parseValue(buf, st) {
                var start = st.p, type = buf[st.p++], node = { type: type, start: start };
                function u16() { var v = (buf[st.p] << 8) | buf[st.p + 1]; st.p += 2; return v; }
                function u32() { var v = ((buf[st.p] << 24) | (buf[st.p + 1] << 16) | (buf[st.p + 2] << 8) | buf[st.p + 3]) >>> 0; st.p += 4; return v; }
                if (type === 0x41) {
                    node.count = u16();
                    node.children = [];
                    for (var i = 0; i < node.count; i++)
                        node.children.push(parseValue(buf, st));
                }
                else if (type === 0x42) {
                    var len = u32();
                    node.dataStart = st.p;
                    node.dataLen = len;
                    st.p += len;
                }
                else if (type === 0x44) {
                    st.p += 8;
                }
                else if (type === 0x49) {
                    st.p += 4;
                }
                else if (type === 0x4a) {
                    st.p += 8;
                }
                else if (type === 0x46 || type === 0x54 || type === 0x4e) { }
                else if (type === 0x4f || type === 0x51) {
                    node.schema = (type === 0x4f) ? u16() : u32();
                    node.fields = [];
                    while (buf[st.p] !== 0x5a) {
                        if (buf[st.p] !== 0x4d)
                            throw new Error('dpobject: field marker expected');
                        st.p++;
                        var hash = u16();
                        var val = parseValue(buf, st);
                        node.fields.push({ hash: hash, value: val });
                    }
                    st.p++;
                }
                else
                    throw new Error('dpobject: unknown type 0x' + type.toString(16));
                node.end = st.p;
                node.raw = buf.slice(node.start, node.end);
                return node;
            }
            function utf8Decode(bytes) {
                var s = '', i = 0;
                while (i < bytes.length) {
                    var b = bytes[i];
                    if (b < 0x80) {
                        s += String.fromCharCode(b);
                        i++;
                    }
                    else if (b < 0xe0) {
                        s += String.fromCharCode(((b & 0x1f) << 6) | (bytes[i + 1] & 0x3f));
                        i += 2;
                    }
                    else if (b < 0xf0) {
                        s += String.fromCharCode(((b & 0x0f) << 12) | ((bytes[i + 1] & 0x3f) << 6) | (bytes[i + 2] & 0x3f));
                        i += 3;
                    }
                    else {
                        var cp = ((b & 0x07) << 18) | ((bytes[i + 1] & 0x3f) << 12) | ((bytes[i + 2] & 0x3f) << 6) | (bytes[i + 3] & 0x3f);
                        cp -= 0x10000;
                        s += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
                        i += 4;
                    }
                }
                return s;
            }
            function utf8Encode(str) {
                var out = [];
                for (var i = 0; i < str.length; i++) {
                    var c = str.charCodeAt(i);
                    if (c < 0x80)
                        out.push(c);
                    else if (c < 0x800) {
                        out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
                    }
                    else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
                        var cp = 0x10000 + ((c - 0xd800) << 10) + (str.charCodeAt(++i) - 0xdc00);
                        out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
                    }
                    else {
                        out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
                    }
                }
                return out;
            }
            function serialize(node) {
                if (node.type === 0x42 && node.repl) {
                    var d = node.repl;
                    return [0x42, (d.length >>> 24) & 0xff, (d.length >>> 16) & 0xff, (d.length >>> 8) & 0xff, d.length & 0xff].concat(d);
                }
                if (node.type === 0x41) {
                    var out = [0x41, (node.children.length >> 8) & 0xff, node.children.length & 0xff];
                    node.children.forEach(function (ch) { out = out.concat(serialize(ch)); });
                    return out;
                }
                if (node.type === 0x4f || node.type === 0x51) {
                    var o = [node.type];
                    if (node.type === 0x4f)
                        o.push((node.schema >> 8) & 0xff, node.schema & 0xff);
                    else
                        o.push((node.schema >>> 24) & 0xff, (node.schema >>> 16) & 0xff, (node.schema >>> 8) & 0xff, node.schema & 0xff);
                    node.fields.forEach(function (f) { o.push(0x4d, (f.hash >> 8) & 0xff, f.hash & 0xff); o = o.concat(serialize(f.value)); });
                    o.push(0x5a);
                    return o;
                }
                return node.raw;
            }
            function strOf(node, buf) {
                if (!node || node.type !== 0x42)
                    return null;
                var s = '';
                for (var j = 0; j < node.dataLen; j++)
                    s += String.fromCharCode(buf[node.dataStart + j]);
                return s;
            }
            function isSeckillEntry(objNode, buf) {
                if (!objNode.fields)
                    return false;
                for (var i = 0; i < objNode.fields.length; i++) {
                    var s = strOf(objNode.fields[i].value, buf);
                    if (s && s.indexOf('pexus-seckill-benefits') !== -1)
                        return true;
                }
                return false;
            }
            function isOpIconSection(objNode, buf) {
                if (!objNode.fields)
                    return false;
                for (var i = 0; i < objNode.fields.length; i++) {
                    var s = strOf(objNode.fields[i].value, buf);
                    if (s === 'HomeOperationIconSectionNew')
                        return true;
                }
                return false;
            }
            function bizTypeOf(objNode, buf) {
                if (!objNode.fields)
                    return null;
                for (var i = 0; i < objNode.fields.length; i++) {
                    if (objNode.fields[i].hash === 0x44c3)
                        return strOf(objNode.fields[i].value, buf);
                }
                return null;
            }
            function argBool(v, def) {
                if (v === undefined || v === null || v === '')
                    return def === undefined ? false : def;
                if (typeof v === 'boolean')
                    return v;
                if (typeof v === 'number')
                    return v !== 0;
                if (typeof v === 'object') {
                    if ('value' in v)
                        return argBool(v.value, def);
                    if ('enabled' in v)
                        return argBool(v.enabled, def);
                    return def === undefined ? false : def;
                }
                var t = String(v).toLowerCase();
                if (t === 'true' || t === '1' || t === 'yes' || t === 'on')
                    return true;
                if (t === 'false' || t === '0' || t === 'no' || t === 'off')
                    return false;
                return def === undefined ? false : def;
            }
            function argAt(v, name, def) {
                if (v && typeof v === 'object' && !Array.isArray(v)) {
                    if (name in v)
                        return v[name];
                    var keys = Object.keys(v);
                    if (keys.length === 1)
                        return v[keys[0]];
                }
                return v === undefined ? def : v;
            }
            var MY_HIDE_WALLET_ROW = true;
            (function parseMyArgs() {
                var a = (typeof $argument === 'undefined') ? null : $argument;
                if (typeof a === 'string') {
                    try {
                        a = JSON.parse(a);
                    }
                    catch (e) { }
                }
                if (!a)
                    return;
                if (Array.isArray(a)) {
                    if (a.length === 1 && a[0] && typeof a[0] === 'object' && !Array.isArray(a[0])) {
                        var one = a[0];
                        if ('my_hide_wallet_row' in one)
                            MY_HIDE_WALLET_ROW = argBool(one.my_hide_wallet_row, true);
                        return;
                    }
                    MY_HIDE_WALLET_ROW = argBool(argAt(a[0], 'my_hide_wallet_row'), true);
                    return;
                }
                if (typeof a === 'object') {
                    if ('my_hide_wallet_row' in a)
                        MY_HIDE_WALLET_ROW = argBool(a.my_hide_wallet_row, true);
                }
            })();
            var HIDE_TAB = {};
            (function parseTabArgs() {
                var names = ['hide_tab_city', 'hide_tab_hottopic', 'hide_tab_nearby', 'hide_tab_follow'];
                var biz = { hide_tab_city: 'home', hide_tab_hottopic: 'hottopic', hide_tab_nearby: 'nearby_2', hide_tab_follow: 'newfollow' };
                if (typeof $argument === 'undefined' || $argument === null)
                    return;
                for (var i = 0; i < names.length; i++) {
                    var v = Array.isArray($argument) ? $argument[i] : $argument[names[i]];
                    if (argBool(v))
                        HIDE_TAB[biz[names[i]]] = 1;
                }
            })();
            function filterSceneTabs(root, dp) {
                var any = false;
                for (var k in HIDE_TAB) {
                    any = true;
                    break;
                }
                if (!any)
                    return 0;
                for (var i = 0; i < root.fields.length; i++) {
                    var f = root.fields[i];
                    if (f.hash !== 0x39b6 || f.value.type !== 0x41)
                        continue;
                    var orig = f.value.children;
                    var kept = orig.filter(function (el) { return !HIDE_TAB[bizTypeOf(el, dp)]; });
                    if (kept.length === orig.length)
                        return 0;
                    if (kept.length === 0 && orig.length > 0) {
                        var fallback = orig[0];
                        for (var j = 0; j < orig.length; j++) {
                            if (bizTypeOf(orig[j], dp) === 'home') {
                                fallback = orig[j];
                                break;
                            }
                        }
                        kept = [fallback];
                    }
                    f.value.children = kept;
                    return orig.length - kept.length;
                }
                return 0;
            }
            var PROMOTE_DROP = { mianfeishi: 1, assess: 1, mrfl: 1, activitycenter: 1 };
            var NOTE_CENTER_TITLE = '笔记达人中心';
            var MY_KEEP_ALWAYS = { '订单': 1, '收藏': 1, '待评价': 1, '最近浏览': 1 };
            var MY_KEEP_TAGS = { 'me.order': 1, 'me.favour': 1, 'me.toreview': 1, 'me.history': 1 };
            var MY_WALLET_ROW_TITLES = { '卡券': 1, '钱包': 1, '免费试': 1, '大众评审': 1 };
            var MY_WALLET_ROW_TAGS = { 'me.card': 1, 'me.wallet': 1, 'me.mianfeishi': 1, 'me.assess': 1 };
            function isKeepTool(el) {
                var t = String(el.title || '');
                var id = String(el.tagId || '');
                return !!(MY_KEEP_ALWAYS[t] || MY_KEEP_TAGS[id]);
            }
            function isWalletTool(el) {
                var t = String(el.title || '');
                var id = String(el.tagId || '');
                return !!(MY_WALLET_ROW_TITLES[t] || MY_WALLET_ROW_TAGS[id]);
            }
            function filterMyToolList(arr) {
                if (!Array.isArray(arr) || !arr.length)
                    return 0;
                var before = arr.length;
                var kept = arr.filter(function (el) {
                    if (!el || typeof el !== 'object')
                        return false;
                    if (isKeepTool(el))
                        return true;
                    if (!MY_HIDE_WALLET_ROW && isWalletTool(el))
                        return true;
                    return false;
                });
                if (kept.length !== before) {
                    arr.length = 0;
                    for (var i = 0; i < kept.length; i++)
                        arr.push(kept[i]);
                    return before - kept.length;
                }
                return 0;
            }
            function filterWalletRow(arr) {
                if (!MY_HIDE_WALLET_ROW || !Array.isArray(arr) || !arr.length)
                    return 0;
                var before = arr.length;
                var kept = arr.filter(function (el) {
                    if (!el || typeof el !== 'object')
                        return false;
                    return !isWalletTool(el);
                });
                if (kept.length !== before) {
                    arr.length = 0;
                    for (var i = 0; i < kept.length; i++)
                        arr.push(kept[i]);
                    return before - kept.length;
                }
                return 0;
            }
            function editJsonPayload(root, dp, mode) {
                for (var i = 0; i < root.fields.length; i++) {
                    var f = root.fields[i];
                    if (f.hash !== 0xef84 || f.value.type !== 0x42)
                        continue;
                    var bytes = dp.slice(f.value.dataStart, f.value.dataStart + f.value.dataLen);
                    var obj = JSON.parse(utf8Decode(bytes));
                    var changed = false;
                    if (mode === 'promote') {
                        if (obj.promotes && obj.promotes.length) {
                            var keptP = obj.promotes.filter(function (p) { return !PROMOTE_DROP[p.promoteId]; });
                            if (keptP.length !== obj.promotes.length) {
                                obj.promotes = keptP;
                                changed = true;
                            }
                        }
                    }
                    else if (mode === 'mytab') {
                        if (obj.list && obj.list.length) {
                            var keptL = obj.list.filter(function (el) { return el.title !== NOTE_CENTER_TITLE; });
                            if (keptL.length !== obj.list.length) {
                                obj.list = keptL;
                                changed = true;
                            }
                        }
                        if (filterWalletRow(obj.list))
                            changed = true;
                        if (filterWalletRow(obj.simpleList))
                            changed = true;
                        if (obj.noteList && obj.noteList.length) {
                            obj.noteList = [];
                            changed = true;
                        }
                        if (obj.hitCheckInRefactorExp) {
                            obj.hitCheckInRefactorExp = false;
                            changed = true;
                        }
                    }
                    else if (mode === 'mytabnew') {
                        if (filterMyToolList(obj.list))
                            changed = true;
                        if (filterMyToolList(obj.simpleList))
                            changed = true;
                        if (obj.noteList && obj.noteList.length) {
                            obj.noteList = [];
                            changed = true;
                        }
                        if (obj.hitCheckInRefactorExp) {
                            obj.hitCheckInRefactorExp = false;
                            changed = true;
                        }
                    }
                    else if (mode === 'life') {
                        if (obj.unveilingExtra) {
                            obj.unveilingExtra = null;
                            changed = true;
                        }
                        if (obj.levelModule) {
                            obj.levelModule = null;
                            changed = true;
                        }
                        if (obj.benefitItems && obj.benefitItems.length) {
                            obj.benefitItems = [];
                            changed = true;
                        }
                        if (obj.taskItems && obj.taskItems.length) {
                            obj.taskItems = [];
                            changed = true;
                        }
                        if (obj.cardState !== 0) {
                            obj.cardState = 0;
                            changed = true;
                        }
                    }
                    else if (mode === 'user') {
                        if ('checkInCount' in obj) {
                            delete obj.checkInCount;
                            changed = true;
                        }
                        if ('score' in obj) {
                            delete obj.score;
                            changed = true;
                        }
                        if (obj.userGrade !== null) {
                            obj.userGrade = null;
                            changed = true;
                        }
                        if (obj.userLevel !== null) {
                            obj.userLevel = null;
                            changed = true;
                        }
                    }
                    if (changed) {
                        f.value.repl = utf8Encode(JSON.stringify(obj));
                        return 1;
                    }
                    return 0;
                }
                return 0;
            }
            (function main() {
                try {
                    var body = $response.body;
                    if (!body || body.length === 0 || body.length % 16 !== 0) {
                        $done({});
                        return;
                    }
                    var cipher = [];
                    for (var i = 0; i < body.length; i++)
                        cipher.push(body[i]);
                    var plain = aesCbc(cipher, DP_KEY, DP_IV, true);
                    var dp = gunzip(plain);
                    var st = { p: 0 };
                    var root = parseValue(dp, st);
                    var removed = 0;
                    var url = ($request && $request.url) || '';
                    if (url.indexOf('getmytabelements') !== -1) {
                        try {
                            console.log('DP_ARG ' + JSON.stringify($argument));
                        }
                        catch (e) { }
                        console.log('DP_MY wallet=' + MY_HIDE_WALLET_ROW + ' checkin=always');
                    }
                    if (root.fields && url.indexOf('mytablifeartistcard') !== -1) {
                        removed = editJsonPayload(root, dp, 'life');
                    }
                    else if (root.fields && url.indexOf('mytabfeedpromote') !== -1) {
                        removed = editJsonPayload(root, dp, 'promote');
                    }
                    else if (root.fields && url.indexOf('getmytabelementsv2') !== -1) {
                        removed = editJsonPayload(root, dp, 'mytab');
                    }
                    else if (root.fields && url.indexOf('getmytabelements') !== -1) {
                        removed = editJsonPayload(root, dp, 'mytabnew');
                    }
                    else if (root.fields && url.indexOf('/mapi/user.bin') !== -1) {
                        removed = editJsonPayload(root, dp, 'user');
                    }
                    else if (root.fields && url.indexOf('operationcomponents') !== -1) {
                        for (var oi = 0; oi < root.fields.length; oi++) {
                            var of = root.fields[oi];
                            if (of.hash !== 0x430 || of.value.type !== 0x41)
                                continue;
                            var ob = of.value.children;
                            var obefore = ob.length;
                            of.value.children = ob.filter(function (el) {
                                if (!el || !el.fields)
                                    return false;
                                for (var fi = 0; fi < el.fields.length; fi++) {
                                    var ff = el.fields[fi];
                                    if (ff.hash === 0xe34a && ff.value.type === 0x42) {
                                        if (strOf(ff.value, dp) === 'HomePageSideBarSection')
                                            return false;
                                    }
                                }
                                return true;
                            });
                            removed = obefore - of.value.children.length;
                        }
                    }
                    else if (root.fields && url.indexOf('indexmodules') !== -1) {
                        for (var ai = 0; ai < root.fields.length; ai++) {
                            var af = root.fields[ai];
                            if (af.hash === 0x95f4 && af.value.type === 0x41) {
                                var before = af.value.children.length;
                                af.value.children = af.value.children.filter(function (el) { return !isOpIconSection(el, dp); });
                                removed = before - af.value.children.length;
                            }
                        }
                    }
                    else if (root.fields) {
                        var kept = [];
                        for (var fi = 0; fi < root.fields.length; fi++) {
                            var fld = root.fields[fi];
                            if (fld.hash === 0x5708 && (fld.value.type === 0x4f || fld.value.type === 0x51) && isSeckillEntry(fld.value, dp)) {
                                removed++;
                                continue;
                            }
                            kept.push(fld);
                        }
                        if (removed)
                            root.fields = kept;
                        if (url.indexOf('homeframe') !== -1)
                            removed += filterSceneTabs(root, dp);
                    }
                    if (!removed) {
                        $done({});
                        return;
                    }
                    var newDp = serialize(root);
                    var gz = gzipStored(newDp);
                    while (gz.length % 16 !== 0)
                        gz.push(0);
                    var enc = aesCbc(gz, DP_KEY, DP_IV, false);
                    $done({ body: new Uint8Array(enc) });
                }
                catch (e) {
                    $done({});
                }
            })();
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$argument") ? __rtScope["$argument"] : (typeof $argument === 'undefined' ? undefined : $argument), Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done), Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request));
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
                if (data !== undefined && (true)) {
                    const body = bytes(data);
                    result.body = config.to === 'qx' && false && true && ("response" === (requestRole ? 'request' : 'response') || requestRole && false)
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
        ;
        const overlay = {
            $request: request, $response: response, $done: done,
            $argument: argument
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
