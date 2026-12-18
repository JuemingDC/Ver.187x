/* SPDX-License-Identifier: GPL-3.0-only; ScriptHub derivative. */
if (typeof $response === 'undefined' || $response?.statusCode !== 200) {
    $done({});
}
else {
    (function () {
        const __rtHost = { request: typeof $request === 'undefined' ? undefined : $request, codecs: (function (legacy, native = {}) {
                let legacyProvider;
                const text = value => {
                    if (typeof value === 'symbol')
                        throw new TypeError('Cannot convert a Symbol to a string');
                    return String(value);
                };
                const dictionary = value => {
                    if (value === undefined || value === null)
                        return {};
                    if (typeof value !== 'object' && typeof value !== 'function')
                        throw new TypeError('Options must be an object');
                    return value;
                };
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
                const scalar = (s, index) => {
                    let cp = s.charCodeAt(index), read = 1;
                    if (cp >= 0xd800 && cp <= 0xdbff) {
                        const low = s.charCodeAt(index + 1);
                        if (low >= 0xdc00 && low <= 0xdfff) {
                            cp = 0x10000 + ((cp - 0xd800) << 10) + (low - 0xdc00);
                            read = 2;
                        }
                        else
                            cp = 0xfffd;
                    }
                    else if (cp >= 0xdc00 && cp <= 0xdfff)
                        cp = 0xfffd;
                    return { cp, read };
                };
                const sequence = cp => cp <= 0x7f ? [cp] : cp <= 0x7ff ? [0xc0 | (cp >> 6), 0x80 | (cp & 63)] : cp <= 0xffff ? [0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63)] : [0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63)];
                const encoderInstances = new WeakSet();
                const encoderBrand = value => {
                    if (!encoderInstances.has(value))
                        throw new TypeError('Illegal TextEncoder receiver');
                };
                class TextEncoder {
                    constructor() { encoderInstances.add(this); }
                    get encoding() { encoderBrand(this); return 'utf-8'; }
                    encode(input = undefined) {
                        encoderBrand(this);
                        const s = input === undefined ? '' : text(input), out = [];
                        for (let i = 0; i < s.length;) {
                            const point = scalar(s, i);
                            out.push(...sequence(point.cp));
                            i += point.read;
                        }
                        return new Uint8Array(out);
                    }
                    encodeInto(input, destination) {
                        encoderBrand(this);
                        if (arguments.length < 2)
                            throw new TypeError('Two arguments required');
                        const s = text(input);
                        if (typedName.call(destination) !== 'Uint8Array')
                            throw new TypeError('Uint8Array destination required');
                        const capacity = typedLength.call(destination);
                        let read = 0, written = 0;
                        while (read < s.length) {
                            const point = scalar(s, read), bytes = sequence(point.cp);
                            if (written + bytes.length > capacity)
                                break;
                            setBytes.call(destination, bytes, written);
                            written += bytes.length;
                            read += point.read;
                        }
                        return { read, written };
                    }
                }
                const decoders = new WeakMap(), decoderState = value => {
                    const state = decoders.get(value);
                    if (!state)
                        throw new TypeError('Illegal TextDecoder receiver');
                    return state;
                };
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
                        const emit = cp => {
                            if (!state.bom) {
                                state.bom = true;
                                if (cp === 0xfeff && !state.ignoreBOM)
                                    return;
                            }
                            out.push(cp <= 0xffff ? String.fromCharCode(cp) : String.fromCharCode(0xd800 + ((cp - 0x10000) >> 10), 0xdc00 + ((cp - 0x10000) & 1023)));
                        };
                        const error = () => {
                            reset(state);
                            if (state.fatal)
                                throw new TypeError('Invalid UTF-8 data');
                            emit(0xfffd);
                        };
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
                function atob(value) {
                    if (!arguments.length)
                        throw new TypeError('One argument required');
                    let s = text(value).replace(/[\t\n\f\r ]/g, '');
                    if (s.length % 4 === 0)
                        s = s.replace(/==?$/, '');
                    if (s.length % 4 === 1 || /[^A-Za-z0-9+/]/.test(s))
                        invalid();
                    let bits = 0, buffer = 0, out = '';
                    for (let i = 0; i < s.length; i++) {
                        buffer = (buffer << 6) | alphabet.indexOf(s[i]);
                        bits += 6;
                        if (bits >= 8) {
                            bits -= 8;
                            out += String.fromCharCode((buffer >> bits) & 255);
                        }
                    }
                    return out;
                }
                function btoa(value) {
                    if (!arguments.length)
                        throw new TypeError('One argument required');
                    const s = text(value);
                    let out = '';
                    for (let i = 0; i < s.length; i += 3) {
                        const a = s.charCodeAt(i), b = s.charCodeAt(i + 1), c = s.charCodeAt(i + 2);
                        if (a > 255 || b > 255 || c > 255)
                            invalid();
                        const word = (a << 16) | ((b || 0) << 8) | (c || 0);
                        out += alphabet[(word >>> 18) & 63] + alphabet[(word >>> 12) & 63] + (i + 1 < s.length ? alphabet[(word >>> 6) & 63] : '=') + (i + 2 < s.length ? alphabet[word & 63] : '=');
                    }
                    return out;
                }
                return { TextEncoder, TextDecoder, atob, btoa };
            })((undefined), { TextDecoder: typeof TextDecoder === 'undefined' ? undefined : TextDecoder }), response: typeof $response === 'undefined' ? undefined : $response, done: $done, environment: typeof $environment === 'undefined' ? undefined : $environment, prefs: typeof $prefs === 'undefined' ? undefined : $prefs, aes: (function () {
                var __rtProvider = (() => {
                    var $ = Object.defineProperty;
                    var Ct = Object.getOwnPropertyDescriptor;
                    var It = Object.getOwnPropertyNames;
                    var _t = Object.prototype.hasOwnProperty;
                    var Ot = (t, e, n) => e in t ? $(t, e, { enumerable: !0, configurable: !0, writable: !0, value: n }) : t[e] = n;
                    var kt = (t, e) => {
                        for (var n in e)
                            $(t, n, { get: e[n], enumerable: !0 });
                    }, Kt = (t, e, n, o) => {
                        if (e && typeof e == "object" || typeof e == "function")
                            for (let r of It(e))
                                !_t.call(t, r) && r !== n && $(t, r, { get: () => e[r], enumerable: !(o = Ct(e, r)) || o.enumerable });
                        return t;
                    };
                    var zt = t => Kt($({}, "__esModule", { value: !0 }), t);
                    var C = (t, e, n) => Ot(t, typeof e != "symbol" ? e + "" : e, n);
                    var Gt = {};
                    kt(Gt, { cbc: () => St, ctr: () => Et, ecb: () => Tt, gcm: () => vt });
                    function tt(t) { return t instanceof Uint8Array || ArrayBuffer.isView(t) && t.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in t && t.BYTES_PER_ELEMENT === 1; }
                    var W = t => t ? `"${t}" ` : "";
                    function Mt(t, e = "") {
                        if (typeof t != "boolean")
                            throw new TypeError(W(e) + "expected boolean, got type=" + typeof t);
                        return t;
                    }
                    function H(t, e = "") {
                        if (typeof t != "number")
                            throw new TypeError(W(e) + "expected number, got " + typeof t);
                        if (!Number.isSafeInteger(t) || t < 0)
                            throw new RangeError(W(e) + "expected integer >= 0, got " + t);
                        return t;
                    }
                    function A(t, e, n = "") {
                        if (tt(t) && (e === void 0 || t.length === e))
                            return t;
                        e !== void 0 && H(e, "length");
                        let o = tt(t), r = e !== void 0 ? ` of length ${e}` : "", c = o ? `length=${t.length}` : `type=${typeof t}`, u = W(n) + "expected Uint8Array" + r + ", got " + c;
                        throw o ? new RangeError(u) : new TypeError(u);
                    }
                    function q(t, e = !0) {
                        if (t.destroyed)
                            throw new Error("hash was destroyed");
                        if (e && t.finished)
                            throw new Error("digest() was already called");
                    }
                    function Nt(t, e) {
                        A(t, void 0, "output");
                        let n = e.outputLen;
                        if (!(t.length >= n))
                            throw new RangeError('"output" expected length >= ' + n);
                    }
                    function et(t, e) {
                        if (Nt(t, e), !I(t))
                            throw new Error("invalid output, must be aligned");
                    }
                    function nt(t) { return new Uint8Array(t.buffer, t.byteOffset, t.byteLength); }
                    function m(t) { return new Uint32Array(t.buffer, t.byteOffset, Math.floor(t.byteLength / 4)); }
                    function L(...t) {
                        for (let e = 0; e < t.length; e++)
                            t[e].fill(0);
                    }
                    function M(t) { return new DataView(t.buffer, t.byteOffset, t.byteLength); }
                    var _ = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
                    function ot(t) { return t << 24 & 4278190080 | t << 8 & 16711680 | t >>> 8 & 65280 | t >>> 24 & 255; }
                    var b = _ ? t => t : t => ot(t) >>> 0;
                    function Rt(t) {
                        for (let e = 0; e < t.length; e++)
                            t[e] = ot(t[e]);
                        return t;
                    }
                    var U = _ ? t => t : Rt;
                    function lt(t, e) { return !t.byteLength || !e.byteLength ? !1 : t.buffer === e.buffer && t.byteOffset < e.byteOffset + e.byteLength && e.byteOffset < t.byteOffset + t.byteLength; }
                    function Y(t, e) {
                        if (lt(t, e) && t.byteOffset < e.byteOffset)
                            throw new Error("complex overlap of input and output is not supported");
                    }
                    function at(t, e) {
                        if (t = A(t), e = A(e), t.length !== e.length)
                            return !1;
                        let n = 0;
                        for (let o = 0; o < t.length; o++)
                            n |= t[o] ^ e[o];
                        return n === 0;
                    }
                    function rt(t, e, n) { let o = e, r = n || (() => []), c = (f, s) => o(s, ...r(f)).update(f).digest(), u = o(new Uint8Array(t), ...r(new Uint8Array(0))); return c.outputLen = u.outputLen, c.blockLen = u.blockLen, c.create = (f, ...s) => o(f, ...s), c; }
                    var P = (t, e) => {
                        function n(o, ...r) {
                            if (A(o, void 0, "key"), t.nonceLength !== void 0) {
                                let l = r[0];
                                A(l, t.varSizeNonce ? void 0 : t.nonceLength, "nonce");
                            }
                            let c = t.tagLength, u = t.nonceLength !== void 0 ? 1 : 0;
                            if (!t.withAAD) {
                                for (let l = u; l < r.length; l++)
                                    if (tt(r[l]))
                                        throw new Error("AAD not supported");
                            }
                            t.withAAD && r[u] !== void 0 && A(r[u], void 0, "AAD");
                            let f = e(o, ...r), s = (l, a) => {
                                if (a !== void 0) {
                                    if (l !== 2)
                                        throw new Error("cipher output not supported");
                                    A(a, void 0, "output");
                                }
                            }, i = !1;
                            return { encrypt(l, a) {
                                    if (i)
                                        throw new Error("cannot encrypt() twice with same key + nonce");
                                    return i = !0, A(l, void 0, "data"), s(f.encrypt.length, a), f.encrypt(l, a);
                                }, decrypt(l, a) {
                                    if (A(l, void 0, "data"), c && l.length < c)
                                        throw new Error('"ciphertext" expected length >= tagLength=' + c);
                                    return s(f.decrypt.length, a), f.decrypt(l, a);
                                } };
                        }
                        return Object.assign(n, t), n;
                    };
                    function j(t, e, n = !0) {
                        if (e === void 0)
                            return new Uint8Array(t);
                        if (A(e, t, "output"), n && !I(e))
                            throw new Error("invalid output, must be aligned");
                        return e;
                    }
                    function gt(t, e, n) { H(t), H(e), Mt(n); let o = new Uint8Array(16), r = M(o); return r.setBigUint64(0, BigInt(e), n), r.setBigUint64(8, BigInt(t), n), o; }
                    function I(t) { return t.byteOffset % 4 === 0; }
                    function v(t) { return Uint8Array.from(A(t)); }
                    var z = 16, pt = new Uint8Array(16), D = m(pt), Pt = 225, jt = (t, e, n, o) => { let r = o & 1; return { s3: n << 31 | o >>> 1, s2: e << 31 | n >>> 1, s1: t << 31 | e >>> 1, s0: t >>> 1 ^ Pt << 24 & -(r & 1) }; }, Z = t => (t >>> 0 & 255) << 24 | (t >>> 8 & 255) << 16 | (t >>> 16 & 255) << 8 | t >>> 24 & 255 | 0;
                    var Dt = t => t > 64 * 1024 ? 8 : t > 1024 ? 4 : 2, st = class {
                        constructor(e, n) {
                            C(this, "blockLen", z);
                            C(this, "outputLen", z);
                            C(this, "s0", 0);
                            C(this, "s1", 0);
                            C(this, "s2", 0);
                            C(this, "s3", 0);
                            C(this, "finished", !1);
                            C(this, "destroyed", !1);
                            C(this, "t");
                            C(this, "W");
                            C(this, "windowSize");
                            A(e, 16, "key"), e = v(e);
                            let o = M(e), r = o.getUint32(0, !1), c = o.getUint32(4, !1), u = o.getUint32(8, !1), f = o.getUint32(12, !1), s = [];
                            for (let g = 0; g < 128; g++)
                                s.push({ s0: Z(r), s1: Z(c), s2: Z(u), s3: Z(f) }), { s0: r, s1: c, s2: u, s3: f } = jt(r, c, u, f);
                            let i = Dt(n || 1024);
                            if (![1, 2, 4, 8].includes(i))
                                throw new Error("ghash: invalid window size, expected 2, 4 or 8");
                            this.W = i;
                            let l = 128 / i, a = this.windowSize = 2 ** i, p = [];
                            for (let g = 0; g < l; g++)
                                for (let w = 0; w < a; w++) {
                                    let y = 0, d = 0, E = 0, B = 0;
                                    for (let x = 0; x < i; x++) {
                                        if (!(w >>> i - x - 1 & 1))
                                            continue;
                                        let { s0: R, s1: J, s2: Q, s3: X } = s[i * g + x];
                                        y ^= R, d ^= J, E ^= Q, B ^= X;
                                    }
                                    p.push({ s0: y, s1: d, s2: E, s3: B });
                                }
                            this.t = p;
                        }
                        _updateBlock(e, n, o, r) {
                            e ^= this.s0, n ^= this.s1, o ^= this.s2, r ^= this.s3;
                            let { W: c, t: u, windowSize: f } = this, s = 0, i = 0, h = 0, l = 0, a = (1 << c) - 1, p = 0;
                            for (let g of [e, n, o, r])
                                for (let w = 0; w < 4; w++) {
                                    let y = g >>> 8 * w & 255;
                                    for (let d = 8 / c - 1; d >= 0; d--) {
                                        let E = y >>> c * d & a, { s0: B, s1: x, s2: S, s3: R } = u[p * f + E];
                                        s ^= B, i ^= x, h ^= S, l ^= R, p += 1;
                                    }
                                }
                            this.s0 = s, this.s1 = i, this.s2 = h, this.s3 = l;
                        }
                        update(e) {
                            q(this), A(e), e = v(e);
                            let n = m(e), o = Math.floor(e.length / z), r = e.length % z;
                            for (let c = 0; c < o; c++)
                                this._updateBlock(b(n[c * 4 + 0]), b(n[c * 4 + 1]), b(n[c * 4 + 2]), b(n[c * 4 + 3]));
                            return r && (pt.set(e.subarray(o * z)), this._updateBlock(b(D[0]), b(D[1]), b(D[2]), b(D[3])), L(D)), this;
                        }
                        destroy() {
                            this.destroyed = !0;
                            let { t: e } = this;
                            for (let n of e)
                                n.s0 = 0, n.s1 = 0, n.s2 = 0, n.s3 = 0;
                        }
                        digestInto(e) { q(this), et(e, this), this.finished = !0; let { s0: n, s1: o, s2: r, s3: c } = this, u = m(e); u[0] = n, u[1] = o, u[2] = r, u[3] = c, _ || U(u.subarray(0, z / 4)); }
                        digest() { let e = new Uint8Array(z); return this.digestInto(e), this.destroy(), e; }
                    };
                    var ct = rt(16, (t, e) => new st(t, e), t => [t.length]);
                    var T = 16, yt = 4, G = new Uint8Array(T);
                    var Vt = 283;
                    function $t(t) {
                        if (![16, 24, 32].includes(t.length))
                            throw new Error('"aes key" expected Uint8Array of length 16/24/32, got length=' + t.length);
                    }
                    function ut(t) { return t << 1 ^ Vt & -(t >> 7); }
                    function N(t, e) {
                        let n = 0;
                        for (; e > 0; e >>= 1)
                            n ^= t & -(e & 1), t = ut(t);
                        return n;
                    }
                    var ft = (() => {
                        let t = new Uint8Array(256);
                        for (let n = 0, o = 1; n < 256; n++, o ^= ut(o))
                            t[n] = o;
                        let e = new Uint8Array(256);
                        e[0] = 99;
                        for (let n = 0; n < 255; n++) {
                            let o = t[255 - n];
                            o |= o << 8, e[t[n]] = (o ^ o >> 4 ^ o >> 5 ^ o >> 6 ^ o >> 7 ^ 99) & 255;
                        }
                        return L(t), e;
                    })(), Wt = ft.map((t, e) => ft.indexOf(e)), Ht = t => t << 24 | t >>> 8, it = t => t << 8 | t >>> 24;
                    function wt(t, e) {
                        if (t.length !== 256)
                            throw new Error("wrong sbox length");
                        let n = new Uint32Array(256).map((i, h) => e(t[h])), o = n.map(it), r = o.map(it), c = r.map(it), u = new Uint32Array(256 * 256), f = new Uint32Array(256 * 256), s = new Uint16Array(256 * 256);
                        for (let i = 0; i < 256; i++)
                            for (let h = 0; h < 256; h++) {
                                let l = i * 256 + h;
                                u[l] = n[i] ^ o[h], f[l] = r[i] ^ c[h], s[l] = t[i] << 8 | t[h];
                            }
                        return { sbox: t, sbox2: s, T0: n, T1: o, T2: r, T3: c, T01: u, T23: f };
                    }
                    var ht = wt(ft, t => N(t, 3) << 24 | t << 16 | t << 8 | N(t, 2)), dt = wt(Wt, t => N(t, 11) << 24 | N(t, 13) << 16 | N(t, 9) << 8 | N(t, 14)), qt = (() => {
                        let t = new Uint8Array(16);
                        for (let e = 0, n = 1; e < 16; e++, n = ut(n))
                            t[e] = n;
                        return t;
                    })();
                    function V(t) {
                        A(t);
                        let e = t.length;
                        $t(t);
                        let { sbox2: n } = ht, o = [];
                        (!_ || !I(t)) && o.push(t = v(t));
                        let r = U(m(t)), c = r.length, u = s => O(n, s, s, s, s), f = new Uint32Array(e + 28);
                        f.set(r);
                        for (let s = c; s < f.length; s++) {
                            let i = f[s - 1];
                            s % c === 0 ? i = u(Ht(i)) ^ qt[s / c - 1] : c > 6 && s % c === 4 && (i = u(i)), f[s] = f[s - c] ^ i;
                        }
                        return L(...o), f;
                    }
                    function bt(t) {
                        let e = V(t), n = e.slice(), o = e.length, { sbox2: r } = ht, { T0: c, T1: u, T2: f, T3: s } = dt;
                        for (let i = 0; i < o; i += 4)
                            for (let h = 0; h < 4; h++)
                                n[i + h] = e[o - i - 4 + h];
                        L(e);
                        for (let i = 4; i < o - 4; i++) {
                            let h = n[i], l = O(r, h, h, h, h);
                            n[i] = c[l & 255] ^ u[l >>> 8 & 255] ^ f[l >>> 16 & 255] ^ s[l >>> 24];
                        }
                        return n;
                    }
                    function k(t, e, n, o, r, c) { return t[n << 8 & 65280 | o >>> 8 & 255] ^ e[r >>> 8 & 65280 | c >>> 24 & 255]; }
                    function O(t, e, n, o, r) { return t[e & 255 | n & 65280] | t[o >>> 16 & 255 | r >>> 16 & 65280] << 16; }
                    function K(t, e, n, o, r) {
                        let { sbox2: c, T01: u, T23: f } = ht, s = 0;
                        e ^= t[s++], n ^= t[s++], o ^= t[s++], r ^= t[s++];
                        let i = t.length / 4 - 2;
                        for (let g = 0; g < i; g++) {
                            let w = t[s++] ^ k(u, f, e, n, o, r), y = t[s++] ^ k(u, f, n, o, r, e), d = t[s++] ^ k(u, f, o, r, e, n), E = t[s++] ^ k(u, f, r, e, n, o);
                            e = w, n = y, o = d, r = E;
                        }
                        let h = t[s++] ^ O(c, e, n, o, r), l = t[s++] ^ O(c, n, o, r, e), a = t[s++] ^ O(c, o, r, e, n), p = t[s++] ^ O(c, r, e, n, o);
                        return { s0: h, s1: l, s2: a, s3: p };
                    }
                    function xt(t, e, n, o, r) {
                        let { sbox2: c, T01: u, T23: f } = dt, s = 0;
                        e ^= t[s++], n ^= t[s++], o ^= t[s++], r ^= t[s++];
                        let i = t.length / 4 - 2;
                        for (let g = 0; g < i; g++) {
                            let w = t[s++] ^ k(u, f, e, r, o, n), y = t[s++] ^ k(u, f, n, e, r, o), d = t[s++] ^ k(u, f, o, n, e, r), E = t[s++] ^ k(u, f, r, o, n, e);
                            e = w, n = y, o = d, r = E;
                        }
                        let h = t[s++] ^ O(c, e, r, o, n), l = t[s++] ^ O(c, n, e, r, o), a = t[s++] ^ O(c, o, n, e, r), p = t[s++] ^ O(c, r, o, n, e);
                        return { s0: h, s1: l, s2: a, s3: p };
                    }
                    function Yt(t, e, n, o) {
                        A(e, T, "nonce"), A(n);
                        let r = n.length;
                        o = j(r, o), Y(n, o);
                        let c = e, u = m(c), f = m(n), s = m(o);
                        for (let h = 0; h + 4 <= f.length; h += 4) {
                            let { s0: l, s1: a, s2: p, s3: g } = K(t, b(u[0]), b(u[1]), b(u[2]), b(u[3]));
                            s[h + 0] = f[h + 0] ^ b(l), s[h + 1] = f[h + 1] ^ b(a), s[h + 2] = f[h + 2] ^ b(p), s[h + 3] = f[h + 3] ^ b(g);
                            for (let w = T - 1, y = 1; w >= 0; w--)
                                y = y + c[w] | 0, c[w] = y & 255, y >>>= 8;
                        }
                        let i = T * Math.floor(f.length / yt);
                        if (i < r) {
                            let { s0: h, s1: l, s2: a, s3: p } = K(t, b(u[0]), b(u[1]), b(u[2]), b(u[3])), g = new Uint32Array([h, l, a, p]);
                            U(g);
                            let w = nt(g);
                            for (let y = i, d = 0; y < r; y++, d++)
                                o[y] = n[y] ^ w[d];
                            L(g);
                        }
                        return o;
                    }
                    function F(t, e, n, o, r) {
                        A(n, T, "nonce"), A(o), r = j(o.length, r);
                        let c = n, u = m(c), f = M(c), s = m(o), i = m(r), h = e ? 0 : 12, l = o.length, a = f.getUint32(h, e);
                        for (let g = 0; g + 4 <= s.length; g += 4) {
                            let { s0: w, s1: y, s2: d, s3: E } = K(t, b(u[0]), b(u[1]), b(u[2]), b(u[3]));
                            i[g + 0] = s[g + 0] ^ b(w), i[g + 1] = s[g + 1] ^ b(y), i[g + 2] = s[g + 2] ^ b(d), i[g + 3] = s[g + 3] ^ b(E), a = a + 1 >>> 0, f.setUint32(h, a, e);
                        }
                        let p = T * Math.floor(s.length / yt);
                        if (p < l) {
                            let { s0: g, s1: w, s2: y, s3: d } = K(t, b(u[0]), b(u[1]), b(u[2]), b(u[3])), E = new Uint32Array([g, w, y, d]);
                            U(E);
                            let B = nt(E);
                            for (let x = p, S = 0; x < l; x++, S++)
                                r[x] = o[x] ^ B[S];
                            L(E);
                        }
                        return r;
                    }
                    var Et = P({ blockSize: 16, nonceLength: 16 }, function (e, n) {
                        function o(r, c) {
                            if (A(r), c !== void 0 && (A(c), !I(c)))
                                throw new Error("unaligned destination");
                            let u = V(e), f = v(n), s = [u, f];
                            I(r) || s.push(r = v(r));
                            let i = Yt(u, f, r, c);
                            return L(...s), i;
                        }
                        return { encrypt: (r, c) => o(r, c), decrypt: (r, c) => o(r, c) };
                    });
                    function At(t, e) {
                        if (A(t), t.length % T !== 0)
                            throw new Error("ciphertext must be multiple of " + T);
                        e !== void 0 && (j(t.length, e), Y(t, e));
                    }
                    function mt(t, e, n) {
                        A(t);
                        let o = t.length, r = o % T;
                        if (!e && r !== 0)
                            throw new Error("plaintext must be multiple of " + T);
                        if (e) {
                            let c = T - r;
                            c || (c = T), o = o + c;
                        }
                        return n !== void 0 && (j(o, n), Y(t, n)), o;
                    }
                    function Lt(t, e, n) { n === void 0 && (n = new Uint8Array(e)), (!_ || !I(t)) && (t = v(t)); let o = m(n); return { b: t, o, out: n }; }
                    function Ut(t, e) {
                        if (!e)
                            return t;
                        let n = t.length;
                        if (n === 0)
                            throw new Error("pkcs7: empty ciphertext not allowed");
                        let o = t[n - 1], r = 1;
                        r &= o - 1 >>> 31 ^ 1, r &= 16 - o >>> 31 ^ 1;
                        for (let c = 0; c < 16; c++) {
                            let u = c - o >>> 31, f = (t[n - 1 - c] ^ o) === 0 ? 1 : 0;
                            r &= f | u ^ 1;
                        }
                        if (!r)
                            throw new Error("aes: bad decrypt");
                        return t.subarray(0, n - o);
                    }
                    function Bt(t) {
                        let e = new Uint8Array(16), n = m(e);
                        e.set(t);
                        let o = T - t.length;
                        for (let r = T - o; r < T; r++)
                            e[r] = o;
                        return n;
                    }
                    var Tt = P({ blockSize: 16 }, function (e, n = {}) {
                        let o = !n.disablePadding;
                        return { encrypt(r, c) {
                                let u = mt(r, o, c), f = V(e), { b: s, o: i, out: h } = Lt(r, u, c), l = m(s);
                                U(l);
                                let a = 0;
                                for (; a + 4 <= l.length;) {
                                    let { s0: p, s1: g, s2: w, s3: y } = K(f, l[a + 0], l[a + 1], l[a + 2], l[a + 3]);
                                    i[a++] = p, i[a++] = g, i[a++] = w, i[a++] = y;
                                }
                                if (o) {
                                    let p = Bt(r.subarray(a * 4));
                                    U(p);
                                    let { s0: g, s1: w, s2: y, s3: d } = K(f, p[0], p[1], p[2], p[3]);
                                    i[a++] = g, i[a++] = w, i[a++] = y, i[a++] = d, L(p);
                                }
                                return U(i), L(f), s !== r && L(s), h;
                            }, decrypt(r, c) {
                                At(r, c);
                                let u = bt(e);
                                c === void 0 && (c = new Uint8Array(r.length));
                                let f = [u];
                                (!_ || !I(r)) && f.push(r = v(r));
                                let s = m(r), i = m(c);
                                U(s);
                                for (let h = 0; h + 4 <= s.length;) {
                                    let { s0: l, s1: a, s2: p, s3: g } = xt(u, s[h + 0], s[h + 1], s[h + 2], s[h + 3]);
                                    i[h++] = l, i[h++] = a, i[h++] = p, i[h++] = g;
                                }
                                return U(i), L(...f), Ut(c, o);
                            } };
                    }), St = P({ blockSize: 16, nonceLength: 16 }, function (e, n, o = {}) {
                        let r = !o.disablePadding;
                        return { encrypt(c, u) {
                                let f = mt(c, r, u), s = V(e), { b: i, o: h, out: l } = Lt(c, f, u), a = m(i);
                                U(a);
                                let p = n, g = [s];
                                (!_ || !I(p)) && g.push(p = v(p));
                                let w = m(p);
                                U(w);
                                let y = w[0], d = w[1], E = w[2], B = w[3], x = 0;
                                for (; x + 4 <= a.length;)
                                    y ^= a[x + 0], d ^= a[x + 1], E ^= a[x + 2], B ^= a[x + 3], { s0: y, s1: d, s2: E, s3: B } = K(s, y, d, E, B), h[x++] = y, h[x++] = d, h[x++] = E, h[x++] = B;
                                if (r) {
                                    let S = Bt(c.subarray(x * 4));
                                    U(S), y ^= S[0], d ^= S[1], E ^= S[2], B ^= S[3], { s0: y, s1: d, s2: E, s3: B } = K(s, y, d, E, B), h[x++] = y, h[x++] = d, h[x++] = E, h[x++] = B, L(S);
                                }
                                return U(h), L(...g), i !== c && L(i), l;
                            }, decrypt(c, u) {
                                At(c, u);
                                let f = bt(e);
                                u === void 0 && (u = new Uint8Array(c.length));
                                let s = n, i = [f];
                                (!_ || !I(s)) && i.push(s = v(s));
                                let h = m(s);
                                U(h), (!_ || !I(c)) && i.push(c = v(c));
                                let l = m(c), a = m(u);
                                U(l);
                                let p = h[0], g = h[1], w = h[2], y = h[3];
                                for (let d = 0; d + 4 <= l.length;) {
                                    let E = p, B = g, x = w, S = y;
                                    p = l[d + 0], g = l[d + 1], w = l[d + 2], y = l[d + 3];
                                    let { s0: R, s1: J, s2: Q, s3: X } = xt(f, p, g, w, y);
                                    a[d++] = R ^ E, a[d++] = J ^ B, a[d++] = Q ^ x, a[d++] = X ^ S;
                                }
                                return U(a), L(...i), Ut(u, r);
                            } };
                    });
                    function Zt(t, e, n, o, r) { let c = r ? r.length : 0, u = t.create(n, o.length + c); r && u.update(r); let f = gt(8 * o.length, 8 * c, e); u.update(o), u.update(f); let s = u.digest(); return L(f), s; }
                    var vt = P({ blockSize: 16, nonceLength: 12, tagLength: 16, withAAD: !0, varSizeNonce: !0 }, function (e, n, o) {
                        if (n.length < 8)
                            throw new Error("aes/gcm: invalid nonce length");
                        let r = 16;
                        function c(f, s, i) {
                            let h = Zt(ct, !1, f, i, o);
                            for (let l = 0; l < s.length; l++)
                                h[l] ^= s[l];
                            return h;
                        }
                        function u() {
                            let f = V(e), s = G.slice(), i = G.slice();
                            if (F(f, !1, i, i, s), n.length === 12)
                                i.set(n);
                            else {
                                let l = G.slice();
                                M(l).setBigUint64(8, BigInt(n.length * 8), !1);
                                let p = ct.create(s).update(n).update(l);
                                p.digestInto(i), p.destroy();
                            }
                            let h = F(f, !1, i, G);
                            return { xk: f, authKey: s, counter: i, tagMask: h };
                        }
                        return { encrypt(f) { let { xk: s, authKey: i, counter: h, tagMask: l } = u(), a = new Uint8Array(f.length + r), p = [s, i, h, l]; I(f) || p.push(f = v(f)), F(s, !1, h, f, a.subarray(0, f.length)); let g = c(i, l, a.subarray(0, a.length - r)); return p.push(g), a.set(g, f.length), L(...p), a; }, decrypt(f) {
                                let { xk: s, authKey: i, counter: h, tagMask: l } = u(), a = [s, i, l, h];
                                I(f) || a.push(f = v(f));
                                let p = f.subarray(0, -r), g = f.subarray(-r), w = c(i, l, p);
                                if (a.push(w), !at(w, g))
                                    throw L(...a), new Error("aes-gcm: invalid tag");
                                let y = F(s, !1, h, p);
                                return L(...a), y;
                            } };
                    });
                    return zt(Gt);
                })();
                ;
                return __rtProvider;
            }), global: globalThis };
        if ((__rtHost.response === undefined ? 'request' : 'response') !== "response")
            throw new Error('Unregistered HTTP source/target declaration');
        const __rtConfig = { "apiPlan": { "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" } } };
        const __rtRunSource = (0, function (__rtScope) {
            return (function ($response, $done, $crypto, $request) {
                (() => {
                    const CMCC_AES_KEY = "RYV0hCV1lV25KYVJ";
                    const CMCC_AES_IV = "VjFSQ1ZtVkQxRTlQ";
                    const utf8Encode = (text) => {
                        const bytes = [];
                        for (let i = 0; i < text.length; i++) {
                            let code = text.charCodeAt(i);
                            if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length) {
                                const low = text.charCodeAt(i + 1);
                                if (low >= 0xdc00 && low <= 0xdfff) {
                                    code = 0x10000 + ((code - 0xd800) << 10) + (low - 0xdc00);
                                    i++;
                                }
                            }
                            if (code < 0x80)
                                bytes.push(code);
                            else if (code < 0x800)
                                bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
                            else if (code < 0x10000)
                                bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
                            else
                                bytes.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 0x3f), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
                        }
                        return bytes;
                    };
                    const utf8Decode = (bytes) => {
                        let text = "";
                        for (let i = 0; i < bytes.length;) {
                            const first = bytes[i++];
                            let code;
                            if (first < 0x80)
                                code = first;
                            else if ((first & 0xe0) === 0xc0)
                                code = ((first & 0x1f) << 6) | (bytes[i++] & 0x3f);
                            else if ((first & 0xf0) === 0xe0)
                                code = ((first & 0x0f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f);
                            else
                                code =
                                    ((first & 0x07) << 18) |
                                        ((bytes[i++] & 0x3f) << 12) |
                                        ((bytes[i++] & 0x3f) << 6) |
                                        (bytes[i++] & 0x3f);
                            if (code <= 0xffff)
                                text += String.fromCharCode(code);
                            else {
                                code -= 0x10000;
                                text += String.fromCharCode(0xd800 | (code >> 10), 0xdc00 | (code & 0x3ff));
                            }
                        }
                        return text;
                    };
                    const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
                    const B64_REV = {};
                    for (let i = 0; i < 64; i++)
                        B64_REV[B64[i]] = i;
                    const base64Decode = (text) => {
                        const clean = String(text).replace(/\s+/g, "");
                        if (!clean || clean.length % 4 !== 0)
                            throw new Error("base64");
                        const bytes = [];
                        for (let i = 0; i < clean.length; i += 4) {
                            const c = [0, 1, 2, 3].map((j) => (clean[i + j] === "=" ? 0 : B64_REV[clean[i + j]]));
                            if (c.some((v) => v === undefined))
                                throw new Error("base64");
                            const value = (c[0] << 18) | (c[1] << 12) | (c[2] << 6) | c[3];
                            bytes.push((value >> 16) & 0xff);
                            if (clean[i + 2] !== "=")
                                bytes.push((value >> 8) & 0xff);
                            if (clean[i + 3] !== "=")
                                bytes.push(value & 0xff);
                        }
                        return bytes;
                    };
                    const base64Encode = (bytes) => {
                        let text = "";
                        for (let i = 0; i < bytes.length; i += 3) {
                            const a = bytes[i];
                            const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
                            const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
                            const value = (a << 16) | (b << 8) | c;
                            text += B64[(value >> 18) & 0x3f] + B64[(value >> 12) & 0x3f];
                            text += i + 1 < bytes.length ? B64[(value >> 6) & 0x3f] : "=";
                            text += i + 2 < bytes.length ? B64[value & 0x3f] : "=";
                        }
                        return text;
                    };
                    const md5 = (text) => {
                        const bytes = utf8Encode(text);
                        const bitLength = bytes.length * 8;
                        bytes.push(0x80);
                        while (bytes.length % 64 !== 56)
                            bytes.push(0);
                        const low = bitLength >>> 0;
                        const high = Math.floor(bitLength / 0x100000000) >>> 0;
                        for (let i = 0; i < 4; i++)
                            bytes.push((low >>> (8 * i)) & 0xff);
                        for (let i = 0; i < 4; i++)
                            bytes.push((high >>> (8 * i)) & 0xff);
                        const shifts = [
                            7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
                            5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
                            4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
                            6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
                        ];
                        let a0 = 0x67452301;
                        let b0 = 0xefcdab89;
                        let c0 = 0x98badcfe;
                        let d0 = 0x10325476;
                        for (let offset = 0; offset < bytes.length; offset += 64) {
                            const words = [];
                            for (let i = 0; i < 16; i++) {
                                const at = offset + i * 4;
                                words[i] =
                                    (bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16) | (bytes[at + 3] << 24)) >>> 0;
                            }
                            let a = a0;
                            let b = b0;
                            let c = c0;
                            let d = d0;
                            for (let i = 0; i < 64; i++) {
                                let f;
                                let g;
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
                                const k = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
                                const sum = (a + (f >>> 0) + k + words[g]) >>> 0;
                                const rotated = ((sum << shifts[i]) | (sum >>> (32 - shifts[i]))) >>> 0;
                                const oldD = d;
                                d = c;
                                c = b;
                                b = (b + rotated) >>> 0;
                                a = oldD;
                            }
                            a0 = (a0 + a) >>> 0;
                            b0 = (b0 + b) >>> 0;
                            c0 = (c0 + c) >>> 0;
                            d0 = (d0 + d) >>> 0;
                        }
                        const hex = (value) => {
                            let out = "";
                            for (let i = 0; i < 4; i++)
                                out += ("0" + ((value >>> (8 * i)) & 0xff).toString(16)).slice(-2);
                            return out;
                        };
                        return hex(a0) + hex(b0) + hex(c0) + hex(d0);
                    };
                    const headerValue = (headers, wanted) => {
                        if (!headers)
                            return undefined;
                        for (const name of Object.keys(headers)) {
                            if (name.toLowerCase() === wanted)
                                return headers[name];
                        }
                        return undefined;
                    };
                    try {
                        if (typeof $response !== "object" ||
                            Number($response.status) !== 200 ||
                            typeof $response.body !== "string" ||
                            !$response.body) {
                            $done({});
                            return;
                        }
                        const cipherText = $response.body.replace(/\s+/g, "");
                        const plainText = utf8Decode($crypto.aes.decrypt(new Uint8Array(base64Decode(cipherText)), {
                            mode: "cbc",
                            key: new Uint8Array(utf8Encode(CMCC_AES_KEY)),
                            iv: new Uint8Array(utf8Encode(CMCC_AES_IV)),
                            padding: "pkcs7",
                        }));
                        const payload = JSON.parse(plainText);
                        const rsp = payload && payload.rspBody;
                        if (!rsp || typeof rsp !== "object") {
                            $done({});
                            return;
                        }
                        let changed = false;
                        const clearFields = (obj, fields) => {
                            if (!obj || typeof obj !== "object")
                                return;
                            for (const field of fields) {
                                if (obj[field] !== undefined && obj[field] !== null && obj[field] !== "") {
                                    obj[field] = "";
                                    changed = true;
                                }
                            }
                        };
                        const setField = (obj, field, value) => {
                            if (obj && typeof obj === "object" && obj[field] !== undefined && String(obj[field]) !== value) {
                                obj[field] = value;
                                changed = true;
                            }
                        };
                        clearFields(rsp, ["startImgurl", "actionUrl", "marketId", "videoUrl", "videoMarketId"]);
                        setField(rsp, "sdkAdWaitTime", "0");
                        const info = rsp.startImgInfo;
                        if (info && typeof info === "object") {
                            clearFields(info, [
                                "startImgurl",
                                "actionUrl",
                                "marketId",
                                "videoUrl",
                                "videoActionUrl",
                                "videoMarketId",
                                "jumpText",
                                "videoJumpText",
                                "markTittle",
                            ]);
                            setField(info, "showSeconds", "0");
                            clearFields(info.elementMap, [
                                "mobileImage",
                                "ipadImage",
                                "vLinkUrl",
                                "activityJumpText",
                                "activityName",
                                "vSubject",
                            ]);
                        }
                        if (!changed) {
                            $done({});
                            return;
                        }
                        const body = base64Encode($crypto.aes.encrypt(new Uint8Array(utf8Encode(JSON.stringify(payload))), {
                            mode: "cbc",
                            key: new Uint8Array(utf8Encode(CMCC_AES_KEY)),
                            iv: new Uint8Array(utf8Encode(CMCC_AES_IV)),
                            padding: "pkcs7",
                        }).ciphertext);
                        const headers = {};
                        for (const name of Object.keys($response.headers || {})) {
                            const lower = name.toLowerCase();
                            if (lower === "content-length" || lower === "content-encoding")
                                continue;
                            headers[name] = $response.headers[name];
                        }
                        const nonce = headerValue($request && $request.headers, "x-nonce");
                        if (nonce !== undefined && nonce !== null && nonce !== "") {
                            let tokenName = "r-token";
                            for (const name of Object.keys(headers)) {
                                if (name.toLowerCase() === "r-token")
                                    tokenName = name;
                            }
                            headers[tokenName] = md5(String(nonce) + "+" + body);
                        }
                        $done({ body, headers });
                    }
                    catch (e) {
                        $done({});
                    }
                })();
            }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done), Object.prototype.hasOwnProperty.call(__rtScope, "$crypto") ? __rtScope["$crypto"] : (typeof $crypto === 'undefined' ? undefined : $crypto), Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request));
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
            overlay.$crypto = (function (host, config) {
                ;
                let provider;
                const proto = Object.getPrototypeOf(Uint8Array.prototype), get = name => Object.getOwnPropertyDescriptor(proto, name).get, tag = Object.getOwnPropertyDescriptor(proto, Symbol.toStringTag).get;
                const view = (value, name) => {
                    if (tag.call(value) !== 'Uint8Array')
                        throw new TypeError(name + ' requires Uint8Array');
                    return new Uint8Array(get('buffer').call(value), get('byteOffset').call(value), get('byteLength').call(value));
                };
                const invalid = message => { throw new TypeError('Loon AES: ' + message); };
                const run = (method, value, options) => {
                    const data = view(value, 'data');
                    if (!options || typeof options !== 'object')
                        invalid('options required');
                    const rawMode = options.mode;
                    if (typeof rawMode !== 'string')
                        invalid('mode must be String');
                    const mode = rawMode.toLowerCase();
                    if (!['ecb', 'cbc', 'ctr', 'gcm'].includes(mode))
                        invalid('unknown mode');
                    const key = view(options.key, 'key');
                    if (![16, 24, 32].includes(key.length))
                        invalid('key length must be 16, 24 or 32');
                    const rawIV = options.iv;
                    let iv;
                    if (mode === 'ecb') {
                        if (rawIV !== undefined)
                            invalid('ECB forbids IV');
                    }
                    else {
                        iv = view(rawIV, 'iv');
                        if (iv.length !== (mode === 'gcm' ? 12 : 16))
                            invalid('invalid IV length');
                    }
                    const rawPadding = options.padding;
                    let disablePadding = false;
                    if (mode === 'ecb' || mode === 'cbc') {
                        if (rawPadding !== undefined && typeof rawPadding !== 'string')
                            invalid('padding must be String');
                        const padding = rawPadding === undefined ? 'pkcs7' : rawPadding.toLowerCase();
                        if (!['pkcs7', 'none'].includes(padding))
                            invalid('unknown padding');
                        disablePadding = padding === 'none';
                        if (disablePadding && data.length % 16)
                            invalid('unpadded data must be block aligned');
                    }
                    else if (rawPadding !== undefined)
                        invalid('mode does not use padding');
                    const rawAAD = options.aad, rawTag = options.tag;
                    let aad, tagBytes;
                    if (mode === 'gcm') {
                        if (rawAAD !== undefined)
                            aad = view(rawAAD, 'aad');
                        if (method === 'decrypt') {
                            tagBytes = view(rawTag, 'tag');
                            if (tagBytes.length !== 16)
                                invalid('GCM tag length must be 16');
                        }
                        else if (rawTag !== undefined)
                            invalid('encrypt does not accept tag');
                    }
                    else if (rawAAD !== undefined || rawTag !== undefined)
                        invalid('mode does not use AAD/tag');
                    try {
                        if (!provider)
                            provider = host.aes();
                        const cipher = mode === 'ecb' ? provider.ecb(key, { disablePadding }) : mode === 'cbc' ? provider.cbc(key, iv, { disablePadding }) : mode === 'ctr' ? provider.ctr(key, iv) : provider.gcm(key, iv, aad);
                        let input = data;
                        if (tagBytes) {
                            input = new Uint8Array(data.length + 16);
                            input.set(data);
                            input.set(tagBytes, data.length);
                        }
                        const result = cipher[method](input);
                        if (method === 'decrypt')
                            return result;
                        if (mode === 'gcm')
                            return { ciphertext: result.slice(0, -16), tag: result.slice(-16) };
                        return { ciphertext: result };
                    }
                    catch (cause) {
                        const error = new Error('AES ' + method + ' failed');
                        error.code = method === 'encrypt' ? 'ENCRYPTION_FAILED' : 'DECRYPTION_FAILED';
                        error.cause = cause;
                        throw error;
                    }
                };
                return { aes: { encrypt: (data, options) => run('encrypt', data, options), decrypt: (data, options) => run('decrypt', data, options) } };
            })(host, config);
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
}
