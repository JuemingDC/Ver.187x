/* SPDX-License-Identifier: GPL-3.0-only; ScriptHub derivative. */
(function () {
    const __rtTarget = "surge";
    const __rtHost = { request: typeof $request === 'undefined' ? undefined : $request, response: typeof $response === 'undefined' ? undefined : $response, done: $done, codecs: (function (legacy, native = {}) {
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
        })((function () {
            const Object = new Proxy(globalThis.Object, { get: (target, key) => key === 'hasOwn' ? (target.hasOwn || ((value, property) => globalThis.Object.prototype.hasOwnProperty.call(value, property))) : Reflect.get(target, key) });
            var __rtProvider = (() => { var o2 = Object.create; var BA = Object.defineProperty; var w2 = Object.getOwnPropertyDescriptor; var g2 = Object.getOwnPropertyNames; var n2 = Object.getPrototypeOf, _2 = Object.prototype.hasOwnProperty; var YA = A => { throw TypeError(A); }; var RA = (A, B) => () => (B || A((B = { exports: {} }).exports, B), B.exports), OA = (A, B) => { for (var e in B)
                BA(A, e, { get: B[e], enumerable: !0 }); }, SA = (A, B, e, Q) => { if (B && typeof B == "object" || typeof B == "function")
                for (let t of g2(B))
                    !_2.call(A, t) && t !== e && BA(A, t, { get: () => B[t], enumerable: !(Q = w2(B, t)) || Q.enumerable }); return A; }; var r2 = (A, B, e) => (e = A != null ? o2(n2(A)) : {}, SA(B || !A || !A.__esModule ? BA(e, "default", { value: A, enumerable: !0 }) : e, A)), s2 = A => SA(BA({}, "__esModule", { value: !0 }), A); var _A = (A, B, e) => B.has(A) || YA("Cannot " + e); var u = (A, B, e) => (_A(A, B, "read from private field"), e ? e.call(A) : B.get(A)), L = (A, B, e) => B.has(A) ? YA("Cannot add the same private member more than once") : B instanceof WeakSet ? B.add(A) : B.set(A, e), v = (A, B, e, Q) => (_A(A, B, "write to private field"), Q ? Q.call(A, e) : B.set(A, e), e), jA = (A, B, e) => (_A(A, B, "access private method"), e); var u1 = RA((T3, O2) => { O2.exports = { $C: [6, 1040, 1, -21, 26, 20], $c: [6, 1072, 1, 27, 26, -28], $1: [17, 913, 7, 1], $2: [17, 945, 7, 1], $3: ["AAEJAwf7Bw_3DwfEAQsDB_sLD_cPD9QO-A4H3RL0EgklAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"], $4: [1, 9490, 1, -2, 1, 8, 1, -2, 1, -4, 1, -2, 1, -8, 1, -2, 2, 16, 2, 1, 2, 3, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1], $5: ["Bv7FA_74_tr-Ev4mAP8AAAAAAAAAAA"], $6: ["$5", 1, 9661, 1, -2], $7: [2, 12541, 2, -98, 1, -156, 1, 7897, 3, -7897, 1, 244], $8: ["E9UxzELB4htgpd4feI7ZJNwBAQEfAf8B_wH_Af8B_wH_Af8B_wEAAAD_"], $9: [1, 26142, 4, 2, 1, 1, 4, 2, 1, 1, 1, 1], $j: ["ipErP1Ps8XWWMAFJ4rgaAwI1HDv3D_k4cuHcHicp0VFf43EZOCAtKIYJGRokBhxNIB4qMI3tHlWG0gtGG_5HAI0TWEcHAQVAFZtpbqgTMYcTOjErvTAqSgAWUBIyTyZ-JwRT9krRHiX4Z3qSTmo8MH-xFCXNJO8FQPEBuGAlBhEMOhMaPFSWbUBCikNUq4NJTTraLApjAfFoHCnoaimC5yYVIij5CTwiyhSCyCw_DwEgXCVj9FfpAM2rPLIMZfFgRQsMDO407TAD_gQzJhVhbRIZAfwKcC5ocSwVFbV-Cwr_8ssh9gIq1PnvAAABAAAAAAAAAAABAP8BAAAAAAAAAQAAAAABAAAAAAEAAAAAAACnWgAAAAECAAAAAKMAXgABAAAAAAAAAgAa5gABAAAAAQCdYwAAAAACAAAAAAEAAAAAAf8BAAAAAQABAQAAAQEAAAAAAAAAAACUbAAAAAAAAZJuAAH_AQAAkm-RbwABAAAAAAAAAQEAAAAAAQAAAAAAAAAAAQAAAAABAAABAAAAAAEAAAAAiXcAAQABh3kAAAAAAAH_AQAAAAAAAAEAAQAAAACEfdsmAAAAAQ", 3, 32999, "lIZ_NRU0zrJ-KhNa6DV79Fl84mAcRy5Ra54FEbOQbwDl7RwkQS0WIELTXCtwAx1jrKtUAEF2R-4RsvwGDgD1ACAJ-S8F-xEK9-ctP88Abu8B9latCvJR-9ks9eAd5G3mTCEXGTgTAklJTHMRgwcHCQEBAwENxAD7BHGvigKY_BwhCURv-sHrt3mBfwEAgIABf4MAAAAAAQEAe4kAAAAAAQABAAB1i3UAjgACAAAAAABwkAEAAQABAG2UbACWAGqXAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAABomAAAAQD_aJn_AQAAAAAAAAABAAABZAGcAAEAAAAAAAABAGIAn2GfAQAAAQAAAAABAQBdpAA"], jis0208: [3, 12288, "DAHsHgAD4ZkAF4tnlaRb_wAxzwAAADEA0P8B_wAA", "$7", "Ffr-LCHGNsn-8gACAOoACgAlAR0BIADfAAAj3SEAAAAAAN8AMQDPAAAA", 10, -53078, "CwGjJR8lQrsBRwC2FQ39b4EAz-Ee2wAj_QIDFYb_AAEAAP8j3QAjAAAABADaIAAB3gAAAAAAAAAAAQ", "$6", "O9Z__QABfyAQ8QAAAA8", 0, 11, 1, -3596, -2, 2, 122, 2, -6, 1, -90, 1, -2, 0, 8, 2, -3, "4u8BKwL_IgABAA", 0, 11, "IIRs7wRZ8BcAriLfF_UAIgAB_wAAAAAAAAAAAAAA", 0, 7, "KwQ-_fy1AJQh_wYAAPoA4A", 0, 4, 1, 9528, 0, 15, 10, 55584, 0, 7, 26, 7, 0, 6, 26, 6, 0, 4, 83, -53018, 0, 11, 86, 13, 0, 8, "$1", 0, 8, "$2", 0, 38, "$C", 0, 15, "$c", 0, 13, "$3", 0, 438, 20, -3223, 10, -788, 0, 1, "ScoNKsoO2zIaBbUY_Ace8DMAAAAAAAAAAAAAAAAAAAA", 3, 96, 2, -17, 1, 52, 1, -36, 0, 8, "e6EB9rZTM_0A8RLu", 5, 4482, 2, -120, "OUT-_tUOyQLiCIp6_p918wAyAQAA7wAAAAAAAAAAAAAAAA", 0, 190, "nHnsO4BaDM0rUqYzWTZDx3g_Tp2Tec8pNKp4bVvPh4gX0StTjbB-xcGVJEJPq6hEnCwH1S9govG0lCCKsUHTSlSeUiTAWQ850g4tEPCwlfn1YqMRLkwj_hoZ3Pj4SDQNL1oP55NH7QQlhuxdVoFoKfHrGPwgqcO8dbKyTrmmXLzU1HlArtIQM7o1MWyF5bxpBIzE-B764FqIJ9se2IsdE29BMYBKylR5hUR7acF0WsXI-r9NUp3K0zQ2GlvfPS_8jNY1lNXhtdz05IhGag-v6vegffC_JaMXCtdm52PRLE4ZBbH0Ku-1FBmVZrdWyjB9SikpKHJ345JLdn49Z89rOSMoR-Gp10DBBE3B9U7I-mt_MO8-ac1tQb1oByRJxvjbOe4vU5ECDlPMV5z_YlEZLN09ixo0ELM7MMlbzj90A3zODdeC-4K2R7AuN5iX6bXw1PxMyc8ATIQKUzZWURIq0ntOy8mJtDPPJLwkHkmlMWbuKa_OzPniK3NivCCXBBwxN80OE56Pu6ULQpYGKXtDWhyGboGmQxQDynStamfKJ_Ohf8dMuazINxQY3tjMQf0Qwm1U7x_yjBPcou9sQR-1T0IDqAxiKsuRTMG6y3txTSFLnAo8q_ia0JRRZQHIGpz_vNGIm8JUUMQrLUP8gpIIklBrTWXwtWFRwLM7HdVo-aeoAxe2TVemLXc1tREsgUm4bXVkESvrBC9wlIpyN1kR42eAc1-JoukNOAY51qsaCKSzTQIA7gQwda56hF3MXWvA1l1VEuQgHLE58XUAKgEIDAJFqOkdVwKV7E9T69KxghPGMEMeYrYnfX4Z9kw7jX7uErLf2Zf_TWDc2K5UnL5S_MgWAQmkokNRyftccz2sqAtp9k8G8-DsSN_9-ZRY4BqFKI9nkCgThCG4gPtSMg7ZvKDFECHwAPBBCIcxAtLQUta9UEyxH6I7gjpaApYcdCgVGZ6XYzzYp0-OWdkf2-_i5O1C7D4WuypDZ_XGLbdF-n6pDFMugeVaCZKc4Y3I75ARBNq9ZMpbE8eq9HTzeUTzyPlV_bzYl33Wkoy5exAMaaZ5-ensPw5dOGBOj5-rgP16OgD08FwU_QfmyyYcBdIYzWra1zJp_DIiMhlEm0gt_HrHUNrWCDFVAQ-AChYcYDn5SkDOk8ZAsHizdTOTyj7FbZRU5NKgJBJFUmPtqwGiOpon-RS5hlnNqvvNvKeot5M-Yh9PSxDMIeiJ9FmR7w6yQjbocXHEZqDr3M0y4KeexiVzWZsNXkf2MndF3WQz01i0eDxodgcMndmOTUVIcFaDifbgcsiUXPS441ObNZR0SbiUEEYgoavkR5HIwycZNhKN5w9PKf1b7ZhkYe1Asunr4I7RywwsUIvfcKynFrc3RozuJ75FdbmkE5K2jimudqnQ-4bjWHPqEu1XnJeb_t9J_mVEur358PcP3_01UPy0KKtF6ScsUg0qtMQYkzUDdzYgEXZf8KLHCvwlYdgU7y9yG7BQwgaiTbhA3qnvgn4W7HjRJrapCbEuj0jSzv2UXRftBTmX2uT1hrcrtGDfkYGow-jT74pqY_010c_Y7Reso1jidNo_GCi4Fntiudxux0GascLlWF72TTw3rkN7xJKUiLByU9nzmS6ZrA8S_DONCnYKhBoxcLUrHeO6ARkgWdUjjvX7UXrFbMlXwqa1UESlEYvQbOIgWlic2TAphjY44sbjQYIZaaLNmRXMkxF-3zYiUEdAmxufhbZHALAvmRsAxI5_Ume9Qiak-13q5VBVfXhQCAEIaQVVjw4EVrDqjwQgSAcjfBWGy4BO4-lAXzlbo2OK7zCVkVw_tL0TlSscFx7tfMXBF5mD-3H9FTg_2F1ll1UVjDhi9O1xvO9UuUVnEMIJ7h-IVmYi-nP4dVuJ_KjTURi8C9mK4ICaoqzceEGFZT6HTK_L-v-PcO-WqimyBkFxdh4OIhC7up0Jt6k4WZC0biFIooKLVdYpVI_REbsHds5lQmEGMQUyktrPq1GoPYX1fR0VMNGUcavwraXoLjSqVH0jTKFsrLvil5kMgSDyN1F0vwYvhPe0ca49im57Yln_8Muht3x9SV3Ry5xVlFU86z2LlTyPbvocQl4TxkggaGIglHvRu4jxLk2zLSxvXdGgHWzHXyaC_jXj8SqeNrP9MRzPXRp9BFYBU_5cfrX-f0eIt4gjwiwGJb7GjVYVJqBDYO1N2LjFD2gmu3sRGw_p6S8Xz6NfDppL78zE5w4TTz7JqpBrKYT1vMf2RGHSF6Kw0iv72RXMhmu3hmsEyrdD30yUEp4CQwp5Qw9F4OzWj0pibXMf6oNjKrL3EaB9VZoq6Mrw7e-wVLYsRy1bUP8HDDYEYL6s40kr8EDSRTTOTDL0IIg8Oa4Q8f5cDVu5xsvs1BpcwE_0cogerV9e3ENnknlRPwG6EIGIBMnFh-N2bujpNIGPXMBK6kkU5ZMlU4UjLG0VkpxXckvYqKOqXuzEpkbcfrT2ggvDEqTcRg4DvG9XUUSEv2kgHE2SIDVIPR6QelDj5_85xD79SByobabciuLfkZwgckT16sSxdnG9MJxAPj-nsUZH6Kviao2f6jD5jDT__d_Y0PigDRjNWqnbdYJ3F0knbCiEld6QRgZ81Ga6413OpHSqNdZyiZJ-j5ZNZ-g3xuqon1Yz8r0rQWOTjJ8leF1jofF-ylLBJCFUszEExMRZYw0m6E_XFG_7eFSd_0dRIDIPQwP-PWCUMNiXQ9F4IvcAlivTWIqEntEK_YOavjIFein1QcjzCwlctgKn9Ac29QuY9n-UMQ4PTjFaJjdXG-jc6Vsk7RnAVV2WiLIVq_TZg9RZ9leeJc3m0T11RTpa4cecrnRJIdAWUU9y3wh-A3kur9PYGM6374XljfEcvK4MjkK_U86xhIm5hcKAhR4o1Kq4TpDFBhlJ7zWL8uQMT5Ui2e9qW_f9ES43_kbPGbTEF1OIf-1uI7_rmPLt8Ji5Ou2JrmVkAkEFNfRyAfqyFgCgTWbxQuUUjxXkVrPARc7An3gqxA4K9intHFIlXyuyVUOQ3orXd-8lgg0qJWTtvg_5Zj1m7Oq8vxoBoqjcTSsAeetyqjsm1FwD9DWWLzHkQ_fl--JG8qstBQ0Bw958LyxgpG_YUFzThKyOTCFRYXg2U6ajiJzj9SqDr3Rtrch0rh3K34X_7CNl7_UMBFDJqVA_k6ofz7iRK2cTphbKB0o6ZdtamHlfAC_G_8fvKUn-wkNFjacnafy6t0IIfRhRVNHct185m8eB6Y1-biE9YhaZKHM0OD7wyatTGlQ81JbWulv_yiIPlrlhFkvRF435xZRQfX9rdMi5PX8g0Rl4cQlf16svOdIYURPBsDctnLPBtKMecak51AxA6hdTUv45bBq11npRyQsXOPiy1FjfFQ8XH1srKvV44lHryPNdlJoAZXRmtAG_joj9V4syvrPtC-q9hksJgTL-35_c3eR5SwfXzuXkon5rZg_tbXIzGu97RvgUU1MKSDzk8HF_GOi_UUdaHarnX7YaraEWGVUthkLzkPODDrhI_j17Szmpc5iMZ2-Q0BegW_VyZ4d79Sx1V72o4IHaez_Wv2SBmPWwFHOcBR4WQjGeZlR0gF1WZR37l1a8ofSKp4ZZyJy6pLX-sJiaSvYh2JwD2dci4VMy0IwkqQD5HoTCsUZjzsiHctC0erXQnM4ZIv4hH8YabY0yqt2Thtp1SH-3n-haF4xzEqBQ8Fcvw8Q0PWxLirojRdssBgPas-bhX3mB5VXoWV18XuwR6hWVEvtDglHEI7dabE8RJvNVsCi3VpYpJytGqiGq5zpiImpuyodiqVKlooI1WWz-MwRitEF4s0fA4FeVLoVRVCv5CGGViZZggj4TjMpDzaKLJPkGgUSSJfS1en40CBUsY7U4LEKBjIg5EmQX1aRSmfATfMyCniXwBqajVl7k-FlCyc5Rpv53WlWml30YvU4HBTy-DQL2N_T_9-YDC_cf_hnN7w79-f4tEuUAHscaDNMDBQMCLQLQ5wEAAAEGAwABAgQBAAUDBwUABAQAAwQEAwUAw_sACSkQ6NYKFiLqCf8atQIBAAIDBjnVEwURAAABvf8IFQ8QB71K3dQqCe3o_xYaF736GgchwfhCBu0WugIGBAcAAgQAAQcCBB7qBgII2wgBI8crAgjU6v4GAQECAwIDAAkDAQEAAAILBAADCwILuw0HCdwIAAYAAwMFAQAIDAoUAAG-EBfOCwUg5wrcAQQNDgwdtwX7AQAAAAMBAwMBAQAe7QEABAEEAwYAAQEHAAEAAAAEA8w2AwEH78kNBhADDAEEBgoDALUBOs0CAAYBAQAAAQEAAzbLAgUDBQEHBQUOAfbFAQf7BwIECAQLDAQCCQfTLO3REB8MwAT-CgQCBAADCAUCDwAEAgEFAQHEAQ0vAMsY7wD-NNPjAwsCCwEAFgUGv063FgEt0ekpCg0Cw0fLGwH41jDy2gECCvcAAAv4AwECAAADAAIBAAACAgIBAAMAAQMAAAUBAQEDAQEBAgABAgEGAQIEBAEAAAEBAunMBggBFgMB5SMOCQIAALcABAIBAQICAAECAAEEBP4AAgEAAvQNAQAJBOIfA-IqAQIBAQEJAgGzAgEIAgcAAgcHAwQGCAMB2CAUvQABEwIg7u83tQgmBQq-AAABBAEHBAEFAgUAAAQEBgABAv8B6A3hCQEFAAELGAQDBd0KIrMAAAEAAQEp1wACAAAAAgMEAwABAAADAgUCBgAFCQEBAwsDBAIBtAMLCgPzCgMK9RTUAgUGNtIGAAkFAAICBQEFAQIEAsM-vAIDAB8BBAsMCwAAuBAlzyXWCzUGuBwnywAHF_Ir-Ov3JebsFuorvwIxBfUPAsM18dYBAv8EAhzkAgYAAQEAAAIBAQECBgcFAgEAAQEEAAMEAAEDCgXlDQy3EAILJ9LoGwEDCwMLAt3nAgAAAQEAAwIBAgQDAAEBBgEIAAEFAAX6CQkCAQICAwMCAgSzAgALAQ8ABQAKBQgADLgCAwECAwICAQEDAwIHBAoM-AADAwQDBQQCB68AAQQBAAYFAAEIAgoEEgABBr1NswEAAQABAAEAAAEAAQABAgACAgAAAgAAAQAAAAEBAQEAAQIBAAABAQABAwEAAQAHAQICAgEAAAADAAAAAQABAQUAAwEABAEB5hoDAQIBAQO1AAEBBAoNHQMPswECAiQXDAHV_BL06gE62B3cLbYIAQECBgEFAAIABQgIBRmzAQQCCAAACgUIBBIJ9c8HBe0AARbtBAECBAMBBQMDAiHhBgAB7BgGBQcHvAUQGA3FBj_CERfUCfohJbIDAhACAQATAQIW1TPg2P4BCQcCAAMEGhHgJcgwCNvw6AIDCQQEAQMJAgIGAwgFAQUIzAEF4wABAAMBAAIBAgEAAAIBAgABAQMC9goAAAIEAAEHBgADAQADAQAIAQAAAAACAAoC0-MBAAIKAAYCAwUD_gYCAQMBBwABAwvdMsEsEt0UzTu4BQQCAQEFDgEGF88q9tUXG9op-QTPCwcq2AwIBAMLAwL2CsACCgsJAh8AAu_ZBAHuBQgHBQQHAQcHDAQIuAIBBwgHExq__QEHAQHyEgELDAAEAQECAQIEAQIDAQEBAAX7vQECAgwDBQUCBQsTAcEGAhIMBf7cGeA3B8ANChEDCBe4DgYEAgIBAQcH4DMBB7kBEAQACPAfAucfAAXIAQYFAQEyBLoBAQEAAAEBAAEDAAEBAQAAAAIAAAEDAAABAAMAAAABAQIAAgEBAAMAAAQCAQEAAAEBAQEDAwEBAwACAAAAAgAFAQEBAgG3AAAAAwEFAQADAwIEAwAGBQMFCgcGAsMBQcoHAgYNAgIHD-8IzfMAAAYFAQAEAgICAQIBBAAIAAICAAQEAQMEAQQBAQEGtwAEBgAEGeclCQUHAeQPDvnF_T3EAwcFCQQHBQMJCAECAAPeJsMACAImCc0EAhoV_vLn9ffzIgXx6wEABwYBAgMAAQACAAMDBAMBBgTYMAEBAAAGAQYAzhUHFcgCAgMBARADAgIDCwEAAeraEAEB_ijwAQ8M5wUFxwMCAAgBAAEFAAIEAAQBAPoIAgD0FQECAQECAQADBQIBAwACAAMGtwMaAuAoBQP72gIEBwMAAwkDAAQAAAMBAAkEDPoPsQIBAP0FAwEZ6QH3DQADAAAAAQEB9wwABgLdJwEEAgEAAwMAAQABAwUDAAMEA7YICSAECAO_AQIBDQMEBx8Dvw0w2RjWNckS-AABCAMpvgsAEx7LAwEHAgUb5y0DAbUJAyXcAgEBAQEEBgISAQEGBAQABgj9swUGIhYHBdEC4wIGBwAACgMFFgrbG_nONc0A_EH_yijcHRXZJOYqziDEBQMBCwECBgIBAgcDAQIDAAYECcMCBwYBBAEKFcYn4AgBBgYJBQUCBgkJ4voFAQkM6QEJ1x3XAA0EAwQBBRoCAgcBB9EGAw8CCMIDAAQGAwAAAQAAAAICAwEIAwMCCQEABgMAAwAFAwMEthET8QUHGQcD1-sRACYE4hvIEPsG5iD4KPb4FtYG6AEDIvXiPQyxAQEAAjrIBAMDAAAAAQECAQAFBAwBAQMFCAAEAgABAA7N-AABCQgFFQPb5gsFKwADvwcBAwIPEfcXAgrY3xwEBiG7AwQAAQMDBgIHCA0JBAAD5QDaDPkCB_ABAAABAwMAAQIBAQMCAgMBAAAO9wH_AwHuFgQCAAABAdUyAQAFAQECAgAEAgIC-7sCAgQEBQMJCgMGBAwCykG2DAAOBQUCAvAHGN4C5ynv80Dm2Tbf5gYEBQcgBAi8EizHN8H9AzQG5fMw1jDl994WJQjW4g4DMMQ59AbYB-kDCAM7twsGK-UKAOIp7_7tAQQBDQvSEPAJ_woPDgMBAA76_dcFAiXeBQEHBOIlAxe2DwQBAgIP_A4ADwK_BwMOAQgBGsw0Cvr38v4NywMBDwUFCgUBBgMK1wkDDAUWBbMq_QMF--_0IvUA3EHcCBsJtTDjGRoHugIuELkDAQAACwYBAgUABgABAgkEAwfvFuAnAMsDDwECDQHNAAEFBQEBAgAAAwYBCQECAQQCAQgCAgQHAdIS1AwDCAQJAwggyBPZIiXFIgL93wAWBhXY8QEj-RXEEAsCAwUFDwIC0gUSBAkR__ICFrgLBggDHAAMzQ_aAAkCAQH2DQACAgMAAQcFCQYAAQkBAAEJALkVBxcCAQvMDS_sAcoDDf8JEggIAOTyAwriJCm3AgICCQEP6CMAARnPG84BAgcGAAEI5zcQAeYcuAgeAtolDvbVCRkJAhIAAb8DCAU4uDMQxQwIChMH69gGCQEEBREHzf8EAQQBAgEAAQEEAQIAAgUABAgGAgICAAMCAQIEAgYEAbEAAgIFAgUBAAMEAQAB6SwDAQoBAAYEvkS7_QMFDAMLBQMXwRr_7Qb7DhjSJe4UIwO5Ag0BBOkV9SPmNMw1zOYBBA8FBSPALyCwEw0BFs8TNMIe4f8s5xb2B9gj8AvbBxgBBSAGzPEA9wMAEhAZAwq9GfzjFxUAGgfGBhnWAhAIAwcDBM0WN9jx60fDBhoQyQsdGL77AwgZDhHOGNwMHggFBAnQHg_NAAsKFAXG-gIBAQgDAgECBAAH_wYAAgQPAgYAAAbx0vUB_zwFCbgO-wIDBQABAgMABAEDBAUFAQQABQIDAgYDyAEJAQESAO4SCAHfHBX-1xAHDb0FCg4EFgEDyQIICwEMAAETAAkFAMkUBwrfEt0bAQYBAwQa5CWwEgQhyAAC_gMKCgMFBgMBAwIGCAYBBQK6K9MDFAYEAw0OBwYC1uQVEBu2AQACAQsDEwYJEAQAAQcBxwXnAB4Y1gIBDgILAQMEDAPBR88GHAEKuwgEAQgCAAQCAwAJBQAHCcFN2wcT98YENuEh9d8HNrEATu77AOQFCgk", 0, 43, "DAMEFAYEBQICEwEpAuUeh_qAX-8AAAAAAAAAAAAAAD7CNN3v", 3, 15, "og0CAhf-9gH7FAYO8RcRUNUqAfnvLhEGCOLtBiDdFg-BuwruCQL1CPUTADQN6xX63xbZKgcC0fAh9DwDu1H69xH7FQsHGeou_RYA6A4TBwYH9QoK-xP3ABP-_gUGGPwE_gMAEfkHDZVwAAMRAVWz_AUBAQEADQH7TgAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAC_gAAAAAAAAAAAAEAAAAAAP8AAQAA_wABAAAAF-kAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAACnXAAAAAAX7AAAAAAAAAAAA", 3, 6, "s_0A_QQHBwMRBHSTAwIECAUGCPkYAgMEBRX0BgAR9RUJ9AkL_Q8G_d4WCBb-BAAO-AsLCQYEAgbyEgECAAwBL9QC_gUECAsBAQQHBf7RMQOIhwoEqWL7ChMJBf4IAQUMTsYFHPH_-QQMBjsC6wAO8Qfy8zBA5RjQEQX4IegE9Q0L9UDaFewGFwPfAhbhGf0bDAAoBOjw_gznVgYi6OEt6BAA4PopO-Yu2hTbAhkFD80GJd0gMeoZ5BcH7z_iHuf-Hd1UAY5UAfsFMvjKPP0b-QkV8_oVCAf9DfkEAfwHBQIBAxYKBv4EBP4CAQUE_bBUCRAAFewEDhlWx9gdCQkMEvAFBRICDf0ANssMJw0DVK5A6CRPkeo7CzPlCw4j3Pz1Fg39BQH-DPYH-g8K_lEAAAAAAAAAAAA1ywAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA9AMMAAAAAAAAAAABGugAAAAABACLeAAAAAAAAAAAAAAAA-wUA_gIAAAb6AAAAAAAAAAAAACkavRML4gAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD_AAAAAAEAAAAAAAAAAAAAAAAA_wEAAAAAAAAAAAAAAAAAAAAAAAAB_wH_AAH_AQAb5QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH_AQAAAAAAAAD-AgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH_AAEAAAAAAAAAE-0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", 3, 1, "AgcFCop-BgAEBQWTgvr9C_0J_QYE_A4IG8BM9w4TIfOwSwBK-fEK7BAlK9zrACsHLyEBDPb6JfMOAuwjABD-ChudWQsHBAH6EAMEAAkDBgIBAg_xBQIiEQoDAQr7EwH7-wYFBAX8EQEABAUMAQUPAAcEBwT8_iH6AfMTAhIEAgYPD_oF-g34CBEPE_zynl0gCQFEwvv1Ag33_v4zBfv8IAYCEPz9H_oOAQ7SJgQMAwX-AwQPBgIVDv73CRoADP78DQj8CgIB4i0AA0HCICAABQf-Bgz5_AAG_gYAAgQB_AMDBQQFU_6uBQQSAwoIBgMB4CEEAAEHCwUDC_78Cv0I9Rb6_gcHBA4ZJOgT-OvVSyE-uPYY5CLp-RX66Cof5igM5-r7BhXfIN0p_u0nC1mbFukW-gD6FONV1ify4DvMCO4idMfw7wAI8wUIHdn1GwA49un-IvT87wcIBAEuA1kAAAAP8QAAAAAAId8AAAAAAAAAAAAAAAD2AAoAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAA_wEAAAAAAAAAAAAAAAAAAAAK9gAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAD_AQDyDgAAAAD9AwAAAAAAAAAAAAAAAAH_AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAABAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD_AQAAAAEAAP8AAf8AAQD_AAEAAAAAAAAAAAAAAAAAAAA", 3, -32, "awj69Qvt_fUhI_zwJOcF7wYZAh39_i3Q-gLzEK1TGPwSA_kK_f4BAQcAA_4HBgICCAMBAQANDA8E9wQHEwUG9BMAAj2uEEL56RMvxg3zE-_99wTTLULhAjXaBeYFWu0OzjJG9_Eqyizr-RUVtf1UKtYFHOUII81RHdEMEg_m-RDmVwcG19tq_RED3jMd9_IB8xzpLvUh1gDKNgs8yf39BwX8GgPoHv4HCAAB_gES_A3-9woF_hQFCQAGEAMLCwsC-gIHBQj9BgAPgJf493fBAP3nMvQE9xz-BgIA9gINEgQF-voTBCP3D_T9B_MdAwVepgIGBAEXBgcHABD1EPYK9v4OFwH4CQAk5jjS7SH-GvrjMTfEN8Y1ziv5_gQLyhT3ILSBJ-IWDOQbZHctCRMHH-8d5gj95yoKukDqGVR98ILIPc9JA7oqwAYS7WDb8dILQdPmDjgB7wj9pLL95Bvy6CnvyjrIG9Yw_P4j6Ef7Ie4BEeoPGeES3QfjhmIO-_geKQkZGOMK7vj0HatszibWHgeuYe8wx2XDQc4a9gzh7-lt_BLjHQDzf6MH_vX6-DHyDcovDxAJEOMXAxrtGP6kXLRY-wUGCPoGAwEWAAUAA_4JCvwIBQUAAwL-AQMECQQHCwz-B_vOSQoABgj-OvYMBxcKDOYZ4ukKHv0zLOHpGe0X0AIM-yAT6RA0Lej0EfrgG_3e-VYv0PUe3zQGTqBzG_SqER7RDSXx7Rvp8jTeCvAUAz5Av-pY7N7kR79K1tEj9hPV2h0aSSftMO0b6fEU7SEAuRUc3KHPOp8LBUCyPr1CmXHU447z_Qj-7uuXeRT52zUCMKNM7_0CFAzjNPUW5wMY_OwtAe4W7w3uHP5ZqPoGEA3zHhE1-BxBugv6-jDrEfsv8x78S-8y3fvpCRUia4gQEgMq4QQT9gr5EQv6DQb8BQ0CCgwE_gMBCAACAAUEDBsJA_4FCgMLBBH4EAL9CQMP_QAX_RcH8hH5Bhb6-fsYDwCIfhL9Bwf8Bf5N6hrsBCQI78NiabXSOQca6R_55xoMBvIGCwcMEggiBAQc7gIDAQQD_QAG_gz-AQYB_gf9CgcFDwcI_P4R6hMO-gIDAQr9DwDsFf74EQUCB_0e8A_xB_oD9Bv8BwYJ-h8A_ATuCfcAFwH7FQdhAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHuIAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAv4AAAAAAAAAAf8AAQAA_wABAAAB_wAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAH_AAAAAAAAAf8AAAAAAAAAAAAAAAAAAB7iAP4CAAH_AAAAAf8BAAAAAAAAAAAAABDwAAAAAAAAAAAAACbaAAAAAAAAAAAAAAAAAAAC_wD_Av8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAMNAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA_4AAAAAAAAAAAAAAAAAAAAAAAAAAv4AAAAAAf8AAf8B_wEA_wH_AAAAAQAA_wAB_wAAAQAAAAD_AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADyDgAAAAAB_wAAAAAAAAEA_wL-AAAB_wH_Af8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAc5AAAAAAAAAAAAAAAAAEb5AEAMNAAAAv1LdMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADPOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEb5QAAAAAAAAAAAAAAAAAAAAAC_gABAP8AAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAB_gAAAf8B_wH_AQD_AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA_wEAAP8BAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAH_AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA3iMAAAAAAAAAAAAAACvVAAAAAAAAAAAAAAAAAAAAAQAAAP8BAAAAAAAAAAAAAAAAAAAAAAAAAP8BAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf8AAAABAAAAAA", 3, -8, -1, 1, 15, 1, -5, 1, 10, 2, 11, 1, -3, 1, 21, 1, -5, 2, 8, 3, 5, 1, -4, 1, 4, -3, -1, -3, -1, -3, -3, -2, 1, 4, -2, -2, 1, 7, 1, -4, 2, 5, 1, 21, -3, 3, 3, "wgoI-wsCAwECRMsM_vwk-vkGAPQbAA4SDQLvCRn--hT8BQ79EQUCBfwA_QsFCQIBBgoNDwUT-QkaSOUR9R3xFhH0BCH0BAjp_QgEIfryIvYSCv4HEv4UH_YH-vr9JgQKEgmjXgMEBQAOCxEE9AEkBAoABv5gsAkC-AsT8RcABjPSCAMKDv0C_RIe5wUO_vrDQwICAQX9BQACAwADBgIRDPr7LOQABBbyDRkpiUi9QPgv7w7yCAD6AS76Bu0O_fAG_M07MfUKAuQRFgsnAtH-ep8GC98DH_XoLAMC9BfzEQ72EPrwDwcGBPEOBggNDBMI9Aj1Bgr-_vwKAwIE_BX5CQVYswIBAQML-xn49DoF4gMM9RAs4vcj9QXgEy_10TPtHR7z9BER9e2RZAws2-YQJwQG-Rz27iMEGP3wHu3pARYjH9T5Awnz-gcs9fgH-gAe8P4S_gdRpzDQCAACBf0CAAH3DACbAQp2AAAAAAAAAAAQ8AEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAH_Af8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAACbaAAAAAAAAAAAAAAEAAAAAAP8BAAAAAAAAAAAAJdsAAAAAAAAAAAAAAAAAABbqAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEA_wABAAAA_wABAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB_hAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH_AAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BEe8AAAAAAAAAAAAAAAEAAA", 3, 6, 2, 1, "Vf4DBgAHAP0QCQP8BP4EBwn-_AgLAgb0BwG4UwADCv4MBAIJBeIp_QYGBQACBAYW-w77CwUBBAIFCv79BQIDAQQB_hX3BhLiGy4J8wPmFfsy5QEpDfkLGz-69xT9qnT89gANDgQB9QEd9A7-uzMVBgQI-QQCAfcOAwMH_u8RBAAGEgACAgACAQICAgUSAQz6DBj-BPwEBP0FAQDCQgUABQ4EGPMb8DQB-_Ih_gaYb_f95CfVLM9b_uEb_g74FvTp--sAbBQP9ALzjGr4AvE4vQEq6B5LHtfiLgXUMrU1D9gRGhT9nHrN9HG8ER0p8vNBwBPm3OVCCbuUl1YF3znz7R718AQPyn_d9CIAE_L1_udDIvTv-MBICSoj4wj4HcQmBk6cFNoGETjwFOkWBAcH9hwQCPfy-wsb9xUODQf-CgcJIQ8FAOAAKfgUAekYWYcoCQoC8vsTIvMB9wL3FfcD6xApCvcD6QPwRf4Y0wEl4hAF6vkPBpqc_OIsG_ECDwXUGO4T_vQzAu0u_fD3ABbDPgT-DP4PBALtEwj9DwYEAwgV_B_WBze8DxT6G-oI6hYLDvERAA8DAAMbCPn38wkRB_0IL9oGBAAVAvb6ARPQQv0H_Qj8BAQCBgQEAQgECAf8BQICBwIBABkBAAkMAwoS-fsOAQcQChn28wEz8P71IvwBI_jvEwDzCCAI9BcQB_P8DCLLARTm_DD6EsY0-QYIEnd6BBLpGAoC_voMBP4Q8wwCBAgCCwEDAAICAJ8G_QgDAQEEDAkLAQcG-wQCAAXnG4SP_BL0APoHEfgi_vYi_AAIAAT8B_0CPcS5RgFQBQMBDRco-_sUCvv1Du8eAPMDGAsA9R0A8Q4i8voDFfwBAgP3EAr7yTjxIPsJBAX9_gb-CP0CBBD2CgMV6gwGAgIPBxj-7xIL-g_8BvkIAvvwGQwH_Qv8-w38_AcIBH8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADPQAAAAAAAAAAAAZ6AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA0S8AAAAAAAAAAf8AAQAAAAAV6wAAAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD_AAAB_wH_AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH_AAAB_wH_AAH_AAEAAP8BAf4BAAAB_wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB_wABAAAAAAD_AQAAAAAB_wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA_wABAAAAAADIOAAAAAAAAAAAAAAAAAAAAAL-AAAAAAAAAAEAAAAA_wEAAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAB_wAAAAAAAAAP8QAAAAAAAAAAAQD_AAAB_wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH_AAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB_wAAAAABAAD_AQAAAAAM9AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAADWKgAAAAAAAAAAAAAAAAAAAQAAAAAAABLu_wEAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", 3, 5, "nAIDCQEHIgr8BwSXbBDzABYDC-sQ9_QbDv4Dvo8AAAAAAAAAAAAAAf8B_wABAAAAAAAAAAAAAP8", 4, 86, "Djr0FwEFCQYGMckP-gP-Cf4FGAYBAywBY5ImDwYY_RkLAQoBAwn-GP34HwgD-gr-BQUABwEEBQgB-SD4ACfgFBfo-0z47QMa40ypCwRL-fwHvnTp_TEl6knp6gj3CBb6BSADG_HnWfsA5iQcABD88uoZ8vcbNfn-7wMIJfQJ6xgGEPEWBAH7C75GBAEF3CEBAv0CBAIJAQEABgf-BQ7-_QQLK8wJ_gj-AQUEA_w-BgUAEgkC-yvkAf4BBgv5IAr8ARL8CQD9AwEBABT8_QN_jjDHIwoBAQr6Av0GAgoFBQgDAAUBAfkGEgMDAQFpmAUHC_YE-AsEAwALC_38DwAOAgECEBBhouwW_hn8K-v8FQUICPsfkAAAAAAAAAAABvoAAAAAAAAAAAAAAAAA0i4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH_AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB_wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAP4CAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAA2iYAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADzDQH_AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC7RQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI-OMdAAEAAAAAAAAAAAAA", 3, 3, -2, 1, -2, 1, 54, 1, 4, -1, 1, 4, 1, 13, 1, -2, -2, 1, 34, -1, 1, 23, 1, 5, 1, 8, -1, -3, 1, 8, 2, -5, 1, 5, 1, -5, 1, 11, -1, 2, 14, -3, 1, 6, 1, -5, 1, 10, 1, -6, 2, 5, 1, -7, 1, 8, 2, 65, 1, 12, 2, 7, 1, 13, 1, 34, 1, -5, -1, 1, -6, 1, -8, 2, 27, 2, 2, 1, 8, 1, -4, 1, 8, 1, 13, 1, -11, 1, -36, 1, 54, 1, 17, 1, 11, 1, 13, 1, -4, 1, -3, -2, 1, -6, 1, 22, 1, -9, 1, 13, 1, -5, 1, 7, -2, -2, 1, -2, 1, 4, -1, 1, -2, 1, 66, -2, 1, 11, -3, 1, 14, -1, 2, 1, 2, 9, 2, 2, -2, 1, 8, 1, -5, -2, 1, 5, 1, -4, 1, 5, -3, 1, 10, 1, 17, -1, 1, 4, 2, 2, -1, 4, 1, 2, 3, "MhH-C_0AAgYbHu8NBAAHAAcLCwnuDAgBABD-Ae8MWLf-_iT-9An4-QEJ9_kp7An-_A4W6hP3GwUGDgFuBAMY_uIXAiP7iHP7JND8Lv3-BwEUAAXs_ggYFv0jwwofCQQIEfz5_AELCPIW-STtBgENHAACVgMDAwYCAAUC-wsHAw7xArNqmwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf8AAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAPkH", 3, 1, -3, 1, 7, -1, 1, -2, -2, 1, 4, -2, 1, 6, 1, 4, 2, 1, -1, 3, 1, 2, 9, "t10LChELBwEOdikAAAAAAAAA", 3, -5, 2, 4, "bP0M-gMeBgOOl5EKd7yfAAAAAAAAALkRJ-TdIA", 0, 464, "$j", 0, 2, 10, -20522, "4gEi-v8AAAA", 0, 2068, 10, -56723, 10, -26, "4gEi-i7kChP_AAAAM-8AAQ", "$j"], jis0212: [0, 108, "2O7wIAPRK_6DJQACAP4CAP4CAP0EAA", 0, 8, 1, -741, 1, 4, 1, 24, 0, 38, "uu_-BHOBcQAAAAAh3yE", 0, 359, 1, -7569, 3, 1, 1, 31, 0, 1, 1, -31, 0, 1, -1, 1, 28, 0, 1, 1, -29, 0, 4, 4, 28, "ysU79Qr95B0DAAAAAAAAAA", 0, 35, 11, 51, 2, 1, 0, 35, 11, 66, 2, 1, 0, 94, 1, -922, 1, 73, 0, 1, 1, 21, 0, 1, 1, 11, 0, 1, 1, 14, 1, -3, 0, 1, "So15Af8B", 0, 1, 1, 19, 1, -137, 0, 16, "5ireNgkBBAn9CAGsWouHlgAB_wEAAAAAAAAA_wH_Af8", 0, 46, "wf4D_T_KMgPA_UIBA7pCA7r-Av5P-_sFAAAAAAEAAAD_AAEAAP8BAP8AAAABAAAA", 0, 1, "HAED_QOo_gL-AGD5A_kLAQID_QcD_YsB_gP9_H77iH4D_QMBA_0F_Xf-Av6QZpz5B_v5bgP9-55omv0CA_0BAAAAAP8AAAABAAAAAAAAAAAAAAAA_wAAAAABAAD_AQAAAAAAAAAA_wAAAAEAAAAAAAAAAAAAAP8BAAAAAA", 0, 7, "4f4D_SDKMgPf_SMBA9kjA9n-Av4w-_sF2ycBAAAAAAEAAAD_AAEAAP8BAP8AAAABAAAAAAAA", 0, 1, -1, -3, 1, -57, 1, -2, -2, 1, -2, 1, 225, 0, 1, "KwP5CwECA_0HA_2qAf4D_d1--6dfA_0DAQP9Bf2W_gL-cWac-Qf7-W4D_fuehwF3AgP9AQAAAAAAAAAAAAD_AAAAAAEAAP8BAAAAAAAAAAD_AAAAAQAAAAAAAAAAAAAA_wABAAAA", 0, 383, 1, 19589, 2, 1, 1, 6, 1, 5, 1, 12, 2, 3, -3, -2, 3, 2, 1, 4, 2, 10, -2, -2, 1, 9, 1, 8, -1, 1, 6, 2, 4, 2, 10, -3, 1, 5, 1, 13, 2, 8, 1, 5, 1, 17, 1, 9, 1, 9, 1, 12, 2, 9, 3, 4, 1, 5, 1, 6, -1, -1, -1, 4, 7, 2, 1, 1, 4, 2, 2, 1, 5, 3, 2, -1, 1, 20, -2, 1, 46, 1, -46, -1, -1, -1, -1, -2, -1, -1, 2, 5, 2, 1, 1, 5, -1, -1, -1, 1, 6, -3, 1, 6, -1, -1, -2, 4, 5, 2, 2, 2, 2, 2, 1, 2, 3, -1, -1, -1, 3, 1, -2, 2, 1, 2, 3, 1, 18, 1, 4, -1, 4, 1, 2, 1, 2, 3, 2, 1, 3, 1, -1, -2, 1, 9, -3, -1, 1, 13, -1, 2, 9, 3, 1, -2, -2, -2, -1, -1, -1, -2, 2, 3, 4, 2, -3, 1, 4, 1, 6, -1, 2, 1, -1, 3, 10, 2, 2, -3, -1, -1, 3, 2, -3, -1, 2, 5, 2, 1, 2, 2, -2, -2, 2, 2, 1, -55, 1, 69, 2, 1, -1, -3, 3, 3, 3, 1, -1, 2, 4, 5, 1, 1, 7, 2, 4, 2, 8, -2, -2, 2, 2, -2, 1, 4, -1, -1, 2, 2, -3, 2, 3, -1, -2, -1, -1, 2, 1, 1, 5, -1, 1, 4, -3, -3, 1, 4, 3, 2, 4, 2, 1, -29, 1, 29, 1, 6, -1, 4, 1, 1, 4, 2, 3, 2, 3, -1, -1, 3, 1, 2, 2, 1, 8, 1, 7, 1, 4, -3, -1, 2, 1, 1, 6, 1, 4, -1, 1, 23, 2, 4, 1, 6, -2, 1, 9, 1, 4, -3, -1, 1, 9, 1, 10, -1, -1, 2, 1, -2, 1, 5, 1, 6, 3, 1, -1, -2, 1, 5, -3, -2, 1, 8, 3, 3, -2, 2, 9, -2, 2, 12, 2, 1, -1, 1, 9, 1, 5, 2, 8, -2, 1, 6, 1, 8, -3, 1, 11, 2, 1, -1, -1, 3, 2, 1, 4, 1, 7, 3, 8, 1, 6, -1, -2, 1, 4, -1, 1, 6, 4, 1, -1, -1, 4, 7, 2, 7, 3, 5, 2, 1, -1, -2, -3, -1, -1, -3, -2, -1, -2, -1, 2, 4, 1, 4, -3, 3, 2, -1, 2, 3, -2, 2, 1, 1, 8, -2, 3, 6, 1, 4, -1, 1, 4, 2, 2, 2, 1, 1, 5, 3, 1, 3, 1, -2, -1, -2, 3, 6, -3, 1, 9, 1, -2, 1, 13, -1, 1, 5, -1, -1, 2, 6, 1, 4, 1, 6, 1, 4, 1, 4, 2, 3, 1, 5, 2, 4, 1, 4, -3, -3, -2, 2, 5, -3, -2, 2, 1, 2, 1, -1, -2, -2, 1, 4, 1, 9, 2, 2, -1, 1, 4, 2, 2, -1, 2, 5, 1, 13, 1, 12, 1, 16, 1, 6, 1, 6, 2, 5, -1, 1, 4, -1, 2, 2, 2, 13, -2, 1, 5, -1, 1, 14, -3, -1, 2, 1, -1, -1, 2, 1, 1, 5, 1, 10, -1, -1, -1, 2, 2, -3, -3, 2, 3, 1, 5, -2, -1, 2, 4, 2, 1, 2, 2, -2, 1, 5, 3, 1, -3, 1, 6, -3, 2, 2, 1, 17, 1, 9, -1, -2, 1, 6, 1, 5, 4, 1, -3, 2, 2, 3, 2, 1, 6, 2, 20, 1, 6, 2, 2, 3, 4, -3, 1, 5, 2, 1, -2, 2, 2, 1, 6, 2, 1, -2, 2, 1, -2, -1, 1, 24, 2, 1, -3, -1, 2, 5, 4, 1, -2, 2, 11, 1, 8, 1, 4, 1, 12, -1, -1, -2, -2, 2, 1, -1, 3, 2, 2, 3, -2, -2, -3, 1, 6, 1, 12, 1, 8, 1, 5, -2, -1, 6, 2, 1, 6, 1, 18, -3, -2, -1, -1, -1, 3, 1, 3, 1, 2, 1, -1, -2, -1, -1, -1, 1, 4, 1, 9, 4, 1, -2, -2, -3, -1, 2, 1, -2, 2, 14, -2, 2, 2, 1, 8, 2, 3, 3, 2, 4, 6, 3, 1, -3, -1, -3, 1, 6, 1, 6, 3, 3, 2, 3, 2, -5, 1, 11, 2, 2, -1, -1, 5, 2, 1, 8, 1, -7, -1, 2, 8, 2, 9, 1, 4, -2, -1, 1, 4, -3, 2, 4, -1, -2, 4, 1, 2, 3, -1, 2, 1, 2, 3, 3, 8, 2, 5, 2, 5, 1, 4, 1, 15, -2, 2, 1, -2, 5, 1, 3, 1, -1, 4, 1, -1, -2, -1, 1, 8, 1, 7, -2, 2, 1, 4, 1, -1, 1, -13, 3, 17, -2, 1, 11, 1, 4, 2, 9, -3, -2, 1, 5, 2, 7, 1, 5, 2, 1, -1, -3, -2, 2, 4, -1, 3, 4, 2, 3, 2, 3, 1, -41, 2, 42, 1, 13, 3, 2, 2, 5, 1, 5, 1, 4, 1, 6, 1, 5, 1, 9, 2, 2, 2, 1, 1, 4, 1, 9, -1, -2, 2, 2, 1, 15, -3, 3, 2, 4, 5, 2, 1, 2, 1, -3, -1, 1, 6, 3, 2, -3, -2, 2, 7, 1, 17, 1, -9, 1, 5, 1, 5, 2, 4, -1, -1, -1, -1, -3, -2, 2, 3, 1, 6, 1, 9, 2, 17, 2, 4, 3, 5, 1, 11564, 1, -11557, -3, 2, 1, -3, 2, 6, -2, 2, 1, 1, 8, -3, -2, 2, 11, 1, 5, -1, 3, 1, -1, -1, 1, 7, -1, -1, -2, 2, 2, -2, 2, 1, 2, 14, -1, -3, -2, -1, 1, 7, 1, 4, -2, 4, 5, -2, -3, -2, -1, 1, 4, 2, 1, -3, -1, -2, 1, 4, 3, 10, 2, 3, -2, 2, 6, 2, 1, -1, -2, 1, 8, -3, 3, 7, 2, 3, 1, 10, 2, 4, 2, 2, -1, -2, -2, 2, 19, 2, 1, -3, -3, 1, 4, 1, 8, 1, 4, -1, -1, 1, 5, 1, 9, 2, 2, -2, 1, 12, 1, 4, -2, -2, -2, -2, 3, 1, -1, 1, 4, 1, 4, 3, 4, -1, -2, 2, 1, -3, 1, 4, -1, -1, 1, 6, 1, 10, -1, -3, 1, 4, 1, 4, -3, 2, 6, 1, 6, 2, 2, 1, 6, 1, 14, 1, 28, 1, -28, -1, -1, -3, -3, 1, 7, 1, 10, 1, 8, 2, 9, 1, 5, -3, 1, 7, 1, 9, 2, 5, 4, 12, -1, -2, -1, -3, -3, 2, 1, 2, 1, -1, 2, 17, 2, 2, -1, 2, 1, 1, 4, -2, -1, 2, 3, 1, 11, -1, 5, 6, 1, 5, 1, 14, -1, -2, 1, 8, 1, 14, 1, 10, 2, 6, -3, -2, -2, 2, 1, -1, -1, -1, 2, 2, 2, 34, -1, 2, 5, 3, 3, -3, -2, 2, 3, 4, 4, 2, 9, -1, 1, 4, -2, 1, 10, 2, 1, 2, 1, -2, -3, 1, 7, 2, 1, 1, 4, 1, 14, -1, 1, 6, 1, 10, 1, -7, 1, 22, 2, 2, -1, 1, 12, 1, 4, 1, 6, 1, 4, 1, 24, 2, -9, 2, 1, 1, 9, -2, 1, 4, -3, -1, 2, 2, -2, -1, 1, 12, 1, -5, 1, 7, 1, -16, 4, 20, -1, 1, 5, -2, -2, 2, 8, 2, 3, -1, -1, 1, 4, -1, 4, 7, -3, -1, 2, 3, 1, 6, -3, 1, 4, -3, 2, 3, 1, 9, -3, -3, 1, 4, 1, -3, 2, 9, 1, 6, -3, 1, 4, 2, 14, 1, 6, 1, 6, 1, 5, 1, 4, 2, 1, -2, 2, 6, 1, 13, 1, -7, 1, 9, -2, 1, 8, 1, 12, 1, 4, 1, -8, 1, 7, 1, 4, -1, 2, 2, -1, 1, 9, 5, 1, -1, 1, 15, 1, 10, -2, 1, 19, 2, 1, -2, -1, -1, 1, 4, -1, 3, 9, 1, 6, 1, 5, 1, -2, -2, 2, 2, 2, 1, 1, 6, -1, 1, 6, 1, 5, 1, 22, 3, 3, 1, 5, 1, 10, 2, 2, 4, 3, -3, 2, 2, -1, -1, -3, -1, 1, 4, -1, 2, 1, 2, 3, -1, 1, 5, -2, -3, -3, -2, 1, 4, 2, 2, -2, 1, 7, -2, 2, 1, -2, -1, 2, 2, 1, 10, -3, -1, 1, 6, 2, 5, 1, 4, 1, 4, -3, 1, -8, 1, 7, 3, 2, 1, 6, 1, 11, 3, 2, -1, 5, 4, 1, 9, 2, 2, 3, 5, 4, 1, 2, 2, -2, -3, -1, 1, 10, -2, -2, 2, 5, 2, 2, -1, 1, 4, 1, 4, 1, 8, 1, 5, -1, 1, 10, 3, 6, -2, 1, 4, -2, 2, 1, 1, 5, -3, 1, 5, 1, 9, 2, 12, -2, -3, -1, -1, -3, -2, -1, -1, -2, 2, 4, -3, 2, 1, -2, 2, 7, 1, 5, -3, -2, -3, -1, 4, 3, 2, 2, 2, 4, -3, -1, 2, 1, -3, -2, 1, 12, -2, -2, 2, 3, 1, 4, 1, 4, -2, -1, 5, 3, 2, 1, -1, -2, -1, -3, 2, 7, 2, 4, 3, 3, -1, 1, 7, 2, 3, -2, 1, 20, -1, 1, 11, 1, 5, 1, 5, 2, 2, 3, 2, 2, 1, 1, 6, -1, 2, 4, 2, 3, 2, 3, 2, 1, 1, 4, -2, -1, -2, 2, 10, -2, 3, 3, 2, 11, 1, 5, 4, 6, 2, 1, 1, 4, -1, 1, -5, 2, 6, -1, 1, 17, 2, 1, -2, 1, 11, -1, 1, 6, -3, 2, 1, -3, -1, -1, 1, 13, -3, 3, 4, -1, 1, 5, 3, 3, -1, -1, -3, -1, 1, 7, 1, 8, -1, -3, 1, 6, -2, 4, 15, 1, 21, -1, 1, 10, 2, 2, -2, 2, 3, 1, 4, 1, 9, 2, 6, -3, 1, 15, 1, 7, -1, 2, 7, 2, 5, 2, 5, -1, -2, -2, -2, -1, 2, 16, -2, 2, 7, -2, -2, 4, 4, -1, 2, 3, -2, 3, 3, -3, -2, 2, 9, 2, 5, -3, 2, 2, -2, 2, 3, -1, -2, -1, -2, -2, 1, 5, 2, 3, 2, 3, -3, 1, 5, -1, 3, 6, 1, 13, -3, -3, -2, 1, 5, -2, 3, 1, 1, 6, -3, 1, 4, 1, 4, -1, 2, 5, -1, 2, 2, 2, 15, 1, 5, -1, -1, -3, 1, 5, -1, -1, 2, 1, 2, 3, 2, 4, 1, 4, 1, 7, -1, 1, 11, -3, 4, 1, 4, 5, 3, 1, -1, 1, 9, 2, 5, 1, 6, -1, 1, 7, -1, 3, 7, 2, 6, -1, -1, -1, -1, -1, -2, -1, -3, 1, 6, 3, 9, 1, 4, 4, 4, -1, 2, 1, -3, -1, 2, 12, 2, 3, -2, -2, 1, 4, -1, -3, -3, -1, -2, 3, 3, 1, 4, 2, 3, -1, -2, -1, 2, 2, -2, -3, -2, 1, 4, -2, 1, 8, 2, 1, 1, 5, -3, -1, 1, 6, -1, -1, 2, 10, 1, 6, -3, 1, 14, -2, -3, -3, 1, 4, 1, 7, -2, -2, 1, 4, -2, -2, -2, 1, 7, 3, 3, 1, 10, -2, 2, 5, 1, 4, -1, -3, -1, -1, 1, 6, 1, 16, -1, 2, 1, -3, 3, 4, -3, 2, 3, -3, 2, 3, 2, 2, 1, 6, "$9", 1, 19, -1, 1, 5, 1, -3, 1, 8, 2, 4, -3, -1, 1, 4, 1, -4, 3, 8, 2, 1, 2, 3, 1, 153, 3, -146, 1, 17, 1, -12, -1, 1, 9, 3, -9, -1, 1, 4, 1, -5, 3, 14, -2, -1, 4, 6, 2, 2, -3, 1, 8, 2, 3, -2, 1, 5, 2, 3, 2, 1, 1, 4, -3, 2, 1, 1, 4, 1, 6, -3, 1, 8, 2, 2, -1, 1, 11, 1, 10, -1, 1, 6, 1, 4, 1, 5, -2, -3, -1, 1, 16, 1, 10, 1, 6, 2, 1, -3, 2, 7, 1, 7, 1, 8, 1, 5, -1, 1, 5, -1, 1, 4, 1, 5, -2, 2, 9, -1, -1, -2, 2, 1, -1, 3, 20, -2, 3, 5, 1, 59, 1, -58, 2, 1, -1, 2, 2, 1, 8, 1, 4, -1, -2, 1, 4, 1, 4, 1, 9, -1, 2, 3, 1, 90, 1, -63, 1, 4, -3, -1, 1, 8, 1, -2, 2, 4, 3, 1, -1, 1, 7, -3, 2, 4, 1, 4, -1, 1, 8, 2, 1, -2, 1, 15, 5, 2, -2, 4, 3, 1, 5, -1, -1, -1, 1, 13, -1, -1, -1, 1, 4, -1, -1, 2, 3, -3, -3, 1, 8, 1, 9, -2, -3, 3, 2, -1, -2, -2, 2, 2, 1, 7, -2, 4, 1, 2, 2, 2, 3, 3, 4, 1, 8, 2, 2, 2, 5, -1, 2, 2, 1, 25, -1, -1, -2, -2, 1, 6, -2, -3, 1, 4, 1, 8, -3, 4, 7, 2, 1, -2, 3, 3, 2, 7, 2, 3, 1, 12, 1, 4, -3, -1, 1, 8, 2, 3, -1, -2, -1, -1, 2, 7, -1, -1, 1, 8, -2, 1, 8, 2, 4, 1, 10, -2, 2, 8, -1, -1, -1, 1, 8, 2, 1, -1, 1, 11, -1, -3, 1, 4, -2, -2, -3, -3, 1, 7, -1, -1, -2, -3, 2, 2, 2, 5, 2, 2, -3, 3, 1, 2, 2, 1, 4, 1, 8, -2, -2, 1, 6, -1, 1, 10, -2, -1, 2, 2, -1, -1, 1, 5, 1, 9, 3, 1, 1, 5, 1, 5, 3, 3, -2, 3, 8, 1, 6, -2, 1, -2, -3, -3, 3, 3, 2, 5, 1, 6, -2, 1, 4, 3, 3, 2, 9, 2, 4, 2, 2, -1, 3, 5, 1, 5, -3, -2, 1, 5, -3, 2, 2, -2, 2, 5, 1, 4, -3, 1, 6, -3, -2, 1, 4, -3, -1, 1, 4, -2, 1, 6, -3, -2, -1, 1, 4, 2, 7, -3, -2, 1, 17, -3, 2, 3, 2, 1, 2, 4, 3, 2, -1, 2, 7, 2, 3, 2, 4, 1, 4, -2, 1, 9, -3, 1, 6, -1, 2, 2, 1, 6, -2, 1, 5, -1, 1, 5, -2, 2, 1, -3, 2, 3, -1, -1, 1, 6, 1, 5, 3, 6, -3, -1, 1, 4, 2, 1, 2, 3, -3, 2, 10, -1, -1, -2, -1, 1, 4, 2, 1, 1, 14, -1, -1, 1, 4, -1, 2, 1, -1, 3, 9, -1, 2, 10, 2, 1, -3, -2, 1, 16, -1, -1, 1, 13, -3, 1, 6, 4, 1, -1, -1, -3, -1, -3, 1, 6, -1, 2, 1, -1, -3, -1, 1, 15, -2, -2, 2, 3, -1, -1, 1, 6, 3, 11, 1, -194, 2, 198, -1, 1, 7, -2, -2, 1, 23, 2, 6, -1, -3, -1, 2, 7, 1, 11, 1, 5, 1, 4, 2, 9, -1, 3, 1, 1, 17, -1, 1, 7, -2, -1, -3, -1, 1, 4, -3, -1, 2, 3, 1, 6, 1, 4, -1, 2, 1, -1, -2, -3, 2, 5, -3, -1, 1, 5, -3, -3, 1, 25, -3, 1, 4, 1, 10, -3, -2, 2, 1, 2, 7, 2, 2, -1, -3, 4, 1, -2, 3, 4, 2, 3, 1, 4, 1, 10, 1, 7, -1, 1, 15, 1, 5, 1, 5, 1, 6, 1, 6, 2, 5, -2, -1, 1, 7, 3, 3, -1, 2, 3, -1, 3, 2, 1, 27, 2, 1, 1, 10, -1, -1, 1, 6, -3, -1, 2, 1, 1, 8, -1, 2, 1, 1, 10, 2, 2, 2, 4, -2, -2, 2, 4, 1, -16, 1, 33, 3, 1, -3, 2, 1, 2, 2, 2, 2, 1, 5, -3, 2, 16, 1, 4, 2, 3, 3, 2, -2, 3, 1, -1, -3, 2, 4, 4, 4, 3, 5, 2, 4, 1, 5, 1, 8, 2, 1, -1, 1, 15, -3, 2, 9, 1, 6, 1, 4, -3, 2, 2, -2, 3, 4, 1, 5, 1, 9, 1, 8, -2, 1, 11, 1, 4, -2, -1, -2, 2, 6, 4, 3, 2, 8, 2, 7, 1, -17, 2, 21, 1, 6, -1, 2, 6, 1, 7, -2, 2, 3, 5, 13, -2, 1, 8, 1, 6, 2, 4, -2, -2, 1, 18, 1, 6, 4, 1, -1, -3, 1, 7, 1, 21, 5, 8, 2, 3, -2, 1, 14, -1, 1, 10, -1, 3, 1, 1, 6, 1, 8, 3, 3, 2, 2, 1, 4, -1, 1, 4, -2, -1, -1, -1, 1, 7, 1, 16, 1, 6, 1, 4, -1, 1, 4, 1, 5, 2, 7, 1, 4, -1, 2, 12, 2, 1, 1, 6, 3, 4, -2, 2, 6, 1, 6, -2, 2, 2, -1, 1, 27, 1, 5, -1, 3, 6, 1, 9, -3, -2, -2, -1, 1, 4, 1, 6, -3, 1, 4, 2, 3, 3, 7, -1, 3, 8, -2, 2, 1, -3, -1, -1, -1, -2, 1, 4, -2, 2, 2, -1, 2, 5, 2, 2, -2, 1, 4, 1, 4, 2, 3, 1, 4, 1, 7, 1, 12, 2, 4, -2, -2, 1, 9, -2, 1, 5, -1, -2, 2, 8, -1, 1, 6, 1, 5, 2, 13, 2, 5, -2, -3, 2, 1, -1, -3, -1, 2, 4, 2, 4, 1, 4, -3, -1, 2, 2, -3, 2, 4, -2, 2, 4, -1, 1, 5, 1, 9, -2, -1, -3, -1, 4, 4, 2, 5, -1, 2, 1, 2, 1, -1, 1, 5, -1, -2, 2, 3, -1, 2, 1, 1, 7, -1, -2, -1, 2, 1, -3, 3, 1, -1, 2, 2, 2, 3, -1, 1, 7, -1, -1, 2, 2, -1, 2, 5, -2, 2, 1, -2, 2, 2, -2, -2, -3, -3, -1, 2, 2, -1, 2, 10, -1, 3, 1, -1, 3, 1, -2, -2, -2, 1, 6, 2, 8, 1, 8, -1, 10, 1, 1, 7, 1, 6, 2, 2, 2, 1, -3, -1, 2, 3, 1, 4, 1, 5, 1, 4, 3, 3, -2, 2, 1, 2, 2, 2, 13, 3, 3, -1, 4, 5, 3, 5, -1, 3, 2, -1, -2, 4, 1, 2, 2, 2, 1, -2, -3, -1, -3, 2, 8, -2, -3, -2, 1, 4, 2, 1, 2, 2, 1, 4, -3, 2, 1, -3, 1, 4, 3, 5, -2, 1, 6, 1, 11, 2, 3, 2, 8, -2, -2, 2, 1, 1, 4, 1, 6, -2, 4, 3, -2, 2, 3, 1, 5, -1, -1, 1, 4, 2, 6, -1, 1, 13, -1, 6, 7, -2, -3, 1, 10, 2, 1, -1, -3, -2, 1, 5, -1, 1, 15, 1, 5, 3, 4, -2, -1, 1, 5, 2, 1, 1, 7, 1, 4, 3, 2, -2, -2, 1, 4, 2, 1, -1, 1, 7, 1, 6, 3, 1, 2, 2, -1, -1, -2, 2, 2, 2, 1, -2, 4, 1, 1, 4, 2, 1, -2, -3, 2, 4, -1, 3, 2, -1, 1, 13, 2, -11, 3, 1, -3, -1, 1, 9, -3, 1, 5, 2, 4, 3, 7, -1, -2, 1, 12, -3, 2, 6, 1, 7, 3, 5, 2, 1, 7, 1, -1, -2, 1, 15, -3, -3, -3, 2, 1, -1, 1, 5, 1, 4, 1, 6, 1, 5, -1, -3, 2, 3, 1, 4, -2, -2, -3, 1, 5, -3, -3, -3, 2, 1, -1, 2, 1, -1, 1, 5, 1, 5, 3, 4, 3, 4, -2, 2, 3, -3, 2, 2, -3, 3, 2, -2, 2, 3, 1, 4, 3, 1, -1, -1, -2, -2, -1, -3, 3, 1, 1, 5, -2, -2, -3, 2, 7, 3, 6, -3, 1, 4, -2, 1, 4, -2, 2, 3, -1, -3, 1, 8, 1, 4, 1, 5, 2, 7, -2, -3, 3, 4, -3, -1, -3, -1, 2, 3, -2, -3, -2, 2, 9, -2, 2, 3, -2, 1, 11, 3, 3, 2, 9, -1, 1, 4, -1, 2, 11, 2, 2, -3, -1, -3, 1, 9, -1, 2, 1, 2, 1, -3, -1, -3, 1, 11, -3, 1, 11, 1, 4, 1, 4, -3, 1, 8, 3, -5, 1, 4, -3, 2, 3, 4, 2, 1, 7, -1, -1, 3, 7, -2, -1, 2, 3, 2, 1, 1, 13, 1, -10, 3, 3, 1, 4, -3, 2, 7, 1, 12, 2, -11, 2, 2, -3, 1, 6, 1, 5, -3, 1, 9, -1, 3, 1, 1, 4, -1, -1, -3, -3, 2, 2, 1, 5, -1, -1, 3, 4, 2, 3, -3, -1, -2, -3, 2, 2, 1, 10, -1, -1, 1, 6, 1, 6, 2, 1, -1, 2, 12, 1, 4, 4, 1, -1, 2, 2, 1, 4, 2, 6, -1, -3, -1, -2, -3, -2, 1, 6, -1, 2, 2, -1, 1, 4, 1, 4, -1, -3, 2, 2, -1, -1, -2, 2, 4, -1, -3, 1, 6, -3, 2, 5, -3, 2, 1, -1, 1, 4, -3, 1, 5, -2, -2, 1, 5, -3, -1, 2, 1, 2, 3, 3, 2, 2, 9, 2, 1, -3, 2, 8, -2, 2, 2, 2, 1, 1, 4, -1, -2, -2, 1, 7, -2, 1, 5, -1, -1, 2, 2, 2, 3, 2, 4, -2, 1, 9, -1, -2, 1, 8, 1, 6, -1, -3, 2, 1, 1, 9, -2, -2, -1, -2, 1, 9, 2, 12, 2, 1, 1, 4, -2, 1, 6, 2, 1, 1, 8, 1, 12, 1, 10, -3, -3, 3, 1, 5, 1, -2, 1, 8, 3, 1, 1, 5, 1, 6, 1, 6, 1, 10, -3, -1, 2, 2, -2, -1, 2, 2, -3, 1, 12, 1, 4, 1, 4, 2, 1, 1, 4, 1, 4, -2, -1, 1, 4, 1, 6, 2, 2, -1, 2, 2, 4, 3, 1, 4, -2, -2, -1, 1, 9, 2, 1, 3, 1, 1, 12, -1, 1, 7, 2, 1, 3, 2, -1, -1, 4, 2, -1, -2, 2, 1, 2, 1, 1, 9, -1, 1, 4, 2, 4, -1, -3, 1, 4, 2, 1, -1, 2, 2, 1, 11, -3, 1, 10, 3, -5, 6, 5, -2, -1, -3, -1, 2, 3, -1, -1, 1, 6, 2, 2, 2, 8, 1, 7, 1, 4, 1, 9, -1, 1, 5, 1, 9, 2, 5, 3, 2, -2, 1, 4, 3, 2, -3, -1, 3, 3, -1, 2, 1, -2, 1, 8, -2, -1, 1, 9, 1, 13, 3, 3, 1, 5, 3, 1, -2, 2, 6, 1, 4, -2, -3, -2, -3, 3, 10, 2, 1, 2, 5, 1, 4, -3, -1, -3, 2, 1, 2, 1, 1, 7, -1, -2, 1, 5, 1, 7, 2, 1, -3, 3, 1, 2, 1, -1, 3, 2, -3, 2, 4, 2, 5, 2, 7, -2, 1, 8, 2, 2, -1, 5, 8, 3, 5, 1, 8, -1, 1, 38, 1, -31, 2, 2, 2, 3, -1, -3, 2, 3, 2, 2, 1, 13, 2, 7, -3, -1, 2, 4, -2, 2, 6, 2, 3, -1, -3, -2, 1, 8, 2, 4, -1, 1, 6, -1, -1, 1, 5, 1, 6, 2, 1, -2, 1, 5, 2, 2, -3, 1, 4, 1, 5, -2, 2, 4, -2, -2, -3, -3, -2, -1, 2, 2, 1, 157, 1, -2, 3, 1, 2, 3, -2, 1, 7, 2, 2, 3, 7, -3, 4, 1, 1, 6, -3, 4, 11, 1, 10, -1, 3, 1, 2, 4, 1, 4, 2, 4, -3, -3, -2, 1, 6, 1, 7, 2, 2, -2, 1, 4, 2, 5, 1, 11, -3, -3, -1, -2, -3, 2, 1, -2, 1, 7, 3, 2, 2, 7, -1, 3, 2, -1, 2, 1, -1, 4, 6, -3, -1, 1, 5, -1, -1, 2, 3, -1, 2, 1, -1, -1, -1, -3, 1, 27, -3, -1, 1, 6, -3, -3, 1, 11, 1, 6, 1, 5, 1, 13, -1, 2, 7, -3, 2, 12, 1, 14, 1, 4, -1, -2, 2, 1, 2, 1, 1, 7, 2, 12, -1, 2, 1, -2, 2, 2, -3, 1, 4, 1, 7, 3, 10, -3, -1, -1, -3, -2, 1, 4, -3, 1, 4, 1, 4, -1, 1, 8, -1, -2, -1, 1, 5, 1, 4, 2, 8, 3, 5, -3, -1, 1, 7, 1, 9, 1, 14, 3, -13, 1, 4, -2, 1, 7, -1, -2, -2, -3, 1, 11, -3, -1, 1, 6, 1, 15, 1, -9, -1, 1, 4, 2, 3, 1, 5, -1, -3, 2, 1, -2, -2, 2, 6, 3, 3, 2, 2, 2, 1, -3, 2, 1, -2, 1, 11, 2, 3, 2, 4, -2, 2, 3, 1, 5, 1, 9, -1, 1, 5, 4, 8, 1, 4, 2, 2, -1, 1, 4, 1, 5, -3, -2, -3, 1, 5, 1, 6, 1, 6, -1, 3, 1, 2, 1, -2, 2, 1, -3, -2, -2, -1, -1, 2, 1, 2, 4, 2, 1, 4, 2, -3, -1, -1, -1, -2, -2, -1, 2, 1, 1, 6, 1, 9, 1, 4, 1, 4, 1, 5, -1, -1, -3, -1, -2, -1, 2, 6, 2, 5, 2, 1, 2, 5, 2, 1, 1, 72, 1, -58, 3, 1, 2, 1, 3, 9, -1, -2, -3, -2, 2, 1, 3, 4, -2, 2, 5, -2, 3, 3, 1, 24, 1, 7, 1, 4, 2, 1, -1, -1, -1, 1, 6, 1, 4, 2, 1, 2, 2, 3, 1, 2, 8, -1, -2, 3, 17, 1, 6, -1, 3, 5, -2, 1, 8, 1, -139, 1, 148, -1, 1, 11, 2, 1, -2, 1, 4, 1, 4, -3, 1, 4, -1, -3, -3, 1, -109, 1, 129, 1, 9, 1, 11, 2, 1, -1, -2, -1, 2, 1, -3, 3, 1, -1, -3, 2, 3, -1, -2, 1, 5, 2, 2, -1, -1, 2, 3, -3, -3, 2, 12, -1, 1, 8, 1, 7, 3, 1, 1, 4, -1, -2, 1, 5, 2, 2, -1, -1, 2, 4, -3, -2, -3, 1, 8, 1, 10, -2, 4, 4, 1, 4, 1, 58, 2, -57, -1, 2, 4, -3, 1, 4, -1, -1, 1, 11, -1, 4, 3, -1, 2, 2, -3, 2, 3, -1, 1, 8, 1, 6, 5, 8, -2, -2, 7, 2, -1, 1, 6, -3, 3, 9, -1, -1, -1, 2, 3, -2, 2, 1, -2, -3, 1, 4, 1, 4, 2, 1, -1, -2, -1, 1, 12, 3, 1, 4, 3, -2, 1, 4, 2, 2, -2, 1, -34, 1, 42, -1, 2, 4, 1, 5, -1, 1, 4, 1, 5, -2, 1, 5, 2, 2, 2, 3, 2, 7, 3, 1, 2, 5, -1, -2, -2, 1, 5, -1, 1, 12, -1, -1, 2, 1, -2, -1, -3, 2, 11, 4, 2, -3, 5, 2, 1, 4, -2, -2, 3, 5, -2, 1, 18, -3, 1, 4, -1, -1, -1, 1, 4, 3, 4, 1, 4, -3, 3, 1, 3, 1, 3, 5, -1, -1, 2, 11, -2, -1, -2, -1, -3, -2, -1, -1, 1, -96, 1, 113, 2, 1, 2, 6, -1, -3, 3, 2, 2, 2, 1, 4, 2, 4, -1, -1, 1, 4, 2, 5, 2, 1, 2, 6, 3, 1, -1, -2, -1, 1, 7, 1, 10, 1, 4, -3, 2, 2, 1, 9, 2, 1, 1, 8, 7, 7, 2, 1, -3, -2, -1, 3, 1, 1, 4, -1, -2, -3, 3, 4, -2, -3, 2, 8, -1, 3, 6, -3, 2, 6, 2, 2, -1, -2, 3, 2, 2, 5, -1, -3, -1, 1, 4, -1, 1, 4, -1, -1, -2, 3, 2, 1, 4, 1, 8, 3, -8, -3, 3, 1, 2, 1, 1, 8, 2, 4, -1, -1, -2, 1, 4, -1, 1, 4, -1, -1, 4, 2, -2, -2, 2, 3, -1, -1, -1, 2, 2, -3, 1, 4, 1, 7, 1, 7, -1, 1, 4, 1, 23, 3, 1, 2, 2, 1, 7, -1, 1, 15, 2, 2, -1, 5, 9, 3, 2, 1, 7, -2, 1, 8, 3, 7, -3, -1, 1, 9, 1, 4, 3, 6, 2, 5, 3, 1, -1, -3, 3, 5, 3, 7, -2, 2, 3, -3, -1, -1, 2, 2, -2, 1, 5, -2, 1, 4, 3, 2, 3, 4, 1, 7, -2, -1, -2, -1, 4, 4, 1, 11, -3, -2, 2, 3, 2, 5, 2, 2, 1, 4, 1, 10, 4, 3, 1, 4, 5, 23, 1, 12, -3, -1, -1, -3, -1, -2, -2, -3, -1, 2, 4, -1, 1, 7, 2, 1, 2, 1, 1, 8, -1, -1, -1, -1, 2, 4, -2, 1, 5, -1, 2, 5, -1, -2, -1, -1, -1, 2, 3, 1, 4, 3, 2, 2, 3, -3, -3, -1, 3, 13, 3, 1, 3, 2, -2, -2, 1, 4, 2, 3, -1, 2, 3, -1, 1, 5, 1, 7, -1, 2, 4, -3, 2, 2, -3, -2, 1, 4, -2, 3, 1, 1, 6, 3, 1, -1, 1, 5, -1, 1, 12, -3, 3, 3, 1, 5, -2, 2, 5, 1, 4, 1, 5, 1, 10, 2, 1, 1, -22, 1, 34, -2, 1, 6, 1, 4, 5, 5, -1, 3, 9, 1, 4, 1, -13, 1, 16, 1, 4, 1, 9, 1, 8, 2, 1, -2, -1, -2, 2, 2, 1, 5, -1, -1, 2, 4, 1, 6, 2, 1, 2, 152, 2, 3, 1, 6, -1, -1, -1, -3, -1, 2, 1, 2, 2, -2, -1, 1, -5, 2, 9, -1, 2, 1, -3, 1, 5, 2, 1, 1, 4, -2, 2, 7, -3, 1, 4, 2, 1, 1, 5, 2, 1, 1, 7, 2, 20, 2, 10, -2, -1, -3, 1, 6, 1, -2, -3, -3, -3, 1, 6, -3, 2, 2, -1, -2, 2, 1, 2, 5, -1, -1, 1, 5, 1, 8, 1, 4, -3, 1, 73, -3, -2, -1, 1, 16, -2, -1, -3, 1, 4, 2, 2, -3, 3, 8, 1, 5, 2, 4, -2, -2, -2, -1, -1, -1, 1, 4, 4, 4, -1, -3, -2, 2, 2, -1, -1, 2, 10, -1, 1, 4, -3, 1, -53, 2, 52, -1, 1, 8, -3, 3, 2, 1, 4, 1, 5, -2, -1, 4, 9, 2, 2, 1, 9, -1, 4, 2, -3, 2, 2, 1, 9, 3, 1, 1, 4, 4, 6, 2, 2, 1, 6, 2, 2, 3, 1, 3, 7, 2, 6, 1, 5, 1, 6, -1, -2, 2, 4, 2, 1, -3, 1, 4, -1, 2, 3, 1, 4, -1, 2, 4, 2, 4, 2, 1, -2, 1, 7, -1, -2, 1, 7, 1, 11, 1, 5, 2, 1, 1, 5, 2, 1, 1, -14, 1, 18, -1, 2, 4, 2, 6, 3, 5, 1, 5, 2, 1, -1, -1, 2, 1, 3, 3, 4, 5, -2, 2, 5, -1, -3, 1, 7, 5, 1, -2, 2, 4, 1, 6, 1, 55, 2, 2, 3, 2, 2, 14, -1, 1, 5, 2, 1, 1, 4, 2, 3, -1, -2, 2, 1, -1, 1, 10, 2, 2, -3, 1, 5, -2, 2, 3, 1, 4, -2, -3, -1, -3, -3, 1, 11, -2, 2, 12, 1, 5, 1, -6, 2, 1, 2, 5, -2, 1, 7, 2, 3, 1, 7, 1, 14, -1, 1, 4, 2, 3, 1, 4, -3, -3, 1, 4, 1, 11, -2, 2, 2, -1, -1, 1, 4, 3, 1, -1, 3, 4, -2, 1, 10, 3, 1, -1, 1, 6, 1, 14, 1, -15, 3, 4, 2, 1, 1, 12, 3, 1, 2, 2, -1, 1, 5, 1, -20, 1, 35, 1, -12, 2, 3, -3, 3, 9, 3, 3, -1, 1, 4, -2, -3, 3, 1, -1, -1, -1, -1, 1, 4, 2, -4, -3, -1, 2, 4, -1, -2, 2, 1, 2, 1, 2, 1, 1, 5, 2, 3, 1, 6, -3, -3, 3, 1, 1, 5, -2, -2, 1, 5, 1, 6, 3, 4, 1, 5, -1, 2, 1, -3, -3, -2, 3, 1, -2, 1, 5, -2, 1, 4, -1, 3, 3, 4, 1, -2, 3, 4, -1, 2, 2, -1, 2, 13, -2, 2, 1, -3, 2, 5, 2, 3, 6, 1, 1, 5, -1, -1, -1, 2, 2, 4, 2, 2, 1, -1, -3, 2, 1, -2, -1, 2, 3, 4, 5, -1, 3, 5, -2, 2, 1, 3, 1, -1, -1, -1, 2, 1, 2, 2, -2, 3, 2, -1, 2, 6, 2, 2, 2, 2, -3, 3, 1, 3, 4, 5, 4, 3, 1, -1, 3, 8, 2, 2, -3, 1, 4, -1, 2, 5, 2, 3, 2, 1, -2, -3, -2, -3, -1, 4, 1, 5, 1, 4, 1, 4, 2, -1, -2, -1, 3, 1, 2, 2, 3, 1, -1, -1, 2, 1, -3, -1, -1, 1, 8, -1, 2, 3, -1, 1, 5, 1, 4, -3, 2, 2, 4, 6, -1, 2, 2, -1, 2, 1, 2, 8, 2, 1, 3, 15, 3, 6, -2, 2, 1, -1, -3, 2, 5, -1, 2, 1, -2, 3, 1, 2, 1, -1, -3, -2, 4, 1, 1, 5, 2, 1, -1, -1, -2, -2, -2, -2, -2, -2, 2, 1, -1, -1, -2, 3, 8, -3, 1, -18, 1, 23, 4, 2, 5, 1, 1, 5, 1, 5, -2, 2, 1, -2, 2, 3, 1, 17, 2, -3, 2, 1, -1, 2, 3, -1, 2, 3, 3, 3, 3, 5, 1, 7, 2, 14, 4, 1, 1, 6, -3, 1, -3, 1, 5, -1, -2, -1, -1, 1, 8, -3, -2, -2, -1, -1, 1, 4, -2, 3, 1, 2, 1, 1, 17, 1, -2, 2, 244, 1, 4, 1, 5, -3, 3, 3, 3, 14, -1, 1, 4, -2, 2, 1, 1, 7, -1, -3, -2, -1, 1, 6, 2, 1, -1, 4, 4, 2, 5, 4, 2, -3, -1, 2, 54, -3, 3, 1, 1, 5, 1, 4, -1, 4, 3, 2, 1, -3, 1, 16, -1, 3, 1, 1, 8, 1, 12, 1, 5, 2, 6, 2, 1, 4, 1, 1, 4, 1, 7, 1, 4, -3, -2, -1, 3, 4, -2, 2, 4, -3, 1, 6, 1, 15, 1, 7, 1, -14625, 1, 14629, -1, 3, 2, 1, 9, 1, 5, -1, 1, 8, 2, 7, -1, -3, 2, 16, -1, 3, 3, 1, 4, 1, 8, -1, 1, 13, -1, 1, 6, 2, 3, 1, 5, 2, 1, 2, 1, 1, 7, -3, -2, -3, 1, 4, 3, 2, -2, -1, 2, 1, 1, 8, 3, 11, 2, 1, 2, 3, -2, 1, 9, -1, 2, 2, 2, 2, 3, 1, -1, 2, 1, -1, 2, 2, -1, 2, 1, 3, 1, 2, 1, -2, 3, 2, 2, 3, -1, 1, -6, 1, 5, -2, 1, 10, -1, -2, 2, 2, -1, 1, 12, -2, 1, 14, 2, -13, 1, 5, -1, 1, 5, -1, -1, -2, -2, 1, 4, 3, 2, 2, 1, -1, 1, -17, 1, 24, 1, 5, -2, -2, 3, 6, 2, 2, 2, 1, 2, 7, 2, 1, -3, -1, 1, 62, 2, 1, -1, -3, 2, 2, 2, 1, -3, -2, -2, -2, -3, 1, 20, -1, 3, 1, -2, 1, 8, -2, 1, 11, 2, 4, 1, 8, 3, 3, 3, 2, -2, -2, 2, 3, -3, 5, 5, 4, 3, 2, 3, 3, 4, 2, 4, 1, 5, 2, 3, 2, 1, 3, 1, 1, 58, -1, -1, 1, 6, 3, 9, -2, 2, 3, -2, -1, -3, 1, 5, 2, 9, 2, 4, -1, -1, 1, 8, 3, 2, -3, 2, 3, -3, 2, 3, 3, 3, 2, 6, 2, 3, 1, 4, 1, 7, -1, 3, 1, -2, 2, 5, 1, 4, 2, 1, -1, 1, 14, 1, -7, -2, 3, 5, -1, -2, -2, -1, 1, 6, 1, 76, -1, 2, 1, -2, 3, 1, -2, -1, 2, 2, -1, -1, -2, -1, 1, 5, -1, -1, 3, 2, 2, 3, -3, 2, 3, -1, -1, -2, 2, 5, -1, 2, 3, -2, 7, 1, 2, 2, 4, 1, -1, -1, -3, -2, 2, 1, -3, 1, 5, 1, 4, -1, 3, 5, -1, 2, 1, -2, 1, 10, 2, 2, 3, 8, -3, -2, -2, -1, 2, 1, -1, 5, 1, 1, 4, -1, 3, 1, 2, 5, 4, 3, 3, 1, -1, 2, 1, -3, 1, 5, 2, 2, 2, 7, -1, -2, 3, 3, 2, 4, 2, 2, 2, 1, -1, 2, 5, 1, 5, -1, 2, 6, 1, 4, -1, 1, 5, -1, 2, 2, -3, -3, 4, 3, -2, 2, 1, -1, 1, 8, -3, -1, 1, 4, 3, 1, -1, -1, 2, 3, 5, 2, 1, 6, 3, 3, 1, 5, -3, 3, 1, 2, 3, 3, 3, 2, 2, -1, -1, -2, 3, 1, -3, 2, 5, 1, -15, 1, 14, 1, -4, 1, 5, -1, -1, -2, -1, -3, 1, 106, 1, 11, 1, 4, -1, 1, 17, 1, -10, 1, 14, 2, 5, 3, 3, 2, 16, 3, 1, 1, 5, -1, 1, 8, 1, -9, 2, 4, -3, -2, 2, 8, 1, 10, -3, 1, -2, -2, 3, 3, 1, 4, 2, 5, 2, 3, -1, 2, 4, -1, -3, 2, 2, 2, 3, 4, 1, 1, 8, 1, 8, -1, -1, -2, -3, -3, -2, -2, -3, -3, 2, 1, 4, 9, -2, 3, 3, 1, 4, -1, -1, -1, -2, -1, 2, 2, 1, 9, 1, 11, 1, -9, 1, 4, 1, 6, 3, 1, 2, 2, -2, 2, 2, 3, 92, -3, 4, 1, -1, 2, 6, 1, 6, -1, -2, -2, 1, 5, -3, -3, 3, 1, 3, 2, 1, 16, -1, -2, 1, 9, 1, 9, 1, 4, -2, 3, 4, 3, 1, -2, -2, 1, 6, 2, 2, 1, 5, 4, 5, -1, 2, 1, 3, 1, -3, -2, -3, 2, 3, -3, 2, 1, -1, -2, 2, 1, 2, 1, -1, -1, 5, 1, 1, 11, 4, 1, -1, 2, 2, 2, 9, 5, 3, -1, -1, 1, 4, -2, 4, 17, -1, 2, 1, 1, 6, 3, 2, -1], "euc-kr": [2, 44034, 2, 1, 5, 4, 1, 8, 2, 5, 3, 1, 7, 1, -2, 3, 3, 0, 6, 3, 0, 2, 2, 3, 1, 10, 1, -1, 6, 1, -1, 0, 6, 2, 0, 3, 1, 19, 1, 2, 2, 2, 1, -2, 5, 1, -2, 2, 4, 3, 4, 3, 1, 7, 1, -2, 6, 3, -3, 2, 1, 7, 2, -2, 3, 3, 2, 1, 3, 1, 3, 1, 8, 1, -1, 8, 1, 2, 2, 2, 1, -2, -1, 2, 1, -3, -1, 5, 2, 2, 2, 3, 1, -1, 5, 1, -2, -1, 6, 1, 3, 1, 3, 1, 8, 1, 2, 1, 6, 2, 0, 6, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 3, 1, 3, 1, 0, 6, 8, 1, -1, 8, 1, 2, 2, 2, 1, 4, 4, -3, -1, 5, 2, 2, 2, 3, 1, 11, 1, 6, 2, 18, 1, 8, 1, 2, 2, 3, 1, 7, 1, -2, 8, 1, 3, 1, 3, 1, 19, 1, 2, 2, 2, 1, 6, 3, -2, -1, 6, 1, 8, 1, 0, 6, 19, 0, 2, 2, 2, 1, -2, 2, 1, 0, 6, 3, 0, -2, -1, 3, 2, -1, -3, 3, 1, -1, 5, 1, -2, 3, 3, 2, 1, 2, 2, 3, 1, 7, 1, -2, 6, 3, 6, 2, 47, 1, -3, 3, 1, 7, 1, -2, 6, 3, 2, 2, 11, 1, 2, 1, -1, 6, 1, 3, 1, 3, 1, 9, 1, 0, 6, 1, 0, 4, 2, 2, 1, 19, 1, 0, 6, 8, 0, 2, 2, -1, -1, 7, 1, -2, -1, 4, 3, 6, 2, 11, 1, 6, 2, 19, 2, 6, 1, 3, 1, 3, 1, 7, 1, 3, 2, 6, 1, 27, 1, 2, 2, 3, 1, 6, 1, -3, -1, 5, 2, 7, 1, 5, 1, 0, 6, 6, 0, 6, 2, 2, 2, 3, 1, 7, 1, 2, 2, 0, 6, 7, 1, 3, 1, 3, 1, 7, 1, 10, 2, 27, 1, 2, 2, -1, -1, -1, 4, 1, -3, -1, 3, 1, 30, 1, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, -3, 2, 1, 5, 4, -2, 1, 5, -1, 2, 3, 3, 1, 7, 1, -2, 6, 3, -2, 0, 6, 1, 0, 3, 1, 7, 1, 4, 1, 11, 1, 0, 6, 23, 0, -2, 3, 2, -1, 4, 2, -2, 5, 3, 2, 3, 3, 1, 7, 1, -2, 6, 3, 2, 2, 3, 1, 7, 1, 2, 2, 2, 2, 3, 1, 3, 1, 23, 1, 2, 2, 3, 1, -1, 5, 1, -2, -1, 4, 1, 3, 3, 3, 1, 11, 1, 16, 1, 0, 6, 19, 0, 3, 1, 3, 1, -1, 0, 6, 6, 0, -2, 8, 1, 2, 2, 3, 1, 8, 1, -1, -1, 6, 1, 2, 2, 2, 1, 7, 2, -2, -1, 6, 1, 19, 1, 7, 1, 27, 1, 3, 1, 3, 1, 7, 1, 10, 2, 6, 2, 7, 1, 3, 2, 5, 1, 0, 6, 1, 0, 2, 2, 3, 1, 5, 3, -2, -1, 3, 2, -1, 3, 1, 3, 1, 3, 1, 0, 6, 16, 0, 2, 2, 3, 1, -1, 5, 1, -2, -1, 4, 1, -1, -3, 2, 1, 3, 5, -3, 3, 5, 2, 3, 3, 1, 7, 1, -2, 6, 3, 55, 1, -3, 2, 1, -2, 4, 2, -2, -1, -1, 2, 1, -1, 2, 2, 3, 1, 7, 1, -2, 6, 3, -1, 0, 6, 2, 0, 3, 1, 11, 1, 6, 2, 3, 1, -1, 0, 6, 22, 0, 2, 2, 2, 1, -2, -1, 3, 1, -2, -1, -1, -1, 2, 1, 3, 1, 3, 1, 19, 1, 19, 1, 7, 1, 3, 1, 3, 1, 7, 1, -2, 8, 1, 27, 1, 2, 2, 3, 1, 7, 1, -2, -1, -1, 0, 6, 5, 0, 19, 1, 2, 1, 0, 6, 5, 0, 20, 1, 6, 1, 3, 1, 3, 1, 8, 1, -1, -1, 6, 1, 3, 1, 3, 1, 7, 1, 4, 1, 6, 1, 2, 2, 2, 1, -2, 5, 1, -2, -1, 6, 1, 27, 1, 2, 2, 2, 1, 7, 2, -2, 5, 4, 2, 2, 3, 1, 7, 1, -2, -3, 0, 6, 4, 0, 2, 3, 3, 1, 7, 1, -2, 9, 3, 0, 6, 53, 0, 2, 2, 3, 1, -1, 4, 2, -2, 5, 3, 2, 3, 3, 1, 7, 1, -2, 6, 3, 19, 1, 35, 1, 2, 2, 3, 1, 5, 1, 0, 6, 7, 0, 6, 1, 7, 1, 6, 1, 0, 6, 13, 0, 27, 1, 3, 1, 51, 1, 2, 2, 3, 1, 6, 1, 4, 2, 34, 1, 9, 1, 0, 6, 18, 0, 3, 1, 3, 1, 2, 1, 0, 6, 5, 0, 3, 2, 34, 1, 2, 2, 2, 1, 7, 2, -2, 8, 1, 3, 1, 3, 1, 7, 1, 10, 2, 3, 1, 3, 1, 7, 1, -2, -1, 6, 1, 2, 2, 3, 1, 7, 1, -2, 3, 4, 2, 4, 3, 1, 7, 1, -2, 6, 3, 2, 2, 9, 1, 0, 6, 5, 0, -1, 20, 1, 0, 6, 14, 0, 2, 2, 3, 1, 7, 1, -2, 5, 3, 2, 3, 3, 1, 7, 1, -2, -1, 6, 1, 2, 2, 3, 1, 7, 1, -2, 6, 3, 3, 1, 12, 1, -1, 8, 1, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 3, 1, 16, 1, 18, 1, 0, 6, 8, 0, 7, 1, 3, 1, 3, 1, 5, 1, 0, 6, 2, 0, -2, -1, 6, 1, 3, 1, 3, 1, 8, 1, -1, -1, 6, 1, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 19, 1, 7, 1, 27, 1, 2, 2, 3, 1, 7, 1, 2, 1, -1, 6, 1, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 2, 2, 3, 1, -1, 0, 6, 6, 0, -2, -1, 2, 2, 16, 2, 0, 6, 13, 0, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 2, 2, -1, 5, 5, -2, -1, 2, 2, -1, 2, 3, 3, 1, 7, 1, -2, 5, 4, 6, 2, 12, 1, 34, 1, 2, 2, 3, 1, -1, 5, 1, -2, -1, 4, 2, 2, 3, 3, 1, 7, 1, -2, 6, 3, 0, 6, 2, 2, 3, 1, 10, 1, -3, 4, 1, 6, 1, 0, 6, 21, 0, -2, 3, 2, -1, 5, 1, -2, -1, 6, 1, 3, 1, 15, 1, 34, 2, 3, 1, 3, 1, 8, 1, -1, -1, 6, 1, 3, 1, 3, 1, 8, 1, -1, 8, 1, -3, 2, 1, 5, 4, -2, -1, 3, 1, -1, 2, 2, 0, 6, 1, 0, 3, 1, 8, 1, -1, 8, 1, 5, 1, 0, 6, 22, 0, 3, 1, 3, 1, 19, 1, 3, 1, 3, 1, 7, 1, 2, 1, 8, 1, 3, 1, 3, 1, 7, 1, 2, 1, 36, 1, 2, 2, 2, 1, -2, 5, 1, -2, -3, -1, 2, 1, 2, 5, 4, 5, -2, -1, 3, 1, 2, 1, 2, 2, -1, 0, 6, 2, 0, 7, 1, -2, 3, 3, 2, 1, 2, 2, 9, 1, 0, 6, 3, 0, 38, 1, 2, 2, 2, 1, -2, 5, 1, -2, -1, 5, 2, 2, 2, 2, 1, 7, 2, -2, 6, 3, 2, 2, 3, 1, 8, 1, -1, 3, 3, 2, 1, 3, 1, 23, 1, -3, 3, 1, 7, 1, -2, -1, 6, 1, 3, 1, 9, 1, 0, 6, 6, 0, 7, 1, 13, 1, 0, 6, 6, 0, 7, 1, 2, 2, 3, 1, 7, 1, 10, 2, 3, 1, 23, 1, 2, 2, 2, 1, 5, 4, -2, -1, 3, 1, -2, 7, 1, 11, 1, 7, 1, 27, 1, 2, 2, 3, 1, 12, 1, 6, 1, -1, 0, 6, 2, 0, 3, 1, 7, 1, 2, 1, -1, 6, 1, 2, 2, 3, 1, 0, 6, 7, 1, -2, 36, 1, 2, 2, 3, 1, -1, 5, 1, -2, -1, 4, 3, 2, 2, 3, 1, -1, 5, 1, -2, 5, 3, 2, 3, 3, 1, 7, 1, -2, 6, 3, 14, 2, 39, 1, 2, 2, 0, 6, 2, 1, 7, 2, 2, 1, 6, 3, 9, 1, 0, 6, 11, 0, 6, 1, 14, 2, -2, 34, 3, 2, 2, 3, 1, 7, 1, 3, 2, 62, 1, 9, 1, 0, 6, 18, 0, 8, 1, 0, 6, 12, 0, 6, 1, 2, 2, 3, 1, 7, 1, 2, 1, -1, 90, 1, 20, 1, 6, 1, 3, 1, 0, 6, 3, 1, 7, 1, 16, 2, 0, 6, 22, 0, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, -2, 2, 2, 5, 4, -2, 3, 3, 2, 1, 2, 2, 3, 1, 7, 1, -2, 6, 3, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 3, 1, 3, 1, 7, 1, 4, 1, 6, 1, 2, 5, -2, 4, 2, -2, 4, 3, -1, 2, 2, 3, 1, 7, 1, -2, 6, 3, 2, 2, 0, 6, 3, 1, 7, 1, -2, 6, 3, 3, 1, 3, 1, 3, 1, 0, 6, 9, 0, 6, 1, -3, 3, 1, -1, 5, 1, -2, -1, 3, 1, 2, 1, 2, 2, 3, 1, 12, 1, 6, 1, 3, 1, 3, 1, 7, 1, 2, 1, 7, 2, 3, 1, 3, 1, 7, 1, -2, 8, 1, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 2, 2, 2, 1, 7, 2, -2, -1, -1, -1, -2, 17, 1, 0, 6, 2, 0, 7, 1, 2, 2, 3, 1, 7, 1, 4, 1, -1, 0, 6, 5, 0, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 6, 2, 7, 1, 2, 1, -1, 6, 1, 2, 2, 3, 1, 6, 2, -2, -1, 34, 1, 2, 2, 2, 1, 6, 2, -3, -1, 4, 1, -1, -2, 3, 2, 7, 1, 2, 2, 5, 2, 2, 3, 3, 1, 7, 1, 2, 2, 9, 2, 0, 6, 18, 0, 8, 1, 0, 6, 26, 0, 2, 2, 3, 1, -1, 5, 1, 2, 2, 6, 2, 3, 1, 3, 1, 51, 1, 23, 1, 2, 2, 2, 1, -2, 5, 1, 3, 2, 6, 1, 2, 2, 6, 1, 0, 6, 9, 0, 7, 1, 10, 1, 0, 6, 9, 0, 7, 1, 3, 1, 3, 1, 7, 1, 10, 2, 27, 1, 2, 2, 3, 1, 7, 1, 3, 2, 6, 1, 19, 1, 7, 1, 27, 1, 3, 1, 9, 1, 0, 6, 26, 0, 0, 6, 9, 0, 6, 1, 2, 2, 3, 1, -1, 4, 1, 10, 3, 3, 1, 3, 1, 7, 1, 11, 1, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 2, 2, -3, 4, 3, -3, 3, 3, -2, 2, 2, 3, 1, 7, 1, -2, 6, 3, 2, 2, 3, 1, 2, 1, 4, 1, -2, -1, 3, 1, -1, 3, 2, 3, 1, 8, 1, 10, 1, -2, 0, 6, 1, 0, -2, 5, 4, 1, 7, -1, -1, 2, 2, 3, 1, 7, 1, -2, -1, 2, 1, 0, 6, 4, 0, -3, 3, 1, -1, 4, 2, 3, 6, 3, 4, 3, 1, 7, 1, -2, 7, 2, 2, 2, 3, 1, -3, 2, 1, -3, -1, -1, 4, 1, 2, 2, 3, 1, 7, 1, -2, 6, 3, 2, 2, 11, 1, 2, 1, -1, 6, 1, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 2, 2, 3, 1, 5, 3, -2, -1, 6, 1, -2, 0, 6, 1, 0, 3, 1, 7, 1, 2, 2, 6, 2, 2, 2, 3, 1, 2, 1, 0, 6, 5, 0, 3, 2, 6, 1, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 2, 2, 3, 1, 7, 1, -2, -1, -1, 4, 1, 2, 2, 3, 1, 5, 1, -1, -2, -1, 3, 8, 3, 1, 7, 1, 2, 1, 8, 1, 2, 2, 3, 1, 4, 3, -3, 3, 4, -1, 2, 2, -1, -3, 5, 1, -2, 5, 4, 2, 2, 3, 1, 7, 1, -2, 6, 3, 2, 2, -1, -1, 7, 1, 4, 1, 0, 6, 6, 1, 3, 1, 3, 1, 14, 1, 0, 6, 5, 0, 2, 2, 3, 1, -1, 5, 1, -2, -1, 5, 2, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 3, 1, 3, 1, 7, 1, 2, 2, 6, 2, 27, 1, 2, 2, 3, 1, -1, 5, 1, -2, -1, 3, 3, 6, 3, 8, 1, -1, -1, 6, 1, 19, 1, 4, 2, 0, 6, 2, 0, 3, 1, 3, 1, 7, 1, -2, -1, 6, 1, 2, 2, -1, 0, 6, 15, 0, 6, 1, 2, 2, 3, 1, 5, 3, -2, 3, -39183, "t20AgVqpZw8W_9sAAgD2AAAgAOAw0CAC3SP-AAAAEAA", 10, -14, "sSUfaAMAuBV7gQDPJ7QAA1z934Rs7wRZ8FSTAAAAIgAAAADeIAABAN4AACcA_AAB_wAAAN4g", "$6", "kv0AAQB-VgCuIt8X9QDbAnoA-gCm_v0AuS0hAAAAAA_yAAAAAAAAAAAAAAAAAAAAAADdyg", 6, 1, 19, 1, 0, 6, 7, 1, 19, 1, 0, 6, 8, 0, 2, 2, 3, 1, 7, 1, -2, 8, 1, 3, 1, "0gErArCpaBAE_P7eIsUdEF3i_ZRkJpD-9v6t-wADAfs1LtosAMARAAL-_gK-pv4NAZdpAHMBAfwB1PsAARKc-bBanxVIigEhAAEA3v8DAAAAAP4C_gACIAAA3iH_BQAAAAEAAAAAAPwDAAAAAAAAAAAAAAEAAAAA2iAAAQAAAAAFAAAADADvEu4SAO7_4A", 0, 23, 3, 51394, 7, 1, 11, 1, 2, 2, 3, 1, 0, 6, 7, 1, -2, -1, 17, 1, 0, 6, 17, 0, 2, 2, 2, 1, -2, 5, 1, -2, -1, 2, 2, -2, 59, 13605, 1, 170, 33, -170, 1, 133, 2, -13830, -1, -1, 2, 1, 4, 1, -2, 6, 3, 2, 2, 3, 1, 4, 1, 0, 6, 3, 0, -2, 6, 3, 3, 1, 13, 1, 0, 6, 3, 0, 29, 1, 94, -39190, 5, 39096, 2, 2, 3, 1, 7, 1, -2, 6, 3, 2, 1, 0, 6, 18, 0, 6, 1, 2, 1, 0, 6, 17, 0, 15, 1, 10, -43320, 0, 5, 10, -26, 0, 7, "$1", 0, 8, "$2", 0, 6, 20, 43326, 2, 2, 3, 1, -1, 0, 6, 6, 0, -2, -1, -1, 4, 1, 6, 2, 7, 1, 0, 6, 4, 0, 7, 1, 19, 1, 2, 1, "$3", "$4", 8, -42440, 0, 26, 5, 42432, 3, 1, 3, 1, 7, 1, 8, 2, 0, 6, 23, 0, 3, 1, 0, 6, 3, 0, 2, 2, 3, 1, 7, 1, 3, 2, 6, 1, 8, 1, 3, -38872, "E4QrIRIA", 4, -34, 10, -14, 1, 39, 3, -62, 1, 63, 2, -72, 1, 62, 2, -34, 10, 7, 5, -58, 6, 53, 5, -48, 1, -4719, 2, 4761, 3, -56, 1, 73, 1, -18, 3, -25, 1, 43, 4, -51, "3fIC7wUS6TMAAAAAAAA", 0, 15, 11, 38822, 15, 2, 0, 6, 19, 0, 7, 1, 0, 6, 20, 0, 12, 1, "xgnZewAAAAE", 0, 1, 1, 11, 0, 1, "PwGWeWcjh-MBAP8B_wABAA", 0, 1, 28, 12565, 26, -3500, 15, -138, "vZUAZwEAIQDfAA", 4, 8348, 15, 43622, 11, 1, 0, 6, 4, 0, 2, 1, -1, 19, 1, 0, 6, 15, 0, 2, 2, 3, 1, 7, 1, 3, 2, 2, 2, "5ireNgkBBAcBtVqLHmjj_QAB_wEAAAAAAP8B_wABAAA", 28, 12470, 26, -3456, 15, -66, 1, -9162, 2, -8, 1, 8128, 1, 10, 4, 1, 2, 43936, 2, 3, -1, -1, 7, 1, -2, 5, 4, 2, 2, 3, 1, 2, 1, 0, 6, 5, 0, -2, 6, 3, 3, 1, -1, -1, 7, 1, 2, 1, 0, 6, 2, 0, 30, 1, 83, -40019, 0, 11, 4, 39936, 2, 2, 3, 1, 7, 1, -2, 6, 3, 2, 2, -1, 0, 6, 2, 0, 7, 1, -2, -1, 6, 1, 3, 1, 6, 1, 0, 6, 9, 0, 7, 1, 3, 1, 13, 1, 86, -40029, 0, 8, 3, 39943, 6, 1, 2, 2, 3, 1, 7, 1, -2, -1, 3, 1, 0, 6, 3, 0, 3, 1, 3, 1, 12, 1, 5, 1, 0, 6, 29, 0, 3, 1, "$C", 0, 15, "$c", 0, 13, 3, 1, 7, 1, -2, -1, 6, 1, 8, 1, 0, 6, 7, 0, 11, 1, 2, 2, 3, 1, 3, 1, 0, 6, 4, 0, -2, -1, 6, 1, 19, 1, -1, 0, 94, 6, 0, 3, 1, 17, 1, 0, 6, 6, 0, 3, 1, 3, 1, 7, 1, -2, -1, 5, 1, 0, 6, 1, 0, 3, 1, 3, 1, 7, 1, 4, 1, 6, 1, 2, 2, 3, 1, 3, 1, 0, 94, 4, 0, -2, -1, 20, 1, 0, 6, 14, 0, 2, 2, 2, 1, 6, 3, -2, -1, 0, 6, 6, 1, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 2, 2, 3, 1, -1, 0, 94, 6, 0, -2, 6, 3, 13, 2, 0, 6, 6, 0, 20, 1, 0, 6, 14, 0, 2, 2, 2, 1, 7, 2, -2, 6, 3, 2, -8960, -2, 4, 2, 8, 5, 5, 1, -2, -3, 2, 7, 3, 1, 2, 6, -2, -3, 1, 10, -1, 1, 6, -3, -3, 2, 19, -2, 2, 2, -1, 2, 5, 4, 1, 4, 2, -3, -3, 2, 7, 3, 1, 3, 6, -1, 2, 2, 2, 7, 3, 1, -3, -2, -3, -3, 1, 8, -1, 2, 8, -2, 2, 2, -1, -1, 3, 2, -1, 2, 1, 2, 5, -2, -3, -1, 2, 8699, 3, 1, 7, 1, -2, -1, 6, 1, 3, 1, 3, 1, 0, 6, 7, 1, -2, 6, 3, 12, 1, 0, 6, 15, 0, 2, 2, 3, 1, 7, 1, -2, -1, 3, 1, 2, -8801, -1, -1, 1, 6, -3, -3, 1, 8, 2, 2, 2, 6, -2, -3, 2, 7, -1, -1, 1, 6, -3, -3, 1, 8, -1, 2, 8, -2, 4, 2, 3, 4, -1, 2, 1, 2, 5, -2, -3, 2, 11, 1, 6, 1, 18, 2, 8, -2, -3, 2, 7, -1, 1, 8, -3, -3, 2, 19, -2, 3, 2, 2, 6, -1, -1, 1, 6, 2, 27, -2, 2, 2, -1, 2, 5, -1, 2, 1, -3, 3, 1, -1, -3, -1, 2, 5, 3, 1, -3, 2, 2, -2, -3, 1, 7, 3, 8436, 2, 2, 3, 1, 7, 1, 4, 1, 6, 1, -1, 0, 6, 19, 0, 6, 1, -1, 0, 6, 6, 0, 19, 1, 7, 1, 1, -8531, 3, 1, 2, 6, 1, 6, 3, 47, -1, -3, 2, 7, 3, 1, 2, 6, -2, 1, 11, -2, -1, 1, 6, -3, -3, 2, 10, 1, 4, -2, 2, 27, -2, -1, -1, 2, 7, -1, 3, 1, 2, 4, 1, 6, 2, 11, 2, 6, 1, 19, 1, 6, -3, -3, 2, 7, -3, 1, 6, 2, 27, -2, -3, 3, 6, -1, 2, 1, 1, 5, 1, 7, 2, 11, 2, 6, -2, -3, 2, 7, -2, 1, 7, -3, -3, 2, 7, 1, 10, 2, 27, -2, -1, -1, -1, 3, 4, -1, -1, 20, 8050, 2, 2, 3, 1, -1, 0, 6, 6, 0, -2, -1, 6, 1, 3, 1, 3, 1, 6, 1, 0, 6, 6, 0, 6, 1, 20, 1, 1, -8144, 2, 30, -2, -3, 2, 7, -1, -1, 3, 6, -1, 4, 2, 2, 5, 5, 1, -1, 3, 1, -2, -3, 2, 7, 3, 1, 2, 6, -2, -3, 1, 7, 1, 4, 2, 34, 2, 1, -3, 2, 1, 2, 4, 3, 1, 3, 5, -2, -3, 2, 7, 3, 1, 2, 6, -2, -3, 2, 7, 2, 2, -2, -3, -3, 2, 23, -2, -3, -1, 2, 5, -1, -1, 3, 4, -3, -3, 1, 11, 1, 35, -3, -3, 2, 7, 6, 7760, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 0, 6, 3, 1, 3, 1, 7, 1, 11, 1, 2, 2, 0, 6, 3, 1, 7, 1, 3, 2, 19, 1, 1, -7862, 2, 8, -2, -3, 1, 8, -1, -1, 2, 6, -2, 2, 2, 2, 7, -1, -1, 1, 6, 1, 19, 1, 7, 1, 27, -3, -3, 2, 7, 2, 10, 1, 6, 2, 7, -3, 2, 6, -2, 3, 3, 2, 5, -1, 2, 1, -3, -1, -3, -3, 2, 19, -2, -3, -1, 2, 5, -1, -1, 1, 4, 3, 1, -1, 5, 2, 3, 3, 5, 1, 3, 3, -2, -3, 2, 7, 3, 1, 1, 6, 3, 55, -1, 2, 2, 2, 1, 2, 4, 15, 7471, 2, 2, 3, 1, 6, 1, 0, 6, 1, 0, -2, -1, 6, 1, 2, 2, 3, 1, 6, 2, -2, 5, 3, 0, 6, 1, 0, 2, 2, 3, 1, 7, 1, -2, 6, 3, 12, 1, 1, -7582, -1, -1, -2, 2, 1, -2, -3, 2, 7, 3, 1, 1, 6, -3, -3, 2, 11, 1, 6, -3, 2, 23, -2, 2, 2, -1, -1, 2, 3, -1, -1, -1, -1, -2, -3, -3, 1, 19, 1, 19, 1, 7, -3, -3, 2, 7, -1, 1, 8, 2, 27, -2, -3, 2, 7, -1, -1, 1, 6, 1, 19, 1, 7, 1, 20, 1, 6, -3, -3, 1, 8, -1, -1, 1, 6, -3, -3, 1, 7, 1, 4, 2, 6, -2, 2, 2, -1, 2, 5, -1, -1, 1, 6, 2, 27, -2, 2, 2, 2, 7, 4, 1, 2, 5, -2, -3, 8, 7116, 18, 1, 0, 6, 16, 0, 2, 2, 3, 1, -1, 4, 1, 0, 6, 1, 0, -2, 6, 3, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 3, 1, -1, 2, -7214, 3, 1, 3, 5, -2, -3, 2, 7, 3, 1, 2, 62, -2, -3, 2, 1, 2, 4, 3, 1, 3, 5, -2, -3, 2, 7, 3, 1, 1, 6, 1, 19, 2, 35, -2, -3, 1, 12, 1, 6, 1, 7, 1, 19, 1, 27, -3, 2, 51, -2, -3, 2, 6, 1, 4, 1, 34, 1, 27, -3, -3, 2, 7, -3, 2, 34, -2, 2, 2, 2, 7, -1, 1, 8, -3, -3, 2, 7, 1, 10, -3, -3, 2, 7, -1, -1, 2, 6, -2, -3, 2, 7, 4, 1, 2, 3, 14, 6614, 7, 1, 3, 1, 2, 1, 0, 6, 21, 0, 2, 2, 3, 1, 0, 6, 7, 1, -2, -1, 4, 1, -1, 3, 1, 15, 1, 2, -6712, -2, -3, 2, 7, 3, 1, 2, 6, -2, 1, 14, -1, 2, 34, -2, -3, 2, 7, 3, 1, 3, 5, -2, -3, 2, 7, -1, -1, 2, 6, -2, -3, 2, 7, 3, 1, 1, 6, -3, 1, 12, -1, 2, 8, -2, -3, 2, 7, -1, -1, 1, 6, -3, 1, 16, 1, 26, 1, 7, -3, -3, 2, 7, -1, -1, 1, 6, -3, -3, 1, 8, -1, -1, 2, 6, -2, -3, 2, 7, -1, -1, 1, 6, 1, 19, 1, 7, 2, 27, -2, -3, 1, 7, -2, -1, 2, 6, -2, -3, 2, 7, 8, 6246, 18, 1, 0, 6, 9, 0, 3, 1, 14, 1, 0, 6, -1, 6, 1, 25, 1, 1, -6335, -1, 2, 6, -2, -3, 2, 7, -1, 2, 1, 2, 2, 2, 29, -2, -3, 2, 7, -1, -1, 2, 6, -2, 5, 1, 2, 5, -1, 2, 1, -2, 3, 1, -2, -3, 2, 7, 4, 1, 2, 5, 1, 6, 1, 12, 2, 34, -2, -3, -1, 2, 5, -1, 2, 1, 3, 4, -2, -3, 2, 7, 3, 1, 2, 6, -2, -3, 3, 10, -1, 1, 4, 2, 27, 2, 1, -3, -1, 2, 5, -1, -1, 1, 6, -3, 2, 15, 1, 34, 2, 5933, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 4, 1, 0, 6, 15, 0, 7, 1, 4, 1, 0, 6, 23, 0, 2, 2, 3, 1, 4, 1, 1, -6029, -3, 1, 8, -1, -1, 1, 6, -3, -3, 1, 8, -1, 3, 8, -1, 4, 2, 2, 5, -1, -1, -3, 2, 1, -3, -3, 1, 8, -1, 1, 8, 1, 27, -3, -3, 1, 19, -3, -3, 1, 7, -2, 1, 8, -3, -3, 1, 7, -2, 2, 36, -2, 2, 2, -1, 2, 5, 3, 1, -1, -1, 5, 2, 5, 2, 2, 4, -1, -1, -3, 2, 2, -2, -3, 2, 7, 3, 1, -3, 2, 2, -2, 1, 12, 2, 38, -2, 2, 2, -1, 2, 5, -1, 3, 5621, 3, 2, 6, 1, 3, 1, 3, 1, 7, 1, -1, 0, 6, 3, 0, 6, 1, 2, 2, 2, 1, -2, 5, 1, -2, 6, 1, 0, 6, 2, 0, 3, 1, 3, 1, 7, 1, 10, 2, 2, 2, 3, 1, 2, 1, 2, -5730, 2, 5, -2, 2, 2, 2, 7, 3, 1, 2, 6, -2, -3, 1, 8, 3, 1, -3, -2, -3, 3, 23, -1, -3, 2, 7, -1, -1, 1, 6, -3, 1, 15, 1, 7, 1, 19, 2, 7, -2, -3, 2, 7, 1, 10, -3, 2, 23, -2, 4, 2, 2, 5, -1, -1, 2, 3, -1, 1, 7, 1, 11, 1, 7, 2, 27, -2, -3, 1, 12, 1, 6, -3, -3, 1, 7, -2, -1, 2, 6, -2, -3, 2, 7, -1, 2, 36, -2, -3, -1, 2, 5, -1, 3, 1, 2, 4, -2, 5, 5270, -2, -1, 6, 1, -3, 3, 1, -1, 5, 1, -2, 2, 3, 0, 6, 1, 0, 2, 1, 2, 2, 3, 1, 7, 1, -2, 6, 3, 4, 2, 0, 6, 32, 0, 1, -5378, -1, 2, 5, 3, 1, 3, 5, -2, -3, 2, 7, 3, 1, 2, 6, 1, 14, 2, 39, -2, 2, 2, 1, 7, 3, 2, 1, 6, 1, 20, 2, 6, 2, 14, 3, 1, 2, 34, -2, -3, 2, 7, -3, 1, 62, 1, 27, 1, 20, 2, 6, -2, -3, 1, 7, -2, -1, 1, 90, 1, 20, 1, 6, -3, -3, 2, 7, 2, 38, -2, -3, 2, 7, -1, -1, 2, 6, 2, 1, 4, 2, 2, 5, 3, 1, -3, 2, 2, -2, -3, 2, 7, 3, 1, 1, 6, 18, 4741, 2, 2, 3, 1, 3, 1, 0, 6, 4, 0, -2, 6, 3, 2, 2, 3, 1, 7, 1, -2, -1, -1, 0, 6, 5, 0, 3, 1, 3, 1, 7, 1, 2, 2, 6, 2, 6, 1, 1, -4850, -2, -3, 2, 7, -1, -1, 1, 6, -3, -3, 1, 7, 1, 4, 5, 6, 2, 2, 2, 1, 2, 4, 3, 1, 1, 4, 2, 1, -2, -3, 2, 7, 3, 1, 2, 6, -2, -3, 2, 7, 3, 1, 1, 6, -3, -3, 1, 12, 3, 6, -1, -3, -1, 2, 5, -1, -1, -3, 2, 2, -2, -3, 1, 12, 1, 6, -3, -3, 1, 7, 2, 2, 1, 7, -3, -3, 2, 7, -1, 2, 8, -2, -3, 2, 7, -1, -1, 2, 6, -2, 2, 2, 2, 7, -1, -1, 1, 4521, 8, 1, -1, 8, 1, 2, 2, 3, 1, 3, 1, 0, 6, 4, 0, -2, -1, 6, 1, 14, 1, 0, 6, 6, 0, 26, 1, 1, -4617, 2, 1, -1, 1, 19, 2, 7, -2, -3, 1, 7, 1, 4, 2, 6, -2, -3, 2, 7, -1, -1, 2, 6, 1, 6, 1, 7, -2, -1, 2, 6, -2, 2, 3, 2, 6, -1, -1, 2, 34, -2, 2, 2, 3, 6, -1, -1, 1, 4, 2, 1, 2, 1, -3, 2, 7, 2, 2, 3, 5, -2, -3, 2, 7, 2, 2, 1, 27, 2, 34, -2, -3, -1, 2, 5, 2, 2, 1, 6, -3, -3, 1, 51, 2, 23, -2, 2, 2, -1, 2, 5, -3, 2, 6, -2, 1, 15, 1, 7, 1, 19, 1, 7, -3, 8, 4103, 3, 1, 15, 1, 0, 6, 8, 0, 3, 1, 3, 1, 8, 1, -1, 3, 1, 0, 6, 5, 0, 2, 2, 2, 1, -2, 5, 1, -2, -1, 6, 1, 9, 1, 1, -4202, 2, 7, 1, 10, 2, 27, -2, -3, 2, 7, -3, 1, 6, 1, 19, 1, 7, 1, 27, -3, 1, 44, 2, 6, -2, -3, -1, 3, 4, 1, 10, -3, -3, 1, 7, 2, 11, -2, -3, 2, 7, -1, -1, 2, 6, 3, 2, 3, 1, 3, 4, 3, 1, 2, 3, 2, 1, -2, -3, 2, 7, 3, 1, 2, 6, -2, -3, -2, 2, 4, -1, -1, -3, 2, 1, -3, -3, 1, 8, 2, 10, 2, 2, 4, 1, 7, 5, -1, -1, 11, 3791, 15, 1, 0, 6, 19, 0, 3, 1, 3, 1, -1, 0, 6, 6, 0, 2, 1, 8, 1, 3, 1, 3, 1, 7, 1, 2, 1, -1, 2, -3885, -2, -3, 2, 7, -1, -1, 3, 6, -1, -3, 2, 1, 6, 4, 4, 3, -3, -3, 2, 7, 2, 1, 2, 7, -2, 3, 3, -1, 3, 2, -1, -1, -1, 2, 4, -2, -3, 2, 7, 3, 1, 2, 6, -2, 1, 11, -2, -1, 2, 6, -2, -3, 2, 7, -1, -1, 2, 6, -2, -3, 2, 7, -1, -1, 2, 6, -2, 3, 3, 2, 5, -1, -1, 2, 6, -2, -3, 2, 7, 2, 2, 1, 6, 6, 3605, 3, 1, 3, 1, 7, 1, -2, 6, 1, 0, 6, 26, 0, 0, 6, 4, 0, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 2, 2, 3, 1, 3, 1, 1, -3707, -2, -3, 2, 7, -3, 2, 6, -2, -3, 2, 7, -1, -1, 2, 6, -2, -3, 2, 7, -1, -1, -1, 2, 4, -2, -3, 1, 5, 2, 1, -1, 8, 1, -3, -3, 1, 7, -2, 2, 8, -2, 3, 3, 3, 4, 4, 1, -3, 2, 1, -2, 3, 1, -1, 2, 5, 4, 1, 2, 5, -2, -3, 2, 7, 3, 1, 2, 6, -2, -1, -1, 1, 7, 1, 4, 1, 6, -3, -3, 2, 19, -2, -3, -1, 1, 3417, 2, 1, -2, -1, 6, 1, 2, 2, 3, 1, 7, 1, -2, 2, 3, 0, 6, 4, 0, 20, 1, 2, 1, 0, 6, 32, 0, 2, -3512, -1, 2, 1, 2, 5, -2, -3, 2, 7, -1, -1, 1, 6, -3, -3, 2, 7, 2, 2, 1, 6, 2, 27, -2, -3, -1, 2, 5, -1, 3, 1, 3, 3, 1, 6, 1, 8, -1, -1, 1, 6, 2, 19, 1, 6, -3, -3, 2, 7, -1, -1, 2, 6, -2, 1, 16, 2, 6, -2, 3, 3, 2, 5, -1, -1, 1, 6, 1, 19, 1, 7, 2, 27, -2, -3, 2, 7, -1, 1, 8, -3, -3, 1, 7, 2, 11, -2, -3, 2, 7, -1, -1, 2, 34, -2, 2, 2, -1, 2, 5, -1, 2, 3062, 3, 1, -1, 5, 1, -2, -1, 6, 1, 2, 2, 3, 1, 2, 1, 0, 6, 5, 0, -2, -1, 6, 1, 2, 2, 3, 1, 7, 1, -2, 0, 6, 6, 3, 3, 1, 3, 1, 8, 1, 10, 1, 2, 2, 2, -3175, 2, 2, 2, 1, -2, -1, -1, -2, 2, 4, 3, 1, 2, 6, -2, -3, 2, 7, 3, 1, 1, 6, -3, 1, 16, 2, 34, -2, -3, 2, 7, 3, 1, 1, 6, 1, 20, 1, 6, 1, 19, 2, 35, -2, -3, 2, 7, -1, -1, -1, 2, 4, 1, 6, 1, 11, 1, 7, 1, 19, 1, 7, -3, -3, 2, 7, 1, 31, 2, 6, -2, -3, 2, 7, -3, 1, 6, 2, 19, 1, 34, 1, 27, 1, 27, 1, 15, -2, -1, 2, 34, -2, -3, 2, 7, 2, 3, 3, 4, -2, -1, -1, 2, 7, -1, 3, 2561, 4, 1, 2, 1, -2, -1, 3, 1, 2, 1, 2, 2, 3, 1, 5, 1, 0, 6, 5, 0, -1, 6, 1, 2, 2, 12, 1, 0, 6, 2, 0, -1, 6, 1, 2, 2, 3, 1, 8, 1, -1, -1, 6, 1, 2, 1, 3, -2671, 2, 5, -2, -3, 2, 7, 3, 1, 1, 6, -3, -1, -1, 1, 7, 1, 4, 2, 34, -2, -3, 2, 7, 3, 1, 2, 6, -2, -3, 2, 7, -1, -1, 1, 6, -3, 1, 15, 1, 7, -3, 1, 16, 2, 6, -2, -3, 2, 7, -1, -1, 1, 6, -3, -3, 1, 12, 1, 34, -3, -3, 2, 7, -1, -1, 1, 6, 1, 15, 2, 11, -2, -3, 2, 7, -1, -1, 1, 6, 1, 19, 1, 7, -3, 1, 23, -3, -3, 2, 7, -1, -1, 1, 6, -3, -3, 1, 7, 1, 4, 2, 6, -2, -3, 2, 7, -1, -1, 1, 2165, 3, 1, 8, 1, -1, 8, 1, 2, 2, 3, 1, 0, 6, 4, 1, 2, 1, 2, 1, -1, 6, 1, 3, 1, 3, 1, 5, 1, 0, 6, 2, 0, 4, 1, 6, 1, 2, 2, 3, 1, 12, 1, 3, 1, 2, -2237, -2, 3, 2, 2, 6, -1, -1, 2, 6, -2, -3, 2, 7, -1, -1, 2, 6, -2, -3, 2, 7, 3, 1, 2, 6, 1, 19, 2, 34, -2, 2, 2, 2, 7, 3, 1, 2, 6, -2, -3, 2, 7, -1, -1, 1, 6, -3, -3, 2, 7, 3, 1, 1, 6, 2, 27, -2, -3, 2, 7, -1, -1, 2, 6, -2, -3, 1, 7, 1, 4, 1, 6, 1, 20, 1, 6, 1, 7, 1, 19, 2, 27, -2, -3, 2, 7, -1, -1, 1, 6, -3, -3, 1, 12, 1, 6, 1, 20, 2, 6, -2, -3, 3, 1752, 2, 2, 3, 1, 7, 1, -2, -1, 6, 1, 2, 2, -1, 0, 6, 2, 0, 7, 1, 2, 1, -1, 6, 1, 2, 2, -1, 5, 4, 0, 6, 1, 0, -2, -1, 3, 1, 2, 1, 3, 1, 3, 1, 7, 1, 3, 2, 6, 1, 2, 2, 2, -1864, -1, -1, 1, 6, -3, -3, 1, 7, 2, 11, -2, -3, 2, 7, -3, 2, 34, -2, -3, 2, 7, -1, -1, 2, 6, -2, 2, 3, 2, 6, 3, 1, 2, 6, -2, -3, 2, 7, 3, 1, 1, 6, 1, 20, 2, 34, -2, -3, -1, 2, 5, 3, 1, 2, 6, -2, -3, 2, 7, -1, -1, 1, 6, -3, 1, 15, 1, 7, -3, 2, 23, -2, -3, 2, 7, -1, -1, 1, 4, -1, -3, 1, 23, 1, 27, -3, 1, 14, -1, 1, 6, 2, 27, -2, -3, 2, 7, -1, -1, 1, 6, 1, 19, 3, 1328, 7, 1, -2, -1, 6, 1, 0, 78, 1, -1344, 2, 27, -2, -3, 2, 7, -3, 1, 6, -3, -3, 1, 7, 1, 4, 2, 6, -2, 2, 2, -1, 2, 5, -1, 1, 8, -3, -3, 2, 7, 2, 10, -2, -3, 2, 7, -1, -1, 3, 6, -1, -3, -1, 2, 5, 3, 1, -3, 2, 2, -2, -3, 2, 7, 3, 1, 2, 6, 2, 54, -2, -3, 2, 7, 3, 1, 2, 6, -2, -3, 2, 7, -1, -1, 1, 6, -3, -3, 2, 7, 2, 2, 1, 6, 1, 7, 1, 8, -1, 2, 8, -2, -3, 2, 7, -1, -1, 0, 96, 1, 6, 1, 20, 1, 34, -3, 1, 23, -3, -3, 1, 8, -1, 2, 8, -2, 2, 2, -1, 2, 5, -1, -1, 1, 6, 1, 20, 1, 34, -3, -3, 1, 7, -2, 1, 8, -3, -3, 1, 7, -2, -1, 1, 6, -3, -3, 2, 7, -1, 2, 36, -2, -3, 2, 7, -1, -1, 2, 6, -2, -3, 1, 4, 2, 2, -1, -1, 2, 6, -2, -3, 2, 7, 3, 1, 1, 6, 1, 20, 2, 34, -2, -3, -1, 2, 5, -1, -1, 2, 6, -2, -3, 2, 7, -1, -1, 2, 6, -2, -3, 2, 7, 3, 1, 1, 6, -3, 0, 96, -3, 1, 8, 2, 10, -2, -3, 1, 4, 2, 2, -1, -1, -3, 2, 2, -2, -3, 1, 10, -1, 2, 6, -2, 1, 14, -1, 2, 6, -2, -3, 1, 8, -1, -1, 1, 6, -3, -3, 1, 8, -1, 2, 8, -2, -3, 1, 4, -2, -2, -1, 1, 6, -3, -3, 1, 7, 1, 4, 2, 6, -2, -3, 1, 12, 2, 6, -2, -3, 2, 7, -1, -1, 2, 6, -2, -3, 1, 7, -2, -1, 2, 6, -2, 4, 1, 2, 6, -1, -1, -3, -2, -3, -3, 2, 7, -3, 2, 6, -2, -3, 2, 7, -1, -1, 0, 286, "PTXTsaZOhW8jt_TQLgA3XHX_eZ4oUjCtkQYr6u5lOI9l-VcSSp8X0N-Gs7ltiwZN-IWlkhe2vOkS9iF70AJ5p9cxWTxuSW20PVkvddsh0p5iQG5y1vyaL8yJdKEAQk8AAQACAQEAAgQBCwEAAAQIAgUIAQUAAgIBAQEKuQEBDAEKCA4IAAy6AwYBAAUAAwIEAAEHBwEBAgACBAIACAu5BxEICgIKBf4QuwUBBQQAAQMCAwQHAAEBBhMEAAs", 0, 96, "I4iFqGRXwqzTxHWfgg8s5xoLWZI92sfMb6_Z4FD5gysT5V3nBinQsCaT4E-wHSU0puP0Ia6vsQX7cpKJoumbaww4i66BQON6x7KFd26Y-wtQGeLyLbUyMt7PyIMED1MJGQsSA70GAQMBAQEAAgsJAAcBAAICAQMEAgcEBrIAAgEHCQAABAQGBgEABQcCdZoCwAb8ooMDEr8DCQEFAQEACgIJFAFrlwIAvAACDQEDCBgFCAUHtAIXAekBABg", 0, 96, "vFPD1oPCVWBD3HFHO8cY8nB3Lld08zvh6O7tN_DZ--noWM1Sez00HyZKn0e6C7HwEhb25DUhnQJLOKLv_WutBSQOkn_yFk5NgSnbes-u_8shNCGN2ZDmFhHicVkvbXcbDLQOL8ERAgEEAgUSCA3CGgADCAECCQIFDcUKAw4CC8cQGhAHAbsBAQABAQABBAEGAQIAAwEBAAACBQMABAAAAQMAAgADAAMAAQIIBAEDBQACAbQGAwECAQQCBgA", 0, 96, "6MGhK1VuvW8Qi5idTjUfBGAmiNaS1m9LPw0sLQ4R-z6T7cBUbp3tVhby0G-C8F2YkZifcDrZrVacsPYoj3Os9KobMCl1RYObo_LQBC20kGocg7WTnaAo_uyiriaTP2gGBwECAgICAAwAAgoHtgABAAIDAgECBAMAAAEBAgMJAQEDBQEAAQEAAQIDAAJvlgQDAgIFtREBAhISEbkBBgkCAAYGFBPRjaG1AgABCQIDAAIBAg4HDAYLtw0HBQ0", 0, 96, "0QGzKjVl_PqMFBbtF5r3U3aWQw3iqMiudPrqMEsFLo4Vh77Xtwn8V2EnE3mgaQo0z-opyZNL_Kj_cE2ImK1ELNr_X5NGQiPSKZWsYG6apq2QI0p7OFFVbCwXaSmFhnkKBwADAwMFxgscC2lYCgAGBwMFBAAHBAQGAwkEuQ4CLr8CAgUGCAcDAgEIBRS_EBzPAggACAEBBzLAIgMPvwIEAQYCAAgAAwIIBAEGAgIEAQkAAQkBAbMAAAABAgE", 0, 96, "QKIBqIVgLCS_SCvbeGYw4YR1JVVa2l6-bLspjAiJ8ggE1ILQyMNQn7JRG3Kj7cRuNInVCghmfAs08xMeR08GDmRlNN8deRG_fpDqfpe4c22xEA1eZIis_F5-unAAO1MAAAECAQAEAgEDAQMCAAICAAABAgICAQEDAAMDAwEBAAAGAwECAgACAAcBAgECuAUnFAAHtiYFCQYCyAQHF-EEGwAIDMICAAEECwEIAgrcIBIJB9IDBRsEC2BtBSE", 0, 96, "PMrjQSB3NO5adAo4dhnjwXJSS_8Ya1HpT_L_O5e4nCMr3j_e4JTFfsxtMcaGl3e_wMw6PnylTDvr1ADfqhvkvlpLAKdLMcl50lEMZwlbi9K-ARcySzDLfeKMTbNWC5teWgQCCgYKBQIAAggFBAMFvQUeBggPZ3HnAQAQBgEtugIADwQDAQsHBwEGAgQKYFULCwIECgUACQYAAXCavAQNAgoRANEDJgnPAAIABAEBAAACAAACAQEAAQEDAwA", 0, 96, 2, 314, "Xmz4mtroWQRE0I0DVyDUBgFtUQUAMRpquc19Jl6LNvguqQK9brwAVSw3q5LkZXzZjtAAD8kmwS9nAQACAQEAAAEGAQAAAAEAAwABAAAAAgIAAgEAAAoBAQEGAAUBAQAABN_SBQ4GKcT8qABhB5hpAA", 6, 38414, 1, -26737, 5, 26736, 1, -28187, 4, 28186, "loY4xwDDPC4q3Mlt0BKuFGaTeIgAnWNqAPCmbgIFi3w", 3, 33771, 0, 96, "DRgASldNfXwAj84E", 5, 40719, "Q-k54KcfHUQAJS8qdluya-_ShES06E6rWAgOGXlgBQYV5gECAfgA96dgBgE", 3, 39197, 1, -34010, 6, 34009, 1, -24424, 11, 24423, "w4AAefI-VAAe4QD1b4oAiA7RmQCIeABj", 8, 40202, "6TtVlFow3RY", 6, 31809, "_VoA4qhZel8bgHkAYxDnG-sq", 0, 96, "OXyPZ2mujmAumTSXnwEuv-zGnyhfArs9mwH2bBnyGXkRSzZSeYNBQ5LEc78Auk2y8VUJpJZBlV_cNPqk5bjlo4ROrqzRRpAs0VCpMfte7S_lHiG2UZWUGuspVHeNK04AAQYCAQcGAAUBAwkDAgEJAgkC0QsEAhvFAgoDAgcBAQAGCwEEBAEBCNkJBhMCxQMABgQCBA0HCxewCQACAwACAQMCDw4HBAoIvQQB8AIABQEABAAAAQEBAQMAAQQ", 0, 96, "-cgVSLIPGd2cN4nIpEMFVLoQPqlPKGX1M1FJxfpbJLbkKB2elsDNkaqQuFkTW84gBzaayd6OPl0_9jEObiHWOsQ2RO6r5uvQFUFQ2aYtnYkFu26yzZofIghWbmQNG2gCAwEAAQIFAQIBCgUDAQECAAAAAwMB1AUCAAEEAgIDDc0IBQABBgUAGwy2LNQDAAECDQYBAAUCBgIDBgQOvxQCAA4FCXaTBAjEJQEOAALN_g0HBQUKBgYJuwyYfQk", 0, 96, "P3o9lsy-vQSC2x8Mhmwj8o4NK9wR8C1WrJRG6dRXWDCWWAsORqpMUpEIaRJbp4aSaazoxEhXYl-3j5wCNYdiSLPmgL1MqYHPhhQjK7FGibQHLDbMKrClDTbfTW8i_4YBAQhpdAMDCgd1mAhgVQUYAAUCFBi0Pc4HAQYEDQIHBADZHwfWCQYFAgATCb8OAiXNEhLZAgEAFwISAAAGCAUCvgIBAgoDAQMFBQoMAw0FAAQAtBQFBQkWCMoBAwo", 0, 96, "ST9qen43_CZyWYtou_kGuCsTezZuUcJlWv9hlXpsM3fXFcFRz0gpGwYFAiaBJzsOirn31hkEVZIVLDyKehbyICg6ehNCCCQi_6eQHaIGOWf3FxkCjlMT58I0c2qcsXEDCQMECwEDvgEAGwMY1gcGBA332wEHo2MBAxMIBAABEAIEAQEHsCAKGAW8p2sABgUBAgQKBgAHAggEAgHaAQQGEAsA7M4HCAkECATRHwIGFAAACrgCCwMHDAUBCQQ", 0, 96, "fKplSmggsMY0K_MH5hmrZj1IIMCMWnL5VvjKRsAxDsBJHZTt0M1xYLjSSSRLuFDvkb2hMoNkTm52_lZBplnDFHYNfN5_iQw-0EUR6gMR5lNgUcdhr_izR_czZ7QtFZALBLkCAg4DAgcHAQcECgO8EwICBAECBAABAQITDbkRNLkBDRAQEtACB5GdvC7RABgRAwYTuQMBAQEHBAcBBQUAAgCFfAcDAAQFAAkABQW5GwIDEQkIBgLJBgcNFuE", 0, 96, "y1Rx1gCHySvDp2Yidsp7Dtx-RduoexPaK5ICKzc6jeYn1zH14Jxxf11gDybiUwBBlqE9mJFgejHt2D1WcupJlBBBK53DwoHB82S5swfW7Cyd6LlHM__KbxueLHVSD3oBAegQAQMAIQIDvQMREgINvgUHAwICAgMACAEBBw0BAwcKA7kNBQUXBg63CwYACBYCAwEADAHHAgEBCwEBAwYODQAEC-YLCgQEvREHAwAOzTjIAAEWBAsABgAaB9A", 0, 96, "EZNnb5COiXcf0YWq3MkuW40r40zmdhciADQhUKsNgwHf9qI7pEj6J2ObZ9aGd99i1RKPA3LVIwVF72Q-xvCr_1CwEcIcPrzjNHgMZFXVZejX42c4G2c5Ri84_CwTN4XMAwASAAMFCAEMAQMKAQrsxwIBBwUDAwACAQMBAAcAAgMACQIBCAAB2wUGBAEDI84B7Q4dzwUBBQUDAQcFBwgRvwsEAAEAAgEEAgAGAgIJBAECBQILBrtGsgICARA", 0, 96, "dpMAUiv1bg-V0wkmowwAYXuLrNgHxGka-IboaZLC_lado6sAFN2vKReyMVXzTPxyQaKBA5H13fUAhW6rTWYNx3IVgg3wX9OQMSpplGbNwRfTKjAZ5bPzPdzTENB-LGwRAAMGDwG8GgbiBgIBAgAIAQEFAAkFAwYGBAgHvgQBAAQAAAcABwAKGMYsBMcBDwIAAwMCBwEHAQIDAQMKBwO2BAAADwIBAAQDAwQCAQAAAgABBAUFCAkAuhACCgE", 0, 96, "fE7lsItU32m8XX8eL8f-egdHgRAlAluI1aqH7eqd7I6LXXzlb5WeQ7Xc09WpCA0ZACPGSCMcxECqs1JaAMUcqF5qlfncAaXyMz4gNDskrogPjNMUPtFkwIw4Fr4PrnYXBAEIAbUABwIDAgEDAwAAAQECBQoFAwEBAAICBAEFBgmx_6peCAMBBAcDBQoACAABAwMCBbkADwkBDgAlwwwHAASEhQcAE7csBBa8DQoEAAAGCQjpCNwCBgwGCgI", 0, 96, "p2_KViv4oogdBtqaf6O-EOhy5RumG4kA7U3DAxNJ-OfUQw_Ed_araAJmRr3yNki3-sU6SzYVY4HpteTyfrIBaWwZSYFQt-0AdmoqpIj_wBUfryAZyhaV0Bi2aU9KOngODwJiWgwsBAABwiUlA68CAQsCCAABAQgFAAQBFQoBtQkAAwsFAgEBBAIOBQECBMABAwAIBAgSCAICBAAGAAoDy-cBCgMAAAcFCAEDCgYDCQIKsgABAQIAAgADAgE", 0, 96, "WhpWz8kPAC_GNpDvGPYZAEilWA9ZnEUUeEUt8z8nlA0v7iJKPqAZkKTJoW2bq8JUPJAULnbzu2dCZuHOocYoqIN7FCYx3iQq174vFvYfLFsAAAObaQMACAEECQEDAgAAAQABBwIAAAEAAwEFAAMDt_8CAgIBAAYCAQQGBQUGAAEFCgpjVhAAA_sKARAGH7ECAwAABgEEAgEBAAMCAgI", 3, 1, "uK_MxBd-QwKqRxXDbI17AQMAAQADAQIB", 0, 96, "PoMvJ83Qsk5dRHxfcH1BHyb7rJQjR0_5K2dVpSCoSz0POWQBQl8f8gUN3PcPdq7ZDgnuN22DSjMSRgSxzR09S-U7vDsBH2AnLVoThoBC9RdwDb6-iUb8UeK9rB6qVYEAAgQBAgEBBQYBB7cFBAYFAQICAQIBGQAMyQsUGrQAAAABAAAAAQMAAgABAgEBAQABAQEBAQMCAAIAAQMBAAICAwUBAAAAAgIAAwIBAQICAgABAQECAQgBBbSnbpI", 0, 96, "mJFG8fF0WHn5BNu3Rhono0pfYd2kKId4UouJkJxarBdPJmNsKNjGV1EVITBdD_bkAn83bEsiHgB-7Xw9QV4_yaT0wE__rAVHq2t1wNIm2cQ87M1DRx4d243dD_9nm1ACCgkHBwIABgkNBrcWBwYUyatuAQYUAwPbDCMGtgIAAQQAAQUBAAIAAAACCAIEBAAABAMCBAkBAQIAC8EcGMmkgQMF8AMAhILdAAUBAAEBAgECAQAAAgAKAgcCAAI", 0, 96, "5SyczxOJxuhS9Fe_rjdeHL90mZO1HARfrfB9O4aXozZMZkqDQkI3rD0velLROIXg0YhtlBiTJ2C56AJvZAHgjp_xfD98-Vf442cOddm_a2R_XwTYetIVDj_Jz-ElaoACAwQBBgIMAboABQIGAAEFAQIIAQwNArsCAQQGAAcDAAkDAwAAAAIDBAEBAgABBAEDAwMCAgUCuAkNAwEBFAMEAQAMCbMUBRMJBggBzwgEiF4CAgUAAgQADQADAQQ", 0, 96, "VhvyOvGDy4-k7TP2PkA7QiFjWQHQXUKQGIUIyyZvhC1TaP6K985K9BjyQJks2FNTAT5An5TyMQ3sif8IS5EPspuEpQMO419AhloKKjjgPAfZZhboJdynesTFIhRk24AAAQkHvQQZAg0BAnyTxwMCAwEAAQUBAQICBAEBAgABBAAAAQUAAQEACAABBAYAAAIFA7UNCwYPAg0CA8sCByAMCNvoBQcGHQAGCLqndwgb9Qm-BAIBAQECAQEAAgM", 0, 96, "DT08kxlBwFCp5Be1AY6OqnM6XpaSztUctDyKB15JD6sZ36cJQOgpItEbAC0pB408RrmpmlZOEYhEgZfLd-OlIpepJVzjNau97xqtoMYO-COzbv5hwpbnrVdGnHShH2IAAQEBAAUBAQECAgEBAQACAQIBAAIBAAEBAgIBAAEDAgEEAQABAQAEAAAAAQEBAQG4BQECABICAgMADAPaAgABBQMBAQECAAYDAQQCBAEBAQEFAAcCBQHJJgcDywA", 0, 96, "afU9ymwo02M7qzmO9Wk3h2GbWC6LHJTYkxX-tA4xeXESezUnxVeKzjjIzwJ3cyR53zpffR-IxSdNggKl4B45SF-ZpJeDc7eTNirUGpS0ESM0BqDv1VNrckGiXyG3vV0XDQbo8x0KAMUAAgIBDwQYCg65BAMDAQIAAAIBAQUBAAEADAQCBgUABQEAAAIAywQEAQIHAgMDCgwEAwoAtwAABQYBBgQBCwQEBAQAAgIAAgMEAWqWygIABfsBAw0", 0, 96, "cn4ZDpRGyYAxZTWOJY0LxsIoR2PsU1rDIYVN9VOsqAmGnDPLICLcUfnBZhEuUEX484TLxkoBX8nweHMs3uG0p9IL6BFZxz3gK0djPmwsAlIEutjd8BmrP_cZG1dAAfl0AwUNCMQFpp3W4gECBAUCBhAQAQMCAgwAAwQAuwQBAQIBAgcEIwIFBAO8AQcDAg8fAQEDyiYDB8AHAQEIEA0SwwoQK7ELBwYFDiS2AQMGBAUHCwoUAbwPAQoRAxc", 0, 96, "-1BiakTbemXc_DkJ-z1ZYkMAjeCJSymn6fcIAGpeFYA9VCrhz9jn9WplOqW8Cg7xxzgVLLwAi_mcGkT-pfcOrBGXsdr7OHzsNaL2-YGZ40F3j2RPsMIYAdBqFR4BsAIBCAcDBgkOeZjOmgCEBQIAAQlrVqoAXwMFAwIAAZNwAQMDAQQBAwF_hnqQcJIGBWOgvggGCgcDEQ8CBLIQAQgXzwgHEhkA0SvJAgUDCgrwDOj9AQ", 3, 43557, "gv9ZoA", 0, 96, "g9v9JjBgboE98wUdKJH5cgGNewWAiQABDABqoA", 3, 24686, "puNUmZl3AB7N9R14VEmB0CaU2WeYAL_qVatJN84EYR59TFYiOS8RvrofJd9tsphntZFOq14IB5MAfAkNbpcKvAIBAQGeZZsAagCWcAMAAQAAAop3AQCIeACIfwCBggJ8hXuPBg", 3, 27320, "Wz9akmej", 3, 23717, "hf8ZEe4AD_tgDYx4iACcvg", 3, 42484, "09Hoof9FW2eSdwEDDgA", 0, 96, "phQpl0biGYdeAKFeAAy4OnNt6jSJukIKmEATII6QPK1SJfOFRBsAQG5t4pZpZpkAjeeKUtgReVw_dOJLLiSzHY4Z7Uv7BFr8g3i76JX19KaHV6yzyLoZEIuoZEKyWPmcBQTIk3gTdQBfoQBkApptAAMAAwACAQABAAEAAoZ7hXsCBAR7AIkIBWqaZp5iAFUCqVkBEwYDBAQDCAMBc48CAQFtmWeeAbYBAAEDAQABAwABAQEFmWgEAAECBAM", 0, 96, "z9ylKoqbjdRDN8BEsHC5uUmr9DWE-ywmWlDTN4bRv8IAOvOeoi1CDgVeYkVpGGpRASw8SK3h4t6PeY7gIKHVZoMnVWBXKWoAKRM1_WhDCtYA5DQ-fGq_HeKIdz5kXHABAggMAxIDvRAHAB_cBgIEBAjLBwwQAQEJEQYD1QYGAAcFAQPQAQANAQQGAQAEBQICAAIJCgLO-QYCBQfdChEM4gQAFgKEAFcBBwEAAAKeAGQFAgAAlW2TcY94A4U", 0, 96, "iCaXFqFvUSyRnjhpvNErs0GqBYsf2-kv_8Ev_olS9tpO3c3FA0bEkECJSeXJwiSznQInk0tQ9WdxZjuogY1AJ0y2zUmIY4St9JpiAOyQhUP9LNmKSIYzjEvx-I6fmnoABAACAXiOAgIFaZcJyAoCEQsGwAEBAQUBAwMDCAQBAAMDAQALAwEKBQBmVQEBAQIAAAgAAQUABA0BAQIDAAAEAgMDAQkBAAEFAAC8DQYBAgkJFgi2q3EBBAIPAgM", 0, 96, "S0lcCB4WXvk5fltBMf6Q9yj-ZBa0kLM4HZ8OF3mvwxplm_XC7IHT7vuUkpvGLAdmH5wEGKPTSlfYH_u86VJ1gyMdgFdcZ3nQKtYAQOE-KAC6c9C-CwXulwBWbaJtkpAGAAHuFrMjJbsCAQMAAAMAAQUBAgkBAQAEAQEOBgcBaZ0CBcomBb0BAAMEAgECBQUIBAIJAwQAAQIBAQIFBwSzAQIAqFwABgADAAACAAEAAgICkm4AknAAAwGMdYs", 0, 96, "4VQAlI_Um4R7AN1QOZzCQhFCEQfzO85_pGEAN8gAtSggAGwpzZsAjUI8Is8_d28EAIZ7AYR9gwCEBAMEAgAABAACAAABAAJmAF-hchUAeQBYCAOdAHYEDQ1smQM", 4, 25672, "f44NSyROw8jdbwbBMKfFy0FCgvrnDK1L6_A-o3zlm3Lv7Bi_y1HFuiprZ1iA4g4NCnJeCQEKHwgEuAYZGBEBAcsJJMEQIByyAQEKBgADBQIKAggDAwIBAg", 0, 96, "cDrgWCTSAFiw9hIoP8WLBr0AAaoAYACgZAIAAQ", 4, 39358, "Pqb-i1wXFeolJlBcb5UA1PXTYQAJF94ASpL_AS8dnwZBbHzPIhrJT7egfwB6yrqi-WN7CXoADFkjeuu8lXcIQfCdTmeyAB7hWHOh3nIBhnwAhICAhwAAAgF2AJMABGkAnwFgAHcGCQAADMMABAGmWwIDAgQAD4sAhAZ2jQRvngBiAFUBAAkNCSIDBrUKAQAHmQCBf4oJxQI", 0, 96, 3, 42674, "zZvraRRlbSA1UAYEBuSCzdQXcL0LadnkPe6xJNgEj53B7nxTO3yHz75zsf51sOFjshmvWHULpSvOSBOGM3yaK1CwViWjyINoMgazVTpUxtBmB6LhtnA6DTWYyk4ECSfMBAIFAAIAAAUBDQIBAgEBAwUDAQICAAUCCrkDBA8BCgACCwUPBQe-DQMEB-YKCQwBDA64AAUFAAABAwIAAQQDAQMAAQQDh3oBBgIFAAACAQEAAAMFBAQ", 0, 96, "nPA7XoecAuxVqZWpo5_fZ0EC3mE9TCwG401PxB-_-KiWa75Qkvp8sRFdn2NT15GeFZCDJtbglRx-zzaIyM0x8KCbr56ZfH2KDm9ncTY4tA_UHPYa46dMhb-U4qtIqJa7AwMEBwUBAAYAAg4KBAMQANMJDwm8AAIDBQUEBQIBAgIEAQIGAgUBAQEFAgICAAYJswIGAQkBCQSHfQQBAQIBBAgBAQABAQABA7wAAQEAAQAGAAEDAAICAgYDAQM", 0, 96, "TtEPBxgg2T4hGMjezwr1U44Iz14QsugibcAKZfW16V3YoIDeeHxPxtT7ipMXrhjSetalbEmJQ3QENFepAYVpINncfyc2Pr-C7G48ICsGfHFAz7i657OOHI2NZVPlT3EDAQAAAQUAAAADDAUAAwABAQICAAG5EAALCQQBAtYJAhEBDBsEA8UBI8cAAAIABAUCAwAAAQEDAgAAAQABAgEBAQEAAQACAAMAAgIBAQEAAgEFCAACBQAAAQABBAA", 0, 96, "XKULJ1rqp_gBbEPeL42-oOxC-ktI1jahDv2Dd4TdiOFWPiIbV7j-I385JRdY-H1Ef48bA4RAdAFHZCsWc6ivatnnnkx1V5kP6TerD5SxR4ZDCW8GEbppA1T_E1mUOZcBB7MAAwMGAQEDBQcKAgYEAwIEAwUAAQEHsAIAAQQJAAQBAQEAAAEBAAEGAAIAAQIDAgAAAQACAAEBAgUBBAADAQIAAQUABskXEQbIAfcPEd0LBAEBBwUHBgMAAQM", 0, 96, "KgpImTf_lcCDPtATP8qC5qX9lVBJRPuC0784vUkXQikopsS1KXV8u19J6hmo_RwD8YsoqyQ2xAEmC13jHDtVH2JzPv5TVTMBK8RThq9dj9U4I-9v8O0ztYplkL5Cno4ABQG7CAYBBRzPAQABCSfUAAEEAgIBCAEAAQQBAQEBAwIHAQAABQQEAAMBAQEBAAMF4QLTAgAGBAEKBAMBAQIEBQ4IAAYD6ssAOgnCF_8DGNQJBfwOBQAJBgcCwQU", 0, 96, "q4QPlikFZ7-4kSIVrv05kbg_Iw3BiF_wqRlgc28HubOBJB0cIo_MoLnyJgEhLeigixuaOLldJzxsWiIT3TNnopYZxIF6tQ-TfGz43k80d_cqqBBJ_OEgsXXn-V-FUVQDAAgEAAEBAAEBAAQBAAMIAQEABAMBAAEABQNvlAAD5gQABALVAAMLAQIAAgECAgEFAQABAAEBAAIFAAMEAwICAgEBAwMAAbgEBgEECgwBBAEHBQYBAtYCkl4YDhI", 0, 96, "9s_uPJGPg4apFY9-MkJmzmNKgKPa9AFDqk_qRf42wTHpTW8v5QFvcpI77KUGRgC-1bXeAKCxLLgDchdTuwqjj8MprSlrKvZt4wpxpR985fg6zyeAN4SOJkSlLZRqYJMDyQIO3wEBAwIIAA4ADQN-lQAC0wETAxkBC8ULAgMABgIC_gINAgcFALkJCQMW0wMFCQAABBURAMUAAgMFBAECBAEAAAMFAQQDBAcBAQHMBwQABAQVBQYCDADAFhQ", 0, 96, "rBf2AZfG4lTlQpy4HrImU-lV_lsjY1SQs-cDMJnqm4o9K2Zv-T-kMfmTMurjK2ot55NMpzwfn4EmFEhbn1dg2jfgcN9V4ICDhEMJhYQpQruVWfAFRy91SGFoq-9WxozFCAcmyqlZCgUBAAIBCQgLDQgAuAUCBAQHCAEGBwgDBwICAQQBAboDAQoFCw4SAAW8DBABCAIFAA4AzgEFBQ8DAhMCA88IBxMDBw0EX1gUBwEPDQYACrgAAg0BAAY", 0, 96, "EkfaXJM2owzDOojhXHP_OALcKCIUDRvpKPf_3XpWOXeartze3DK0XSr9Z-ubIOplaaVMThDvbaXYVBQ4UHMHgUBa1gNKAJxWd2SVlBqDFxQZA7YzrWiatVtqGTwATWkAAQYBBwEAAAEGAgABAgcBBAAAvgcbBhAC0gQIKcMFAwUBAxoCBQ3S7A0K8QoBBgABBAgDCQIGAwICAAACAAADBAKyJwQBAQADBgoAAALWAwvdFjezDg0bAQDYIQM", 0, 96, "BdBi-gH6WFV5q-a15dWSgU_bWjA3I5u_9IUFLiYI-RUfbLgufTNyhbRyrOme9H0nvFjOM64ssvLvogu1nkcfTLnqzZlv9kpigl8e3wpwK04m8DeEVqnfiHHjLTIV3o3GAQIEAhQPAQEADAQJA7P-BQ0O7vMBBQcCAggEAQQEAAEEAAMAAgIFCQcDBrMARvHFGQjgDAwFAQcEGQL08gHl7wYBAwEHAgAFAhkUAwC3AwICo2iYagIBCAAFABY", 0, 96, "OBi0X-FRswlUDdnUwHZlNGyp2I3Ze12TZeKjOfUqOul_La8F8ekAUsLc7HJJwQ7uUBaO1XYeqOvFsqrVOD7eVOh5GjIbXIrkrZUiTHxqW-0J_UI1LTsMHTzImsX8apTAAgEIAgoFAA0NzyjiFAkMzAwF8gMQjIvMAgYHAQoBAA8FAgsDCGJqC_UB7AMDM9cHknsGAhPIERgIBwi4CQAJLgvGESPCAwMFAgADBQEFAgQHAwsLugUQCwIYAwM", 0, 96, "KkCBXhyakcBD48ywGW8VzyBqrmWwj_EFfyAAY19rnLMIPFxHyvVMfid4NoJL0ey8BwF2cwj_EoQVo7DahEqAq1CuglDahPjeEpOzbigz9ADth-zo_8Xo34X_EE38fpa7AhDsBgsFBwEFAAgPA9MQARHg7gESEAkCAhEHA_LLBwkdBsoHAwABBhsFEAG5BAAAAQADBwICAAGXcgEIAwgBAQIABAEHAgYDwwgACgKIVQMNAgYDBQUFDwQMAAI", 0, 96, "wV0zo1JdBc0uBvv808L2AogG_5UoureesezOSVBouGeCoSHuWY_N9rum18OfHZUkY2XKgHY6mqAAvYKe0bgtjKomMPkijTXaAY6_CRG_L4dFZuT3EFpE1dNEqAhijlQm7yECDAHGAxMBEggGvQwADQcCAAYHF7VCvgEEBgUIBggPBAUEBwW8AysFEr4FAAUHAwABDwAWAAEBuz3CAwABABUDEAUQBAi2ACIQDwABuAEKAQMDAgUBBAIRAQI", 0, 96, 2, 30685, "BZ-vXd_GDkkUrv-r1emOdJpqygV53WHW9wReZZw3LukJTUG5S7vVgEOEVnRirP2qav1qHzHRYo-_2DREKiP1HsATGrfXZiXhIsvAyhNz6b5AOn8LAZosYHebzHmYtgIEAwICAAYIBAMXAgEABgkBuBboDgkcBcYGAh0eBgIAAL0CLgTXCQkb3SsEvxkbCrgNAwIFBgQDAAAEAAYAAQQGcpIGBsMfDhDC9QQGAwcKBQ8AAg8GtgMBBQ", 0, 96, "Yl8LNkpe4lZ_4Fe-ppkABMXoiIZLpfBk28JD6VgkgjdxDhHBXIN9ZYahm0sIc3JUNIWyyG1TwsTEU44QFALyQVNka0Rg4rTnRgACutw0tFNFdFatLHOSLtp1eDQwCV8NAgIAAAECAQ8EAQgAAwa4DgEBBR8JAwa3AAYEAAEDAwMABAAFAgABAAEAAAECAgAAAgMDAgICAgACAAEEAQcFAMgCL8kMBwEGJ8QBG9kLDQABAw0JBBO2AQcPBgU", 0, 96, "jTDyPYHPZsuW6DaOAK_MYbVV1Cc3hQPtxUtKV3vkuxWVbAKIJVtbpKg5G_YAYBudaZjpT-o5ZSoE-Ts1a64cjtcxYm6cmFG_wfn_U3Wf0xu-7iPUmOmX1uo8Q9XtOHkACQEHAQELY2oBEwAC1AcEAgMCAwj7AgYDAwkTCgLRAQUZCbwNAQEAAQAFAAMDAgABAgMCBQEHBAkGCLUDCAEBAAEFAQMDAgEDCwMCAwQCxiHoDyrAAgUKAAECBQA", 0, 96, "O3jA12FpgHMtTDt5TLAodifVF3BpNYprtGJ0H_7cxeYXTyeXYzCavakroFIokJoA_OmpTq4RLcHYQw10PC11jQ4JHAjxN8yXMs0Hvc5hHhwCjP6YLIeyHwDs_1ixvXIOEQm1AQMBAAEACQEICgIdwgAGABkAABQF3B_QEQsTzwIW9AAEAwsZBQ-xFQwFEdorErQAAhoTHsgFBQXfCCEN4QAA6QwNEgPOAQQBAAMCAwMAAQQACwAAAQcBBQs"], "iso-2022-jp-katakana": [12290, 9, 0, -13, 249, -10, -82, 1, 1, 1, 1, 57, 1, 1, -37, 56, -91, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 0, 0, 0, 0, 0, 2, 2, 2, 2, 2, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1, 3, -89, 0], "gb18030-ranges": [0, 128, 36, 37, 2, 4, 7, 9, 5, 6, 31, 32, 8, 10, 6, 9, 1, 3, 4, 6, 3, 4, 1, 3, 1, 2, 4, 5, 17, 18, 7, 8, 15, 16, 24, 25, 3, 4, 4, 5, 29, 30, 98, 99, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 28, 29, 87, 88, 15, 16, 101, 102, 1, 4, 13, 14, 183, 200, 1, 8, 7, 24, 1, 8, 55, 56, 14, 78, 1, 2, 7102, 7103, 2, 6, 1, 3, 2, 4, 7, 9, 9, 10, 1, 3, 1, 2, 5, 6, 112, 113, 86, 87, 1, 2, 3, 4, 12, 13, 10, 11, 62, 74, 4, 14, 22, 26, 2, 6, 110, 111, 6, 7, 1, 2, 3, 4, 4, 5, 2, 6, 2, 3, 1, 2, 1, 6, 2, 3, 5, 9, 5, 6, 10, 11, 3, 4, 5, 6, 13, 15, 2, 6, 6, 8, 37, 38, 3, 4, 11, 12, 25, 26, 82, 83, 333, 343, 10, 50, 100, 176, 4, 40, 13, 28, 3, 6, 10, 12, 16, 18, 8, 10, 8, 10, 3, 4, 2, 4, 18, 22, 31, 33, 2, 3, 54, 55, 1, 2, 2110, 2111, 2, 3, 3, 4, 2, 4, 10, 11, 15, 16, 2, 3, 3, 4, 4, 5, 2, 4, 3, 4, 14, 15, 293, 305, 4, 8, 1, 20, 5, 7, 2, 11, 20, 21, 2, 85, 7, 11, 2, 88, 5, 8, 6, 43, 246, 256, 7, 8, 113, 114, 234, 236, 12, 15, 2, 3, 34, 35, 9, 10, 2, 4, 2, 3, 113, 114, 43, 44, 298, 299, 111, 112, 11, 12, 765, 766, 85, 86, 96, 98, 14, 15, 147, 148, 218, 219, 287, 288, 113, 114, 885, 886, 264, 265, 471, 472, 116, 117, 4, 5, 43, 44, 248, 249, 373, 374, 20, 21, 193, 194, 5, 6, 82, 83, 16, 17, 441, 442, 50, 51, 2, 3, 4, 6, 1, 3, 20, 21, 3, 4, 22, 24, 703, 704, 39, 44, 111, 118, 148, 149, 81, 20983, 14426, 18374, 1, 92, 1, 31, 13, 46, 1, 4, 5, 6, 7, 8, 4, 6, 4, 6, 8, 9, 7, 8, 16, 18, 14, 15, 4295, 4296, 76, 77, 27, 28, 81, 82, 9, 10, 26, 30, 1, 2, 1, 3, 3, 4, 6, 9, 1, 3, 2, 5, 1030, 1032, 1, 19, 4, 14, 1, 5, 1, 15, 1, 5, 149, 243, 129, 135, 149606, 26], gb18030: [1, 19970, 3, 1, 1, 8, -2, 1, 4, 3, 7, -1, -2, -2, 2, 4, -1, -1, -1, -1, 1, 4, 3, 3, -1, -1, -3, 1, 6, -3, -1, 2, 2, 4, 6, 2, 1, 6, 1, -2, 10, 1, 7, 1, -1, -2, 1, 5, 2, 5, -1, 3, 2, 1, 4, 1, 6, 3, 4, -2, 4, 1, 3, 2, 1, 9, -3, 2, 2, -1, 3, 7, -3, -1, 2, 3, -1, 3, 3, -1, -2, 3, 3, -1, -1, -1, 7, 1, 2, 2, 5, 5, 2, 5, -3, -1, 2, 4, 3, 2, -2, -1, -1, -1, -1, -1, 5, 2, 2, 1, 6, 1, 1, 5, -1, -1, 2, 10, -3, -1, 2, 1, 2, 1, 2, 2, -2, 4, 1, -2, 3, 2, 3, 2, -2, -1, -1, -1, 2, 1, 2, 1, 3, 1, -1, 2, 1, 2, 1, -1, 1, 6, -1, 5, 2, 9, 1, 3, 1, 4, 3, 3, 1, 5, 4, -2, -1, 1, 4, -1, 2, 1, -1, 2, 3, -3, -1, 4, 1, -1, 3, 1, 13, 1, -2, 2, 1, -1, 3, 1, -3, 2, 1, -1, 3, 1, -2, -3, 11, 3, -1, -1, 4, 1, 3, 1, 3, 2, -1, 5, 2, 4, 1, -1, 8, 1, 6, 1, 9, 1, 3, 2, 2, 1, 4, 3, 2, 1, 4, 1, 21, 1, -1, -1, 2, 3, 5, 1, 7, 1, 19, 2, 6, 1, 3, 1, 11, 1, 4, 2, 4, 3, -1, 5, 1, 10, 1, 3, 2, 6, 1, 14, 1, 29, 1, -3, 1, 4, -2, -1, 3, 1, 2, 1, 3, 3, -1, 5, 1, 2, 1, 2, 1, 2, 1, 1, 4, -2, 1, 7, 2, 3, 2, 3, 2, 1, 2, 2, 4, 2, 2, 1, -3, -1, 3, 2, -1, -1, 5, 2, 2, 2, 1, 5, 3, 3, 2, 3, 3, 1, -1, -2, -1, 2, 2, -1, 9, 1, -1, 2, 1, 2, 2, 6, 1, -1, -1, 2, 2, -1, -2, 1, 6, 2, 5, -3, 2, 1, 2, 2, 3, 2, 1, 6, 2, 1, 3, 1, 3, 1, -2, -1, -2, 2, 1, 2, 1, 1, 6, -1, 6, 5, -1, 2, 2, 2, 2, -1, 5, 1, -1, 2, 1, 3, 1, -1, -1, 4, 2, 2, 1, 10, 1, -1, -1, 5, 2, 7, 1, 2, 1, 7, 1, -1, 4, 7, 3, 6, 10, 3, 3, 2, 3, 1, -1, -1, 4, 1, -1, 3, 1, -1, 6, 1, 4, 1, 11, 1, 8, 1, 3, 2, 4, 3, -2, 4, 1, -1, 4, 2, -3, 2, 2, 2, 1, -2, 2, 1, 3, 1, 3, 1, 10, 1, 2, 3, -2, -1, -1, -1, 3, 4, -2, -3, 2, 3, -1, -1, 1, 7, -2, -1, 2, 1, 1, 4, -3, -2, 4, 1, 2, 1, -1, 2, 3, -1, 7, 3, 2, 1, -1, 2, 1, -1, 2, 1, -2, -2, 4, 2, 7, 1, 4, 1, 3, 1, -1, 5, 2, 3, 6, 2, 1, -1, 1, 4, 3, 1, 2, 2, 1, 4, 1, 12, 1, 5, 3, 3, -1, -2, -1, -3, 1, 8, 3, 3, -1, 1, 5, 2, 1, 1, 4, 1, 5, -2, 2, 2, -2, -2, -1, 2, 1, 2, 1, -1, -1, 4, 2, -1, 1, 8, 5, 2, -1, -1, -1, 8, 1, -3, 2, 4, 2, 3, -1, -1, -1, 4, 1, -2, -3, -1, 2, 3, -3, 5, 1, -2, 1, 8, -1, -1, 3, 2, 2, 1, -1, -1, 1, 4, -1, 2, 4, 1, 10, -1, -2, 5, 4, 2, 6, 3, 2, 6, 2, -1, -2, -1, 4, 1, -2, 5, 1, 2, 3, 6, 1, 4, 1, -1, 2, 3, 2, 1, -1, -1, 1, 4, 3, 1, 4, 1, -1, -2, -1, -2, 2, 1, 5, 2, 4, 1, 5, 2, 4, 1, 2, 1, 2, 4, -1, 6, 3, 2, 4, -2, -1, 2, 5, 3, 5, -1, 2, 1, 3, 1, 2, 2, -2, 7, 1, 9, 1, -1, -1, -1, -1, -1, -1, 5, 2, 3, 2, 2, 1, 3, 2, 1, 4, 5, 1, -2, -1, -1, 1, 4, -1, 2, 3, 2, 1, -2, -1, 5, 1, -2, 6, 2, 2, 2, -1, 8, 2, 2, 1, 2, 1, 3, 2, 2, 2, 4, 1, 3, 2, -2, -1, 2, 1, -1, 3, 1, 12, 1, 5, 3, 2, 1, 2, 3, 5, 1, -1, 3, 1, 4, 5, 4, 1, 4, 1, 8, 2, 7, 2, 3, 2, 15, 1, 11, 1, 7, 1, 4, 1, 13, 1, 9, 1, 2, 1, 2, 1, -2, 1, 6, 6, 1, -1, 2, 1, 2, 2, 3, 2, 2, 2, 3, 3, -2, -1, 17, 3, 2, 1, 3, 1, 4, 1, -3, 2, 5, 5, 1, 2, 3, -1, -1, 4, 1, 2, 1, -1, 5, 6, 2, 1, 2, 8, -1, -1, 1, 4, -1, 3, 1, 2, 1, 3, 2, 5, 2, 4, 5, 5, 2, 7, 2, 4, 1, 1, 5, -2, -1, -1, 3, 2, -1, 3, 1, 9, 1, 7, 2, 2, 1, 2, 2, -1, 2, 2, 2, 3, -1, 3, 2, 8, 1, -1, 4, 1, 3, 1, 2, 3, 2, 1, -1, 3, 1, 3, 2, -1, 3, 1, 3, 1, 3, 1, 4, 1, -1, 2, 2, 5, 1, 5, 1, 4, 1, 14, 1, 7, 1, 3, 2, 2, 1, 3, 1, 5, 1, 6, 1, 5, 1, 17, 2, -1, -2, -1, 3, 1, 8, 1, 5, 2, 3, 2, 8, 2, 18, 2, 4, 1, 3, 1, 11, 1, 3, 1, 14, 1, 6, 1, -2, -1, 2, 1, 2, 1, 2, 1, 8, 1, -1, 2, 1, 5, 1, -1, 4, 1, 2, 3, -2, 2, 1, 4, 1, -2, -1, -3, -3, 2, 1, 2, 1, 1, 4, 4, 1, -2, 2, 1, -3, 2, 1, -2, 2, 1, 1, 5, 5, 1, -1, 2, 1, 13, 1, -2, -1, 3, 2, 3, 1, 1, 4, -3, 2, 1, 4, 1, 2, 2, -2, 4, 1, 4, 1, 2, 3, 2, 4, 2, 2, 6, 1, -1, 2, 1, 7, 1, 3, 1, 4, 2, 2, 5, -2, -1, 5, 2, -1, 2, 1, 3, 1, 12, 1, -1, 3, 1, -1, -1, 2, 7, 4, 1, -1, 4, 1, 3, 1, 2, 1, 2, 2, -1, 3, 1, 7, 1, -2, -1, 5, 1, 3, 1, 5, 1, 2, 1, 10, 2, 4, 1, 7, 1, 4, 1, 2, 1, 9, 1, 2, 4, 4, 1, 18, 1, 7, 1, 14, 2, 7, 1, -2, 2, 1, 5, 1, 2, 1, 6, 2, 2, 1, 5, 1, -1, -1, -1, 3, 1, 3, 1, -2, 2, 1, 2, 1, -1, 5, 1, 23, 1, 12, 1, 26, 2, -1, 2, 1, 8, 1, 15, 1, -2, -3, 1, 7, 2, 1, 2, 5, -2, 3, 1, -2, -1, 4, 1, 2, 1, 2, 1, -2, -3, -3, 2, 2, 3, 1, -1, -1, 1, 8, 3, 7, 4, 2, 2, 1, 1, 4, 3, 2, 2, 3, -1, 4, 4, 3, 1, -1, 9, 2, -3, 2, 1, 2, 2, 5, 1, -1, 7, 1, 2, 5, -1, 2, 1, -1, 2, 1, 4, 2, -1, 2, 1, -3, -1, -1, 4, 2, -1, -2, 4, 1, 4, 1, 2, 1, 3, 1, 2, 11, 2, 1, 2, 4, 3, 4, 3, 1, 4, 1, -1, -2, -1, 7, 2, -2, 7, 1, 4, 2, -1, 5, 2, 3, 1, 2, 2, 2, 2, -1, 5, 7, 5, 2, -1, 3, 3, -1, -1, -1, 4, 2, -1, -1, 2, 1, 6, 1, 6, 1, 6, 1, 7, 1, 2, 1, -3, -1, 2, 1, 2, 1, 10, 1, 6, 1, 2, 2, 6, 2, 5, 1, -1, 4, 1, 2, 1, 5, 1, -1, -2, 3, 1, 5, 2, 8, 1, 8, 2, 2, 1, 11, 3, 2, 1, -1, 11, 1, -1, 2, 2, 4, 1, 13, 1, 22, 1, 3, 1, 25, 1, 13, 1, 7, 1, 13, 1, -1, 2, 2, 2, 2, 1, 5, 2, 1, -2, 2, 4, 5, 1, 2, 2, -3, -2, 3, 1, 2, 1, 2, 3, -3, 8, 6, 5, 2, 2, 2, 5, 1, 2, 2, 4, 3, -1, 6, 2, 7, 1, 5, 2, 2, 1, 2, 1, 15, 2, -3, -1, -1, 1, 4, 3, 2, -1, 2, 2, 3, 2, -3, 1, 5, -2, -1, 4, 3, 5, 3, 5, 1, -1, 4, 5, 10, 1, 6, 2, 2, 3, 4, 1, 12, 1, -1, 9, 1, -1, 2, 2, 3, 1, 3, 7, -1, 3, 2, -1, -1, -1, -1, 2, 2, 3, 1, 4, 2, -3, 2, 2, -1, -1, 7, 1, -2, 3, 1, 15, 1, -1, -2, 4, 4, 3, 1, -2, -1, 2, 1, -2, 2, 2, -2, 3, 1, -1, -1, 3, 2, -3, -2, 3, 6, -1, 2, 1, -1, 2, 3, 4, 1, 6, 1, -1, 2, 1, 6, 2, -1, 4, 1, 5, 2, 2, 4, 2, 1, -2, 3, 4, 3, 4, 2, 1, 2, 2, 2, 1, 2, 1, -2, 2, 2, 3, 1, 2, 1, 2, 1, -1, 3, 10, 2, 1, 2, 3, -1, 2, 3, -1, 2, 3, 3, 2, 3, 7, 5, 1, 5, 1, 2, 2, -1, 7, 3, -1, 2, 1, -1, 2, 1, 3, 1, 2, 2, 4, 1, 2, 3, 1, 7, 2, 2, 2, 1, -1, 1, 6, 3, 1, 4, 2, 2, 1, 4, 2, -1, -1, 3, 1, -2, -1, 2, 2, 2, 1, -1, 2, 1, -3, -1, -2, 3, 1, 2, 1, 8, 2, 3, 2, 5, 2, 3, 1, 2, 1, -1, -1, -2, 5, 2, 1, 4, 2, 6, -2, 2, 1, 5, 2, 4, 2, -1, 3, 2, 5, 3, 4, 1, 4, 1, 2, 2, -2, 3, 2, 19, 1, 8, 1, -1, -1, -1, 2, 1, 3, 1, 7, 1, 4, 1, 4, 1, 7, 2, 4, 1, -1, 19, 1, 2, 1, 5, 1, 8, 1, 9, 1, 2, 3, 10, 1, 6, 1, 3, 1, 5, 1, -1, 5, 2, -2, 17, 1, 14, 1, 9, 1, 6, 1, -1, -1, 2, 9, 1, 4, 3, 2, -1, -2, 4, 2, -1, -1, 4, 1, 2, 2, 5, 1, 1, 5, 3, 1, -3, 2, 4, 3, 4, 2, 1, 7, 1, 2, 1, -2, 2, 8, 2, 1, 2, 1, 2, 1, -1, 3, 3, 4, 1, 6, 2, -3, 1, 4, 3, 2, 1, 4, 2, 2, 2, 1, 4, 2, 3, 1, 3, 1, -1, -3, 2, 1, -1, 1, 7, -3, -1, -3, 2, 7, 2, 1, -2, 2, 5, 1, 4, -1, -2, 4, 2, 1, 4, 4, 2, 4, 3, 2, 1, 4, 1, 3, 1, -2, 2, 9, -1, 3, 2, 2, 1, 6, 1, 2, 2, 4, 1, -2, 2, 2, -1, 4, 6, 8, 1, -2, 3, 3, -1, 3, 1, 2, 2, 4, 1, 2, 2, 4, 2, -1, 4, 1, 1, 4, -1, -3, 3, 1, -1, 7, 1, -1, -2, -1, 1, 4, -3, 2, 1, 2, 2, -2, -1, -1, 5, 1, -1, 2, 1, 3, 1, 1, 4, 3, 1, 7, 1, -1, -2, 5, 1, 2, 2, 4, 1, -1, -1, -1, 4, 1, -1, 2, 4, 5, 1, 2, 2, 2, 2, 6, 2, -2, -1, 4, 2, 3, 1, -1, 6, 2, 5, 1, 2, 1, -1, -1, 2, 1, 1, 5, 7, 1, -1, 3, 1, 5, 1, 8, 1, -1, 3, 1, 10, 1, 7, 3, -1, -2, 9, 1, 2, 2, 2, 2, 4, 1, 5, 1, 4, 1, 2, 1, -3, 4, 1, -1, -2, -1, 3, 1, -1, 2, 1, 7, 1, -2, -1, 4, 1, 5, 2, 3, 1, -1, -1, 25, 1, 8, 1, 8, 1, 5, 1, 12, 1, 5, 1, 2, 1, 4, 2, -3, -2, 2, 1, 5, 2, 2, 1, 2, 2, 2, 1, -1, 3, 1, 2, 2, -1, -1, 3, 2, 2, 2, 4, 1, 3, 2, -1, -1, 2, 1, 15, 1, 3, 1, 3, 2, -2, 3, 1, -1, -1, 2, 2, -1, 2, 1, -2, -1, -1, -1, -1, 8, 2, 2, 1, 3, 2, -1, 4, 4, -2, 2, 2, 3, 1, 8, 2, -1, 2, 1, 2, 5, 4, 6, 2, 2, 5, 1, -1, 2, 2, 3, 1, -1, -1, 3, 2, 3, 3, 3, 1, "$9", 2, 21, 5, 3, -1, 2, 1, -1, 7, 1, 2, 2, 2, 1, 2, 6, 4, 1, -1, 2, 1, -1, -1, 5, 1, 3, 3, -1, 2, 2, 3, 1, 3, 1, -1, 2, 1, 4, 1, 4, 1, 4, 1, 5, 2, 9, 1, 5, 2, 5, 1, 4, 1, 4, 1, 26, 1, -1, 8, 3, 2, 1, 6, 1, -1, 2, 3, -1, 2, 1, -1, 7, 3, 1, 4, 2, 1, 3, 1, -2, 3, 1, -1, -1, 6, 1, -1, -1, 1, 4, -1, 2, 1, 4, 2, 2, 1, 2, 1, -1, 2, 2, -1, 2, 2, -1, 1, 4, 2, 1, 5, 1, -1, 3, 4, 2, 1, 2, 3, -1, -2, -2, -1, 4, 1, -1, -2, 2, 1, 2, 1, -1, -1, 4, 1, 4, 1, -1, -2, -1, 3, 3, -2, -1, -2, -2, -1, 2, 2, -1, 8, 4, -1, 10, 2, 3, 6, -3, -3, -1, 2, 1, 3, 1, 2, 1, 2, 1, -3, 8, 2, -1, 4, 2, -1, 1, 6, -2, -1, 2, 1, 5, 2, 3, 1, 7, 1, 7, 2, 3, 2, 2, 3, -3, 1, 7, -3, -1, -1, -2, 10, 3, 1, 10, 8, 1, -1, 9, 2, -1, -1, 8, 2, 3, 1, 3, 1, 10, 1, 3, 1, 4, 3, -1, 2, 2, -1, 10, 1, -1, 6, 1, -1, -1, 4, 1, 2, 1, 2, 1, -1, 5, 1, 2, 1, 10, 1, -1, 3, 2, 3, 1, -2, 4, 1, 3, 1, 5, 1, -1, -2, -1, 12, 1, 3, 2, 8, 1, 2, 1, 3, 1, 4, 1, 3, 1, -1, 2, 1, 17, 1, 2, 1, 2, 1, 2, 1, -2, 2, 1, 2, 1, 4, 1, 2, 1, 2, 1, 5, 1, 2, 3, 3, 1, -1, -1, -1, 3, 4, 6, 1, 2, 2, 2, 1, 10, 2, 2, 2, -1, 3, 1, 2, 1, 2, 1, 3, 1, 5, 1, 8, 1, -1, -1, -1, 3, 1, 6, 1, 3, 1, 12, 2, 4, 1, 10, 1, -1, 10, 1, 12, 1, 6, 2, -1, 6, 1, -1, 4, 1, -1, 3, 1, 7, 1, 5, 2, 2, 1, 8, 1, 7, 1, -2, 5, 1, 3, 1, 11, 1, 7, 1, 2, 1, 3, 1, 3, 1, 9, 1, -1, 5, 2, 8, 1, 8, 1, -1, 115, 2, 2, 5, 10, 1, 4, 1, -1, 3, 2, 4, 1, 2, 1, -2, 2, 1, 12, 1, 8, 1, 2, 6, 14, 1, -1, 4, 2, 1, 4, -2, -3, 4, 1, 2, 2, 3, 1, 5, 2, 8, 1, 8, 1, -3, 7, 1, -1, 2, 2, 5, 1, -1, -1, 2, 1, 1, 6, -1, 5, 1, 8, 1, 3, 2, 3, 1, -1, 3, 1, 3, 1, 7, 1, 5, 3, -1, -3, 1, 4, 3, 4, -1, -2, -1, 3, 5, -3, -1, 2, 2, 4, 1, 2, 1, 3, 3, -2, 5, 2, 3, 1, -2, 3, 1, 2, 7, 3, 1, 5, 3, -1, -1, -1, 2, 1, 3, 1, 2, 2, -3, -2, 2, 2, 2, 1, 2, 2, 4, 2, -1, 3, 1, -1, -1, 1, 5, -3, 2, 2, 4, 3, -2, 4, 5, 3, 2, -2, 3, 1, 2, 1, 3, 5, 2, 1, -1, 1, 4, 2, 1, -1, 2, 2, 1, 4, -1, 1, 4, 2, 5, 2, 1, 2, 1, 3, 1, -2, 3, 1, 4, 1, -1, 2, 3, 6, 1, -1, 2, 1, 2, 2, 2, 1, -3, 3, 1, -1, 2, 4, -1, -1, 1, 4, -2, -3, 4, 4, -2, -1, -1, 2, 1, 2, 1, 2, 1, 3, 2, 4, 2, 2, 1, 3, 2, 5, 1, 2, 1, 2, 1, 2, 2, -1, 2, 1, -1, 5, 3, -1, 1, 5, -2, 2, 6, 2, 2, 2, 1, 2, 1, 6, 1, 3, 2, 3, 4, 4, 2, 4, 1, -1, 3, 2, -2, 2, 2, -1, 4, 1, -2, 2, 1, -1, 3, 1, -1, -1, 8, 2, 4, 1, -1, -3, 2, 2, -1, 2, 2, 2, 1, 2, 1, -2, 3, 3, -1, -1, -1, 2, 1, -1, 3, 1, -1, 8, 1, 8, 2, 4, 2, -2, -1, 2, 1, 3, 1, 11, 1, 2, 1, 15, 1, 3, 2, -1, 2, 2, 5, 1, 7, 2, 3, 1, 2, 1, 2, 1, 2, 1, -1, 2, 1, 4, 1, -1, -2, -1, 2, 2, -2, 3, 1, 4, 2, 3, 1, 3, 1, -1, -1, -3, 2, 1, 3, 1, 1, 5, -3, 10, 2, 4, 1, 8, 1, 3, 1, 2, 1, 5, 1, 3, 1, 10, 3, 3, 1, 4, 1, -3, -1, -1, -1, 2, 1, 7, 1, 7, 1, 3, 2, -1, 10, 1, 3, 1, -1, 3, 1, 3, 1, 6, 1, 3, 2, -1, 3, 1, -1, -1, 7, 1, 3, 1, 2, 2, 13, 3, 4, 1, 5, 1, 11, 1, 2, 1, 2, 1, 6, 1, -1, 6, 1, 7, 1, 11, 2, -1, 12, 2, 33, 2, 8, 1, 7, 2, 17, 1, 3, 1, 18, 1, 2, 1, 14, 1, 12, 1, -3, 4, 2, -2, 3, 1, -1, 4, 3, 3, 1, 3, 2, 3, 1, -1, 2, 3, 2, 1, 13, 2, 1, 5, -1, 3, 1, -3, 2, 3, 4, 4, -1, 13, 1, -2, 3, 1, 4, 1, -1, 1, 4, -3, 7, 1, -1, 3, 1, 11, 1, 5, 2, 2, 1, -1, -2, 11, 3, 8, 1, 4, 3, 14, 1, 4, 1, -1, -1, 13, 1, -1, 5, 1, -1, 5, 3, 3, 1, 4, 2, -1, 2, 1, 6, 1, 5, 1, 4, 1, 4, 1, 3, 1, 5, 2, 7, 2, 3, 1, 6, 1, -1, 3, 1, 9, 1, 10, 1, 5, 1, 10, 2, 4, 1, -1, 6, 1, 10, 1, 12, 1, 22, 1, 10, 1, -1, -1, 3, 1, 3, 2, 1, 5, -1, -1, 7, 1, 3, 2, 4, 2, 3, 1, 2, 1, -1, -1, -1, -1, 3, 2, -2, 4, 1, 2, 2, 2, 1, 3, 1, 3, 2, 2, 4, 5, 1, -2, -1, 2, 1, 12, 1, 12, 1, -2, 3, 2, -1, 7, 4, 3, 4, 4, 1, -2, -1, 4, 1, -1, 2, 1, 96, 29162, 3, -46374, "txH94FoBDkm3D_EAAgD2AAACAP4wAPDfIQAAAAAAEAA", 8, -14, 2, 6, 2, -8, "sSUfPvAA6P0a_t4u4op_-vGGkQIy6vv030INAPQAuBb-Df1vgQDPAJ87AE52bgAAACIAAAAAAAAAAAAAAAAB_wAAAAAAAAAAAAAAAAAAAAQA2iAAAd4B_wAh4CE", "$5", 1, -220, 1, 342, 2, -3, -1, 1, 3711, 96, 46354, 10, -50198, 6, 50668, 20, -49892, 20, -40, 10, -40, "rMAgxw", 10, -46414, 2, 46404, 12, -50704, 2, 50692, 95, -492, 1, -46565, 3, 52992, 1, 225, 89, -225, 1, 133, 96, -6654, 83, -46597, 11, 46814, 96, -311, 86, -46597, 8, 46726, 96, -223, "$1", 8, 127, "$2", 1, 5763, -1, 1, -2, 4, 1, 2, 30, 2, 2, 2, 4, 2, -4, 4, 2, 2, -46, 2, 34, 2, -6, 1, -8, 1, -25, 2, 25, 9, -5790, 96, -154, "$C", 15, 58, "$c", 13, 0, 2, -58610, "2TkBDw_PAwIeAAAAAQA", 4, 140, 1, 123, 1, 9, -3, 1, 46, 2, 19, 1, 87, 36, 656, 15, 13, 3, 3, 2, 38, 4, 36, 1, 35, 1, -885, 1, 3452, 2, 10, 11, 47005, "Ad_sEQH_Af8", "$8", "6mbtBAOwZwACHOMAAAE", 4, 58727, 37, -46792, 21, 46755, 9, -47041, 1, 633, 2, 234, 3, 12, "oSIJAgACWrEB_T4PsSwzAAAAAADLAQDoOhG1OQ", 3, 51155, 1, -46827, 2, -98, 2, 96, 1, -249, 2, 150, 10, 52650, 4, 1, 14, 1, 4, 1, 1, -52782, 12, -79, 1, 11, 13, 47084, 76, -49921, 15, 49845, 2, -30004, -1, 6, 2, 2, 2, 2, 9, -2, 4, 3, -1, 6, 1, 3, 1, 4, 1, -1, 3, 3, 2, 4, 2, 2, 3, 1, 1, 4, 2, 1, 2, 1, 2, 1, 4, 3, 13, 2, 2, 1, -1, 4, 1, 8, 1, 11, 1, -2, 2, 1, 94, 27790, 12, -27884, 5, 1, 2, 1, -1, -1, 2, 1, 2, 1, 4, 1, 4, 1, 3, 1, 2, 1, 6, 1, -1, 2, 1, -3, 3, 2, 2, 1, 4, 2, -1, 5, 1, 2, 3, -1, 7, 3, 4, 1, -1, 4, 1, -1, -1, 3, 1, 4, 1, 5, 1, 94, 27750, 11, -27844, -1, 2, 2, 4, 2, 9, 2, 6, 2, 2, 1, -2, -1, -1, -1, -1, 2, 1, 5, 4, 4, 1, 19, 1, -1, -1, 1, 4, 13, 2, 2, 1, 5, 1, 3, 2, 94, 27713, 3, -27807, -1, -2, 3, 1, 3, 1, 2, 1, -1, 11, 1, -1, 8, 1, 16, 3, 23, 1, 9, 1, -1, -1, -1, -3, 7, 1, 3, 2, 94, 27687, 1, -27781, -1, 7, 2, 4, 1, 8, 1, -1, -1, -1, 4, 1, -3, 2, 1, 5, 1, 2, 1, -2, -3, 1, 5, -1, -2, 2, 2, -1, 4, 1, 2, 1, 2, 1, -2, 4, 2, 4, 1, 8, 4, 3, 2, 7, 1, -1, 3, 1, 5, 2, 3, 1, 2, 1, -1, 94, 27632, 3, -27726, 3, 1, -1, -2, -1, -2, 2, 2, -1, -3, 5, 3, -2, 2, 8, 2, 2, 3, 3, 1, 4, 2, 4, 4, 1, -1, -3, 2, 1, 2, 1, 3, 1, -3, -3, 4, 2, 2, 2, 4, 1, 2, 1, 2, 1, -3, -1, 4, 1, -1, 3, 1, 4, 1, -1, -3, 3, 1, -2, -1, 2, 3, -3, 2, 1, 2, 1, 2, 3, 3, 1, -1, 2, 3, -1, 94, 27537, 7, -27631, 6, 2, -1, 5, 1, -1, 4, 1, 7, 1, 3, 1, 8, 1, 2, 1, -1, 3, 2, -1, -1, 2, 3, 2, 1, 2, 1, -1, 2, 1, 2, 1, 10, 1, 9, 1, 2, 1, -2, 10, 1, 2, 1, "w4b0g2SlOrbQuu-xjw6jZvSaYHAOjSBBTWVTyypcVUSSLbJk6PmeBZo53mQ4T9_2qhOOQ9op1URRrscptLY6eVs-RrhU_cglXWeuZlMr24dXFeNQAPLGxDuWuf8mDFJeAgEBAAYBAwB230HBDPEB_yIAD_IL9vokAdXv9BQD9iToGOYQ2xQMDgnICQgOE-H_8QEn1iToBSsKyx7XQOjzBPEP7us-1RjrDvH-IBbPC_AA7SXf_ywSzgoBGP3qEA4Puzz2_tM2ySQAAAAAAAAAAA", 3, 1, 5, 1, 8, 1, -2, -2, 3, 1, 2, 2, -1, 2, 1, 2, 1, 2, 1, -3, -1, 11, 1, 4, 2, -2, 3, 1, -1, 3, 2, -1, 5, 1, 1, 4, -1, 3, 1, -2, 3, 1, 8, 1, 8, 2, "XCd040NPKxPzDsQTeGghIJ7FcENQg2u6PuMtkaiaPPsAzTXHcJFD_phE-mcqLmaXA_wqhXHzb6y62SEAvNtRC1wVFH0YhUkAAaG5Yi3PbbSf_kEfRRXViSw6E1SvsjZ3DhG5CUHCBwAEJhDW9RHo8wA88Q0HvCLnBxEX0SnlFOIh9_ciAQEPzCbq5BkMAeYAAPMAFyDQ-gAwySkPBgH48A7V7QQAPAAAAdj3IgcUxfEk6QYK_-0J7QAW5ysg1w", 4, 1705, -3, -2, 2, 1, 12, 2, 3, 1, 3, 4, 6, 2, 2, 3, 12, 2, -2, 2, 1, -1, -1, -2, 3, 1, 2, 1, -1, 5, 1, -1, -1, 13, 1, 9, 1, 3, 1, 5, 2, "5OCwRCTMOswsd2hLstGa6xrfc5mlqOEGnWp6LPVh2agtzzWkjvzUSbydoXJE7rHS9WH6lk1jodMn_Qsj-09LwFDkvvYqZPZiCa7OiKG0WfjeLYWFuY5BiwjRtGiTZwnPAQF3_ukVEOH-Mtjn_xIw59QPJP8A7f4uyfABNM_3EA0RFNAEDxXf-yvqFwPOJAIUujPl9QAQEgDMHhnfGO39HdAo1AIc7zLV8DAA5BHs9wEBLtcFJdj_JBLz8xW6SALODQQAAA", 4, 4, 2, 1, -1, 4, 1, 6, 6, 2, 1, 3, 2, -2, -1, -3, -1, -2, 3, 1, -1, -3, 2, 1, 2, 2, 3, 1, 2, 1, 1, 6, -1, 4, 1, -1, 4, 1, -1, -1, -1, 2, 1, 5, 3, 12, 1, 8, 5, 4, 1, 7, 1, "OuIaRv8g4dvm6-9j_hl-FDtzUlzTCDT-1wxr7sxnT4iXvjjqJF7dirY3D7LdmlWknmxYHvAMF0Z-O1TKQwixKWDfF4dsuJuYHK4HlxPgd00wjIvbL9x2Nt58yvGi9VcFAje7MNMSEOD7PdUy0-8Z7vccH9MC__wQIfEOzQr5DSr3-9wV3hP48vos5g8c1y4K39sh7vAZI9A75h-wDTHy5gvhADXX_gcv5Bns5xrTMPnXM9H_Gek7BwHYKNM", 3, 3881, -1, 2, 1, 2, 3, -1, 3, 1, -2, 2, 3, -1, -1, -1, -1, 8, 1, 4, 5, 4, 1, 2, 1, 3, 1, 3, 1, 4, 3, 3, 1, 3, 2, 14, 1, 3, 1, 5, 1, -1, 2, 1, 2, 1, 6, 1, 3, 1, 7, 1, "QGcuONUd3vmhveIYXpl76MonZCsdUOutXaIZR3_ru3IQvMRymArRqa7VltUV0EgGfxTHTLXF83u7u2G6yqyXWfq3MvNwBp_S4mSWgO0TkJXUKdMeMimQ8V9cU1P5qHjYJ-0l0Ar6He_mM9P5JwXkADe9AhzzMsIPAyjEGBEK2hz3DvUe-dITF-DnO94VBNL9-wADKxXr0z_t_-r58zH1BvES6PQAHewA_wAyzyvs--z3-xflEvwN4z_71zE", 6, -5922, 10, 1, 5, 1, 15, 1, 5, 1, -3, -1, 4, 2, -1, 9, 2, 2, 1, 2, 2, 1, 7, 2, 1, -1, 4, 2, -1, 7, 1, -2, 5, 1, 2, 2, 4, 2, 4, 1, 3, 1, "IByHcxuivw0fRxen8vxakYfNOAYBnGLkyYjbhDMKgJaD39_s5wILzWBIn5AppfVhzqjfOgHT35pRqfAB8gGL4UTQIL7iT4kN9F5OeV_-yXLY9TWHgIhvyGxl1nYf0mAg4uwFPdMd5QfjEQ0e1CfZBO4y5eoRK8IMHeL3KOYw5ukAFxjiBgX82j_I9x8h1hb3-xLbCPz5LffjATHvGcsLCvjhRsAe2ibpAvkU_g3bQ7sBEfFA-AHlBg8I_cc", 7, 9650, 12, 1, 11, 1, 5, 1, -3, -2, -2, 2, 1, 2, 1, -1, -1, 3, 1, 2, 2, 2, 1, 6, 1, 3, 1, -2, -2, -1, -1, -1, 7, 2, 2, 1, -1, 2, 1, -1, 2, 2, 4, 1, -1, 5, 2, 2, 1, 2, 1, 2, 1, "Ae3-muyXHmwHf_mPtl7lYovTT2I9OQDJ5NDAJGVut2EOOUPSD-NZC3pwXP1Nefdg90rN2a9-SfMYZLhgQkU-Ux9gFoLEOguuJOjpXH7YG2tQDffSsnzpojLz4GC7WpABAQBOKN1BBAf2xjDDAAMz3fEW5xHxHOQRAzH2BOUb5_QHABnNHxbaLuveEOsh_R7W-hrZ-UXF_fw61zO-PuIa0_EFAP432Sb10A74LtZCsUnzzwbzDy4BCMcg0S_cPdThLAAAAA", 15, 1, 3, 1, -1, -1, -3, 6, 1, 10, 1, 5, 1, 24, 1, 3, 1, -1, 4, 5, -3, -2, -1, 4, 1, 3, 1, 2, 2, 3, 4, "ngIAjaCI9MA-sNT6GBxjkA7zk66fBOYGLiWFvW1uaAXwlPJ1Vr_6g7NrAnzGhNIimeQYgHKtzvHqsKe6YwrBsQEkhYXQqVbtGsLgTSSMbZ-LmnbKBEss0ABLzbTZBujINJUAAnoAABPGLPzU_0jWBxLZFwrrDR3q0x_jPPQK5SfT6yvjG-I0w_U98-ceFL5D6NM4ySzeDiH1D8MY5izZGvsQ3fURAhvSDgsg1TkD3fsgwS4Mzvj-BQUMG9sHAC3PDg_UABgTAAA", 3, 1, 5, 2, 11, 1, 11, 1, 10, 1, 2, 1, 4, 1, 2, 3, -1, 6, 2, -1, 9, 1, 2, 2, -1, 3, 1, -2, -1, -1, 3, 2, -1, 2, 1, 3, 2, -1, 2, 1, -1, 3, 1, "JwEDQDvkIWUTbupp7MqHIUqzI_oWxMF3UkMZQqWs1qBCknXll9ZTSBY8suilLYotndioppsAJJGHlWIW5JcweLFMtgRASDHuCppmtAY0taXY9vHgpxySVz3Z1F-lNd6lHnUAAXsAAPIADA_XFu0twELUHADdIwzFNwTM9_5I3A8MzjALwybVAgA12gQr4vjwF_IAEwYN1BjsKMQBQusB_t4S-RT7JOf-_egx5doAF_n-POL13UXt5B4QAP66BirqJfPm-CH8AAA", 4, 1, -1, -1, -1, 6, 1, -1, -1, -1, 2, 2, 1, 4, -1, -1, -1, -2, 2, 1, -1, 11, 1, 2, 1, 2, 2, -1, -1, -1, 2, 1, -1, 4, 1, 7, 1, 2, 1, 3, 1, -2, 4, 1, 3, 2, 3, 2, 3, 8, 2, 1, 3, 1, 8, 1, 3, 1, "wnxXTVVjzSwAEL8-Z9V0ki9PN1SgP_fK4ajxfCrN96KMpmxB0OXdjmmjOHvMZq1zkCD_U3lZz3gkByHe5MmeXOIZNZtUU2gXDExabdOklsmZDUoHTE_yN-cPnlzNAPxXKej1CO0OP7A_wwoE_g_2K8RDvhoW8OUQJsw29NEn1B3v_ka0MxTy9OUzvkC8It4JCCbFFP4I6Qr2OPIe5uEQHcQNMuQVziHnQPb6DPDr8v8mAMU93_ot-8YRIQfFJw", 4, 2, 4, 1, -1, 5, 1, 2, 2, 3, 1, 3, 1, 3, 2, 3, 1, 2, 1, 5, 1, 4, 1, -1, 8, 1, 3, 1, 2, 2, 6, 1, 8, 1, 6, 1, 2, 2, 13, 1, 6, 1, "QnWwDa5-DdPbRAY5QYkcKozKmsuQo8zOfEzx5T28qrjbgPGfmd9xCyfZV2iFzciyybZ4sASypFPVBJEDsleHk6uBNvAdUxOgxepkiInmJYQHXX70bdGuXJt0dZJb-Yt8HsES_-INP_fQLwe9Ge72BCoA5f8C_P8R-wDtDhvW_jbfJckn0xrnAS4A5RHb-wUiFgrWASD8Fe_JSNfqE-70-hwe2C_FHBYYz-4EH9f6JOH__QQA-hEV5Cz8B-sK8g", 10, 3564, 37, 1, 6, 2, 11, 3, 7, 1, 2, 2, -1, 3, 2, 2, 4, -1, 4, 2, 3, 1, 2, 1, 5, 3, 2, 1, "Jybdd-0XjHkldu-SadYDxvK5de1g0oyjhDpOQIDFd7KNAtTW-Xc1XM9faAVV9ggAwGG0YzOkcQni0tLhloXYvRzOXWs-5YuqSucOpUn53VFLXro7GVCCQrs_PcSxpSkAXyfPDewe9iDS_yD7B90BON72AQ3qFAj1J_Dk_fUgF-X87gMl3j3aD_X62w8R9fgCLOTzLNABJtAV9QHyDQYn7NYh_B8A8wXj9EHSAB_h4iET3_439uzYBgAQDgX_AgEA", 3, 1, -1, -2, -1, 7, 2, -3, 2, 1, 2, 1, 7, 2, 6, 1, 8, 1, 2, 1, 14, 1, 21, 1, -1, 4, 1, 3, 1, 3, 1, 7, 1, "jNiTxuR7yvwf_3dWuLt4A1qYswBV3Xy7KebtoP_iql7UdZV1_d4OMel4TVPCXq2BOULpuS-z84uI9Lq-x0K6VIi7I7lZLSzGB4simCvExWt9Hmx8ZICKmIA7j2x-SIAZ9uAcE7slAdUTASftGr0NFffnByTl7jDcJ97vCvQq2Q4N7gAwANr6N8MlANgR8vYM9zEV9egfvCrUGTPAEQvhBR8a3OAvAtcmBOX_EQDqARjUA_8y5in7APwM5tM", 55, 11840, 8, 1, 33, 1, "ZcogHaB0IVL65ik_GCYE3O1bbVDb-8juJM-tJXw8grRI6vq5dMbwp7mpoNkbCQNnqla34HFe3vOA1tEbBvOBE9EP7EG226bSq9lFXrNMWCz4WjnH_p5ispfXNU8ai1Ay0EfVAP_x8gkDEf8JD-TxMsg-Be_kEPgPzkLdLcD8DjDj2DLxFxDm_9QTLP4AxCfpABMDDw7M8DDm__wUA_MRC9AJI_3z2_4nFtEBHuosvR8c9Bi5PgMIzxMW4f0", 13, 4128, 7, 1, 76, 1, "PXSTG6tMGkHzHfP0G8XQCBjQKejvJ0SMiP7h7uhRiyn1Vlcy5PRWp5UUCIiiaAU3AOOHM1B1P2hUb6t3m3mOZUAQwfMBxLro8tsGED9qoqVdDnsgk-kMHGmE2vN_31z2Mc4y9O82shIcAALQPdsy_8ENMMoWIuMA1x8K6RcE9SS3It5DwhIAHAHSCBkiyxAD5z7p2fgj1x4U4gH69DwBB7oEDRDiETu89ifcK-YB_QHtIhfIOvPZLBG9Awg", 64, 8447, 5, 1, 5, 1, 22, 1, "yhh2hq3wFcpNUOiNd3ihH611vv2rv2h6OwrybfPsexZjEwXfwTkhvztEFu9mW7CTYszd20zVA1L4Qn9j5z2xRpAbUFN1X9kGZx8xQdGA4i5xg7g2wL3ZROrlz9jyPk8r8yMKu___AQsEBugQ8Qb6BSH_5wMb5gDsIhDiDifAK-UBECDh3_z_G-MBCTD11QIJ9_0m5vsI__EP-QztJggPzSrR_gwq89ck1BD8EOgo9_YPAO7s_SjmHgrVQrU", 36, 11741, 24, 1, 3, 1, 1, 15, 1, 5, 2, 6, 1, 25, 1, 13, 1, 7, 1, 12, 1, 16, 1, 5, 1, 13, 1, 24, -1, 7, 1, -1, 10, 2, 2, 2, "iJ5b4KE_qft8aUBuRb2ZKFjCSrPwhoyk1gciXiuTzMoJM7siH45nzQNIUvNUrp5qeIRuwzR9pnUQS2TxcC_I724GbFjgD9hMIgbCV_JHfdeXTMq6ByVLJ4xHol4CRIUCmcgN6Q_98wwA_DjBC_My-g7GLuQm99YO-hkbux4d1ybYHvH-BvUJ7DLXBvbvIA7PCjjf_eX8SP_w8wXUBg0c_PD8AegCFQos3fcH9gXzKgvdCgDRFOYF_ybb__7_ADAA", 4, 1, -1, 5, 2, 3, 3, 2, 1, -2, 4, 1, 4, 1, 2, 1, 8, 1, -1, -1, 5, 1, 5, 1, 2, 1, -3, 2, 1, 2, 1, 7, 1, -2, 5, 1, 2, 2, -2, -1, 3, 1, 4, 1, -1, -1, 5, 1, 2, 2, 6, 1, 2, 3, "4ujGEhDk52X_al0rkVhSgnhC3MVMcAbqGrcvvbRhSK4vVqOgj7w2FteoH_vgcsJ9qgXaaiRjXx4dhiLsD2XbsOM-BI0-cmMxqP832F_9t2yqtiPJvgscsXkrsU2igiQCAHUFAvAqvCLg-zEDDAbJAg3xBxwTzBAO_tUXFAbMQQLV6D7YHNAl_Oo04N8WMckH7Tbo4iEB8xEft0IM0eQ8xw4REBMJ9bsw0h8mxjy7-yAG9Q8h3N0k9_rqTuHUJ_8FAAA", 4, 1, -1, -2, 7, 1, 3, 2, -2, 4, 4, 2, 3, -1, -1, 2, 6, 3, 1, -1, 2, 1, 6, 6, -1, -1, 2, 4, -1, -1, 2, 1, 2, 2, 3, 1, 4, 4, -1, 3, 1, -1, 14, 1, 6, 2, 12, 1, "hv1dZDSH_dA7O1q7Igr4KbDqMRH4pbxSPN4l0PDnRaDHxSGf-7M73Vv7XBrmNE57jvsuxDvMt6rUDwNinJzj54X3VkTdalWrMt9lgOkVmPuzpDWvcUCI_1vyMehlyFICAAICAZbBCzTT8QoX9Cfs0UXGEvPwMxYC2h_2ABHRCuY3zDi6QLsW9wAjB-bzFPsQ3gf4E-X7FRLtLcD_HhIN-QP4EQXmH-786S3k20XVBQ4UALz-A_dQtTzy9iLt6Bfh-w4RAAAAAAA", 6, 2, 2, 1, -1, -1, 1, 4, 1, 4, 3, 2, -3, -3, -2, 2, 1, 2, 1, -1, 1, 9, 5, 1, 7, 3, -2, 2, 6, 2, 1, -2, 1, 7, 1, 6, -1, -1, -1, 4, 2, 3, 1, 2, 1, 2, 2, 1, 8, -1, -1, 3, 1, 13, 1, 2, 1, -1, 3, 2, -1, 5, 1, "P-lomMYgxeNt2RTA_-qoko-qTqsPYu7q8JJaPGeIro2-mKjo4E0O9B-MEjJQ6oq4z2rGehokCE1k7AZPqXuGVtSft3tf21x097RLAWde_3dbo63_j19NEJCDyR9vrkuBC_YB8_bzJPAQEtYMHb8wzg0uAcEl9AEpBtr7C-M71hTn9f4BOwC5NgDmDB_e9fMcGgblE_3THf0Q4xvUAwoPB9MAAQglGOvhFA709fD7LOv89hTv-zXRIRf2wAA42A", 6, 7367, -1, -1, 3, 3, -2, 3, 3, 5, 2, 4, 1, -1, -1, 3, 1, -2, 2, 2, 4, 1, 1, 8, 5, 1, -1, 4, 1, -1, 6, 1, 2, 1, 5, 3, 2, 1, -1, -1, 8, 1, 6, 1, 4, 2, 2, 4, 3, 1, -1, 7, 1, "eZcPekuA6mRxf_wv0nS9bb5TcPaZRxwGxRqmiXXSxXcA3rjqZU8CeJZiLDKZNw7fhgtV8Gp83IseA2MTsGQWulaigN47irNwnKtJ9sV5ImafHw_yOvDbAjciN_3-o2Qi5Bf37DfHBRzVRs4D7Dv25vX7ENwLEu0O-PQPBg8B-wjo8gBA_Mok7uILJ9n6IiHADR7fNdjnRbgJJtk-uRzwBu0ELg_eF938Guz__Ps3Db4HHdv6QADY8wcL3wo", 15, 9810, 3, 1, 2, 1, -1, 5, 2, 6, 2, -2, -1, -3, 5, 3, 2, 2, -1, -1, 6, 1, -2, -2, 4, 3, -1, 1, 4, -3, 1, 7, 2, 1, 5, 1, 2, 1, -1, -1, 3, 1, 8, 1, -1, 4, 1, 8, 1, "aX32fBFADlU_SGdvNWdgIrlOirsICutA_Y4gfyAtxUl36P8glsS5S6r6wVd_9ytXz7Z3SiJoq8TqoYXeQw-WYR76XxXiGzEbDml3UJTefu2herBiQxdIvqImPzHcrKGC4AoG8DLqA-zkDvr5DvkNIO_u_hsPyRczzRrP_BzpOOXsAhTuAQ_tD__4CgcC_v_dAfsQBxsA4vL-HhgF3-gs1zEFCfu-HekhAuoO__Al5BADBuY3xRXfIR_LAPAi9w", 4, 5778, -3, 4, 3, 2, 2, 2, 3, -1, 3, 1, -1, -2, -3, 4, 2, 2, 3, -2, -1, 2, 1, -3, 1, 10, 2, 2, 3, 3, 2, 2, 2, 1, 2, 1, -2, 1, 6, 1, 5, 2, 2, -2, 1, 4, 4, 4, 3, 1, -1, 2, 1, 2, 1, -1, -1, 5, 1, 2, 9, -1, -2, 2, 1, -2, 2, 1, 10, 3, 2, 2, "LgEBBAMBJtlz-4qkHEUqWof3T0Ap34UeHVaUmZWW-ReOE2V5CM2KEZqKvu0PpqnA-qjLv9qHyCFfzmr3yqszDRrbA6BHwEHLvOZUex_-pwE_hnD4T-UK26ItIbpbq68-eWXH5K0AAQABAAKDAAAAAADSLPQB3SLbDC_w1SIo_tcFBesT6zb1xyzOCSsC2vMjF9H7FSzCHiP07dYQMro1Af8B0xDwDwcf2gr3BP369_UDHvgF5RfxEgroJB7GFAAh88_yAQUFH94WI9ANAB_YIAAAAAAAAA", 5, 1, 1, 4, 5, 1, -3, 1, 4, 7, 13, 2, 2, 7, 3, 2, 2, 4, 1, 3, 1, 4, 2, 2, 1, -2, -1, 7, 1, 4, 4, 1, 5, 1, 5, 2, 2, 3, 2, -1, 2, 1, -1, 2, 1, 4, 1, -1, -1, 3, 1, -2, 3, 3, 3, 1, 3, 2, "cMw38Cc2fX28YEZXVdwBmQ4G4e7cOtMoYLD4NwydAmek8TgR4EGsUz6wEysU4b15_A8aUyIO_DNNr9QY6h-j0CimG0CFyKW7lLF_jrU6U0yYUT6XcHnFrosrvJgors0AYA0F8DIAvzzs0z7CUPYAvh0h3R_MBQ4A_O0t_tkt2gMIK9D7CA_XAQ46zRvd8yvYMcsSGhq7_yv73jDiFeIRK_jd5AMb9gIG9Djz0xYG_9VC5PjqO9shxjPgKM4-1BUA", 5, 3, 3, 2, 3, 1, -1, -2, 4, 1, 1, 5, 6, 1, 3, 1, 6, 2, 8, 5, 6, 1, 3, 1, 8, 2, 10, 1, 5, 1, -1, 4, 4, -1, 5, 1, -1, 3, 3, "cgECAQEAWV9UFxdMnptXLZ5hKLiLZJxZozvVbLZRGMqRjMVJEP8znvHM-WQj8_7U-BIZE6hehiCoeBcoKZCZKQYhAhjEMQq0r9v8ZwcuwekHv0m-GxOx37U-S2B_FUVUmvytt4QAAAAAAM8HRe7GBEHPKtvlJO0Q4AAt8QbdS8sPHvL38gDgFg3kDfE1Dskc4hDo9gAROLc9xwcl5OwX_SEB_wTq_e0j0xIEGQMFyQr-Nr8e5TgGB-_vIQDYFd0FCRf9G7w1wQU", 5, 12475, 4, 1, -3, -2, 8, 1, -1, 2, 1, 4, 1, 13, 1, 2, 1, -1, 3, 1, 2, 3, -1, -1, 2, 1, 4, 1, 2, 2, 2, 1, -2, 2, 1, 6, 1, -1, 2, 2, -1, 5, 2, 3, 1, 11, 1, 2, 1, 3, 1, "HkTtgVPshdBWnBI2RPimcz34XxcJqfj89ncgXSeuXO1-am-bUdDQ8eZjkSEI_L0P2K6rvtmlbPsa1swXlOd8RABY3b9MN7R_ePtHvHJFLqSYKRjUo6OPyNguBUzUq08WA-35FjbI-BoO6_voM_Xv6xoS0gUcCusND-X19h8XDQHOKfTUF_Yd2fcGONnoDizg-xf2EtBFxfg87ts0-fwAC9f4BQwMEu393_s_3-0k-_Pv_xsL4Q3qHQD94Ss", 9, 1551, 4, 1, -1, 3, 1, 2, 1, 4, 1, -1, 9, 1, 10, 2, 5, 7, 4, 1, 11, 3, 2, 1, 4, 1, 5, 1, 3, 1, 9, 1, -1, 4, 1, 2, 3, 3, 1, "AdmNckbkKLzOwVdgOM-xCvfJHqAdJyvvnM4nVEMqsCroi2GliaFvrI-V0rc8pZ7yQGAhDmAUSvF2iKWoTlaudRDWBwBAPb691uchLg_hR5iNzFI90MAgTa3IrjC5wFAAAnf_3C7XB_sZ8wkd0SrNJOsD6Uru1TDIJNgNPr8GGt_2GecUKAbCFO8BOr4BQgjT8gL7LgLa_TfCAAjy_iPbNOIBA_ctxC_rCNk_zhYU4QAZCBcBvQso2f_7GN4GBwoWAAA", 7, 1, 11, 1, 7, 2, 3, 1, -1, 3, 1, 6, 3, -1, 7, 1, 7, 1, 5, 1, 2, 2, -1, 6, 1, 7, 1, 4, 1, 15, 1, "VeHVRhu42w3gJ69wwzIsrB99zaHXYL6s7eWg5qM2JF0Kc-j3XgE1gIq5yX9-iTA4JjuFHtGVcUj-f1NdXQ8JufQj-uUNA1XtuvLV6mS3-QWrxdtYIuYR3j4Liaz12qQAYPIu5CTt6Qr6NbwfGuALA9ojIeoJ7e8J9f_yChna-x0V2_oB-QBKxAoZ4Dj4yzAA2R7i8S0Pvi4T7NQIFu0w9RHz9wsQAOgc3uQeFgbj4ggYCeTtKvUJGM329g3-_y0A", 3, 1, 5, 1, 11, 1, 4, 1, 16, 1, -1, 14, 1, 3, 1, 16, 1, 2, 5, 5, 1, 3, 1, 3, 1, 8, 1, "bbAsw74F10P_bcvWbtz83wC9cSRvfL_aXYiiIO5Ws7bz0dfdunTFQaER0kujCzgRHT6_1J0xriFqmT3NJKTN7r7HqzfWq49Fv60F39FvxOtPpzHKT4BXuECMVG6mlqkBAHPwKwDyAuDxGSXIBwzrDSnp-OkTC_odAMsUHfDr8B387Az0EBnUJ9Q-3yDj8woBEAbkKN0p9c4ZE_z0Fd7qPAfONfbH-hfwCg3lCv0U6x0A6yL_4gQo6BYAB8r1ARwWAAA", 7, 1, 7, 10, 5, 4, -1, 6, 1, 5, 2, 2, 2, 1, 4, 2, 1, 2, 3, 3, 3, 5, 1, 3, 1, -1, -2, 2, 3, 2, 4, 3, 1, -2, 2, 1, 4, 2, 4, 1, 3, 1, -2, 3, 5, 4, 2, -1, -1, 3, 2, 2, 4, 4, 1, "FAEptmRQ_4wM0jUdRFjPh4CQzgyM-5sdntroyr18k4Ft3b7wQ_iUxerrlRTVHVBQFYHYAwotDbB3LWrXsBFixuK1zas14k4q07q-lAqlHDs0z629TRQgFefHLnkgvKt8FwEBAQADhwDl8vL-EAUfDtgp5t1Ayxvu-xgD99sS9zfBKAHcCTHd7_v9_R3oDTXpBgIHxAgl4QAfHfgEAM_wCfMO8TLn7RoU4-4z0w8FJbYi6x3rAxDq-__0M-sH2xkY4AYC-PoBLQAAAAAA", 3, 1, 4, 1, 2, 1, 2, 1, 2, 1, 3, 1, 2, 1, 7, 2, 2, 3, -1, 4, 1, 3, 1, -1, 6, 1, 2, 1, 8, 3, -1, 3, 1, -1, 4, 1, 3, 4, -2, 2, 1, 2, 1, -1, 5, 1, 3, 1, 7, 1, 5, 1, "zeDCdPZnrjqvWhKm0kbFSgoTbX3vWNtzvsz93-X1ZvqzCWD8c72B99bj8t8sLvmJ-3OPxXmhZ3BLoxSKXpS7Cpb1lpotrQXV7qCvq_NlBJWh_U8khPbu0qpyyvzoWF0C9ET42e7_C-4hDwQC1fYADSLpHs8hC9VGtB8e0AXyI_gY3zDp1iYDGMAq9e8k5g3oA-4QCfH3QLoeH9EJHebsABcA4xXwL80ACAs00AzgAA4r2wv2Iu__7_D-Qd0", 3, 5418, 2, 1, -3, 3, 1, -1, 4, 1, 2, 1, 2, 1, 5, 1, 3, 1, 5, 2, 7, 3, 4, 1, 4, 1, 4, 1, 3, 1, 10, 1, 4, 1, 4, 1, 6, 1, 8, 1, -1, 4, 2, 5, 1, "I9xunHwTd8anarqlLwMofzJS6EYz4511tsfvpPp38Fm-TB2aaANspx-QwgcTay_iupuXpXEqRn2QugobCMzYbjip0yIXkhMIcpCADNndzX1pbUFPxTWmRaO0XIcsEIyI8ub-AiHYBxH__v4G-B7W8Az7P9kPGswc-Q_NRPjX9vMj3AUG-w8yvP1O4tY5-_oT2PL7DDDdAOAuGObcOwDo-N1CBOIO5eAx-hLV9PpKxQ3mBDj49B-7AgI_2O4S-Q", 14, 8656, 6, 1, 2, 1, 3, 1, 3, 1, 6, 2, 6, 2, 2, 1, -1, 7, 1, 2, 5, -2, -2, -1, -1, 4, 1, 5, 1, -3, -2, 2, 2, 2, 1, -1, 4, 1, 3, 1, 5, 1, 5, 1, -1, 6, 1, "D03DdOGYNgtGqwY8w88ab_EkTogWx4DO-zYmLlgEXBZ3FErHHWPZRcPQeZx51j-pReXW16twsQEPcErFhtyvnodCt9VMu2zzWb1iFCcLkoETocwHCRBqAns9-wgeuCdc_w0Y1SbqBOUdHBC8EAEs1RsMxRfrNNoLACDQKf0T1iTW-gDwOd4b8u3xAQUIMfgJzQn5-fgAL9MZKtveADDo7kDkD_baCjXv0ELHLPkNwhL5F-sd3SQAEcYGBQUOFQ", 3, 1, 5, 1, 4, 1, 4, 1, 2, 2, 2, 2, 4, 1, 3, 1, -1, 2, 2, 5, 2, 2, 1, 2, 4, 7, 1, -2, 3, 2, 2, 2, -1, 3, 1, 7, 1, 5, 1, -1, 5, 2, 5, 3, 3, 1, 4, 1, 4, 2, 3, 1, "NQHRWcWwmSbKDXVVisMaQfUYc3Gn0VEBWrrFMGkGEuqRm0J5QlUVC8gbUrNL1RnWVO79lkwJm3F_MIRkkhDGXrykto2mP2TJg2Vx9qoAt4ADAjHogCfzyOGouwZB7yXfiQAH5gEHGe7WHxzyyh_uBibQP8MOAR8ABf_EDzwAtvo08BTXK-Upvvo95uNC2v0J2CoP1QIsDv7a_O0KFBHnE9YZ4iUevwoS6jEO0e5F2-777SYK7inW4ifcFwch8dgb", 9, 5313, 2, 1, 25, 1, 6, 2, 20, 1, 3, 1, -1, -1, 2, 1, 27, 1, "R989K5G20VNuEX4vHecAlueoFSCD2_xX0JVN-EGaGqtsWCymH6PuBaDwGUt0p3uY12aJAZQWgX3nRblMcUsm-i06tQCCgNdAylvGMPnPAWY1dNY7QMYj1vTZqMrbemT4NOoSzfsuAQb36e0q8h_A_UrL6wUTG9gU4Qr7EDG7ADkQwTfp1TL19-_-Bgodyg3xKdc04AQqzPIRIg_w9dk62Qr07yj4HQAB_9QgAP8FANMVLP_D-0DZ7j7DAzc", 31, -3311, -2, 1, 9, 3, 5, 3, 1, -1, -1, 4, 1, -1, 4, 2, 3, 1, 3, 1, 12, 1, 6, 1, 22, 1, "cIA_Qvsjk5BqAEHfhpNlqCTVs74FfV8E7xQ87pVjmKtGR2BUmodGPAx8Efj_fhC_wSdddyfWs0UhqTPD17vrUoRfPYwT9nACqLYlcDnNZc_LVas1P0VzLrZmKb7A1lMv6PBEwCEEAQD_BAj-6ek54O7uDu0y9Ok4-PjOGAH_9PIj6fER__0ZGwTe-gIj1uwA_EL6yAsx3uEo8x3bIc0AQQzFDQAouAw8uA4d4jD09OQrDsQ8xQcDAgoHDgo", 32, -108, 9, 1, 48, 1, 7, 1, "dF4BruYBxdaZnl_dHVSgV2qtOFCHw_Rt6DmNteM44Q3wY51eEnhVGGfYjqPo959fxxoJ-ou0McwPmohgb9vky1wAcR_7p0W3AtzotWHzbj3FL-M-0Y_vb2HtZG8JOW3uLRD0DgTQ4wAGMcsQLMf-Axz7ERDz3_820BgPAAfIIOv5NurOQsNDuz72DNUxxPgl7wHsHOs0wgb9EQEnAPQDDOzVNOL-ChcIyDrm-gEc1fAaIdP4CQUn1fMZ-Sg", 8, -1255, 8, 2, 80, 1, "4RYv3KLiwWoPjzL5_rWt0iWXHiUQ2e2VJ-LPV7fAgaEhwI_C7GsbrbEHFbDoc2c-UVA9uPEB3EBkgSlZ_ahrEf_Bf3PRf-Qi0yJpHe4jEDwnF-2Cah0_bpiKX3pz25QB4vEB6_oiG9kB9h_WCxz0H_LwCu8qzv8q4usPGPQQ7BDlEPAECvrnEC_BMvYgzAT8CiHkDtIv0z3S8jIJ8RXwCt4G8hL-AwkMB7sYDhYMzDIB7t8U6BPcEgX9Cfo", 35, 9636, 30, 1, 31, 1, "J58J79v_kQHmzLxfPgl7hKcYiNDUR7vGWlsr_c8eQpw7AHmtvFxDbjANcDoJ3Naalxq-11AE8Q0kJAdIdVOZ2M4jgXce56JnO0mwVfjN4jTo4ZJV5IcJG5m3Fm3JWF4XG_v35f7vM_AJAeviMAL28wL37v8IDAgixhIZ4QQAHgD-3_72FBMBE-MF-f4O1CjpNfT2-wcRvQEz0gkQHvET8d72IuULNNn1HuEMGAAF6vYB8RXf-Dbj6zQHB-c", 32, 4084, 5, 1, 51, 1, "rAQJCwgZHhQwmHQdF5bSFQJVQ6lrohpAwBdPx1cW11oHnwW_go95-NXeSvf7O80uLpu6y_iXzqioVXyZIkmr0VRsZD55A7befRHTnnyGbnWI9saxVHZpn2qyvWmNewHzVosAAAAAAAEAwx0NIcgQ8OwqF9Up7u32KtEL9Br3LPr-yigNxRL_8RUMDw7EIvn95AM5zBX_7iLRLvLtJu3tQM0mzSPiHhL9zAoWFMYSFBIL6Bbq2DvWGN001vfyGOn_CAc", 5, 35176, 9, -23517, 4, 1, -2, 2, 1, 8, 1, 4, 1, 6, 1, 7, 2, 7, 2, 4, 1, 7, 3, 2, 1, 3, 1, -2, 7, 1, 3, 1, 21, 1, "jX4zz-5Fz4KFEzn8vpGE1THlDTKhzgSyO6qYHmhwSwwp9NIQorTIDwUBCLb3vNowBw8dCfyeBQUeBQsACxEC-lLNBP4OAu7RZgcF-CX4CfI81y5BkC8B4SEyCNAhAk4AA_0Q9fsAAE3A-_gr1QX7CxnhGeoqGdIMKK8AUa8AADTZ-gH4BQAAAABE9sYAAAAAOsYA_wAAAAAAAAAAAAAyzgAAAAD_Ls8AAAAAAAAAAf8BAP8BAAAAAAAW6gA", 96, 15696, "X_faCjj9HPf5C-78LtEv51EBAdoUCPj0DRgwIqY44h7-0B3vGAJVxBHyBR0OKQEBEBsv5v75BxgD0V8aDGjRpS35jsvO6JLkE_kI2i07SrVcujUQXr2ts8608gUL_k8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD_AQAAAP8BAAAAAAAAAAAAAAAAAAAAAf8AAAABAP0e4wAAUM0Q1QxB-7gI-QE3yf4I-P0D_ToAxjMH8eIt99IAAAA", 15, 15185, -3, 2, 48, 1, 4, 1, 7, 1, 5, 3, 2, -1, 2, 1, 2, 1, 9, 5, 2, 1, 4, 2, 5, 2, 2, 1, 10, 1, 3, 1, 13, 1, -1, 2, 3, -1, -1, -1, 3, 2, -2, 4, 1, -2, -2, 3, 1, 1, -15374, 1, -50, 1, 11, -2, 1, 14842, 2, 5, -2, 2, 9, -1, 2, 10, 1, 7, -3, 1, -2, 3, 3, -1, 2, 1, -2, 2, 2, -3, 2, 3, 1, 4, -1, -2, -2, -2, -2, 2, 2, -1, -1, -2, 1, 4, -2, 2, 1, 3, 1, -2, -1, 1, -4, 1, 4, 3, 1, -3, -1, 2, 2, 2, 2, 2, 2, 2, 1, 1, -14542, 1, 16, 1, 17058, 1, 4, 1, -2, 1, 15, 1, -8, 1, 18, 1, -2, 1, 5, 1, 6, 1, 10, 1, 10, 1, 7, 1, 4, 1, 5, -1, 1, 19, 1, 4, 1, 9, 1, 24, 1, -1562, -3, -1, 1, -5, 1, 18, 1, -12, 1, 18, 1, -2, -2, -3, 1, -742, 2, 2, -2, 3, 3, 3, 2, -1, 2, 3, 3, 1, -1, -1, 1, 5, 7, 1, 3, 1, -2, 2, 1, 4, 1, 8, 1, 2, 3, 5, 2, -2, -1, -2, 3, 1, 3, 1, 2, 2, 2, 1, -3, 2, 1, 5, 5, 6, 2, 12, 1, 2, 1, 2, 1, "bgJG9x71-BHzAgsS-_n6Aw8DDgUd-wQN_QkJAsY0XwkAEEDQBRnuDt4mAAYyhkpYlFxc99w9CAtXAv0IBfQALN4GJhvlGvX-7AQI_Dn25yUc1wzeDDQCAf745Tv6COv4lQGOAAIAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAwQf5AAAAAv4AAAEeBufzAEq4DBbo-gAAAQAAAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA3AA", 5, 1, 2, 1, -1, 3, 1, -1, 7, 1, 3, 2, 7, 1, -1, 12, 1, 2, 2, 2, 1, 7, 1, 19, 1, 22, 1, "CwHv7xId-irbRAYUBxDlJ3DleQMBD_od2wkCBQERDAXxFwEYtB72HAD05wrsCPQkCdU8J-3sKvfUF90FM-7XPQjrDQDK9EY0CQCrian3_GnC0B_3-xvg1kjMDPgy_lgA_wABAAAAAAAAAAAAAEEGwiEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH_AAEA_wAAAAH_AAEAAAAA_wABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", 96, 2943, "aLJNAv0CAEHHOgDrCegI6PY58tM6whwFCREBBD_j8i4Q8tEf2EUb2PTNCi_z9ADw2vplyfB69Aj-GRMA8Q7uwwkiDBUBojtTCwIV1hX29PolwBf64k39KAAqt0jlGoMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB_wDVLAD_AAABAAAA_wABAP8AAAAAAf8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHwEP8BAAA", 33, 2570, 1, 4, 1, 21, 1, 11, 1, 5, 1, 10, 3, 2, 4, 1, -2, 4, 1, 4, 2, 2, 1, 3, 1, 2, 2, -2, -2, 5, 2, -1, -2, 2, 3, -2, 2, 5, -1, -3, 1, 4, -2, 2, 1, 3, 1, 3, 3, 2, 1, 2, 7, "DAEEAQI95MP8XO4f-_kbJ6AuCCgD3gfpNO3oM_34Iu0aIifdI-wlwQkzBPUdBP22EgIGBxcdNBsOD_wWM9NCEfdpSHoIEyW4Pt3eRA01BecexBnvg3P3hvvJDwTrGfo8JegoggKQAAAAAPUA_wABAAAAAADyDgAAAAAAAAAAAAAAAAAAAAAAAQAAAADYAfoAJ9kAAPoJAAAABgAAAAAAAAAB_wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAB_wABAAAAAAAAAAAAAAAsAA", 3, 6, 6, 1, 5, 3, -2, 2, 1, -2, 2, 1, -2, 2, 1, 5, 1, -1, 3, 5, 2, 2, 6, 1, -2, 2, 1, 4, 1, 5, 2, 7, 2, -1, -2, 4, 2, 2, 1, 5, 1, -1, -1, -1, -1, -1, -1, 3, 1, 2, 3, 3, 1, "qwEEBAQAAQC5PADgIAUPBgz9JhsI3MZG902RC-v-EhYD70SQAAAAAAAAANQAAAAAAAAAAAABAAD6ABbq9AAAAAAAAQAAAA", 3, 6, "VuzdNQHJDk8R4vnyNQDo8e82MtwU8R3U_iwAnTAx5QMMDAABzAD5OPEOPMs43BbeLgDrARUCPCclkyPTE-kQ64UAAgEAVAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf8B_wH_AQAAAAAAAAAAAAAAAAAAADsAAAAA", 3, 1, 1, 4, 3, 1, 3, 1, 3, 3, 3, 2, 2, 3, -1, -1, 4, 1, 3, 1, 4, 1, 3, 2, -1, 20, 1, 4, 1, 3, 1, 11, 2, -1, 7, 1, 9, 1, "RPIekcQA", 3, 30, "M_wrLkawLQfO-B3eV7rpY90A1QRQDNFVsRkA5xH25ir1DADYABoM7q-J6QP0Iv7aASYFKuAd1CAU9gLvBzHdDPkPAAgNGyQCBQMT9Q0FBAX-EvIJ-vwfCQAIAQAIVQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB_wAAAAAAAAAAAAAAAAAAADrHAAAAAAD_AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAcAAAAAAAAzAAAA", 4, 1, 2, 1, 2, 1, 2, 2, 3, 5, -2, -1, 1, 5, 3, 6, 5, 3, -1, -1, -1, 2, 3, 7, 3, 6, 2, 6, 2, 2, 1, 4, 3, 4, 2, 12, 1, -1, -2, 1, 4, 10, 1, 9, 1, "NwwPBgICKu0SAgXxDwD3CAEY7Bru_gXxHfUMDRHmGRwAI_4H9fnnFDzl9Qgu7hPtDd_-HgoNFgPVQw2tAwoEAQIIAwILBAcGpf5LAgMCAAr9DP4EFQb5CAECCfEP9l4AAAAAAP4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL9EAAgAAAAAAAAAAAAAAACnXEwAAAAAAAAAAAAAAAAAAAAH_Af8", 96, 7915, "-xv7DegT_vcMFusGC_ge_AkICwIOnAnBPN1gcgEAAAAAAAAAAAAAAAAAAAAAAAAAD9c_wQBA", 6, 3, 1, 7, -2, 1, 5, -2, -3, -2, -2, -2, 2, 2, 3, 1, "gBD5Cg76GPsI9J9-_gkMAc8JBAz4M-oV3AIZBgDjAgogG_D08_0bAd404VYAAf7HXgAAAAAAAAAAAC_RAAAAACPeAAAAAf8B_wAAAQD_AAABAAAAAAAAAAAAAAAAAAAA", 46, 12803, 25, 1, 25, 1, "ahIYAxLv5Q75DlDO9Sv67RPZawXuDdALDRweKjbnEg8cIOfVNQEFAQEABQEEAAEBYAAAAAAAAAAAAAAAAAAAAAAAAQAAAP8BAAAAAAAAAAAAAP43_wAAAAAAAAABAAAA", 4, 1, -1, -2, 3, 2, 2, 1, "LBLVHx4H7VjhCgP32wAKAQ8iJgPYSQD45dot9SPwAsIhGw5OJPAKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", 6, 9641, 25, 1, 65, 1, "Oe3kNgS-_BT0HCHgBuQ0AgHeXd0uAb00AMcDG-a2rP0YL7AgMNT2-zyUYKF8Qt8cRqwmzADd8h6a0eZHTLTCARX9-x_cGr8y3MLjANzw4zUGFCi13h9fA_7r-Qn9Vm0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf8AAAH_AAH_AAAB_wH_AQAAAAAAAAAAAAAAAAAAAAH_AAAAAAAAAAAAAAABAAAAAP8BAAAAAAAAAAAAAAAAAAA", 52, 9016, 43, 1, "a13dEfwLHgzvAQ4qCPcd-xkOIQMQ_RESdm6VrwlBv1a_rhwBDwj1BPwM9Bz-Bhrq-wgKEwD2ARQMAP0X7wn4XboIBAX6B8QG_gHib6QIF_ECVW3-A0bH_jISAQkbAPiT3AAAAAAAAAAAAAEAAAAAAADrAAAAAAAaJcr3AC7SM_0EAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAADWKgAAAAAAzwAAAP34CAD_AQAj4AAAI908wf0AAAAAAA", 35, 14792, 58, 1, 3, 1, "lzLg8gUt3_wn5kYA1ira9CAS_CgB3BHvLCbiCuYlEna98NsCQyzGHwHjJwIN5A_xAywN_hsECNQGPQoN3QEOEgEAAQT9AgADAgEFAQACAVkAAAAAAAAAAAABAP8B_wAAAQAAAAAAAAAAAAAAAAAm2gAAAAAAAAAAAAAAAAAAAAABAAAAAAABAP8AAAAAAD8AAAAAAAAAAAAAAAAAAAA", 3, 2, 2, 1, 2, 1, -1, -1, 1, -7177, -1, -1, -1, 2, 2, 8, 5412, 88, 1, 1, -5506, -2, 1, 13, 3, 1, 1, 6, 2, 1, -3, -3, -2, -3, 2, 4, 1, 6, -2, 2, 2, 2, 1, 1, 26, 1, -24, 2, 3, -2, 3, 2, 2, 3, 2, 2, -2, 2, 1, 1, 4, -1, -2, 1, -2, -3, 7, 1, 4, 2, 5, 1, "NUQEW2JW-AIc8_wv8g7l-wwI_hzzoo3e_fbbNxwaMMr-Agf9_X_fF-gYG-MAAAAAAAAAAAAAAAAAACXc_wAAAAABAAAAAAAAAAA", 15, 8194, 44, 1, 25, 1, "kQQBLgcDAAULFCAD-v4mGvr9Ax31EB3x8QAFAxIJAOYWKueUAAAAAAAAAAAAAQDfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", 3, 9007, "TAYK6SA74eIIJA7NMvUO3esEcxjOMd7GW8zbJNgpIsL0KSuyOzQALADsE-EfHpk3ENol2P0L_t-L2eQCG9dWq40iANgtCwkFBAIJBAUNBQBnAAAAAAAAAAAAAAAAAAAAAAAAAf8B_wAB_wAAAAAB_wAAAf8AAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB_wEA_y0AAAAAAAAAAAAAAA", 8, 1, 76, 1, "JMsa9VWLLGDHJuEaJuYUF9-7l7oARbrc_BUhCxPvASbcDwgUtUqscS-9KQBMjFH5Ya8K2Vjqw-ovIxT-GO0TixouAAT8DQD5DAAFCMABaf8BAAD_AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH_AQAA_wEAAAAAAAAAAAAAAAAAAAAACQD4AAAAAAAAAAAAACQA", 3, 3, 2, 1, -1, 1, -2, 2, 1, -1, -1, 2, 2, -1, -2, -3, 28, 1600, 1, 4, 1, 18, 1, 7, 1, 11, 1, 4, -2, -2, -1, 7, 2, 3, 1, 2, 1, 4, 6, -3, -2, -1, 1, 6, 2, 3, 3, 1, 5, 2, 3, 1, -1, -2, 2, 1, 1, 4, 5, 1, -1, 13, 4, -2, 2, 1, 3, -1790, "mAEzPAsDAwL-A_4HugcECg8BASCPAP_UAAAAAAAAAAAf8wAAAQAA8A", 3, 185, "Cg5YkBHqhHElFvwE_tBY9OwNBgr1HwwHGvUgHAAJAkgAAgQBAgQAAQD9BQcDbWYAAf8AAAr2AAAAAAAa5gAAAAAAAAAAAAAAAAAAAAAnAAAAAAAAAAAAAAAAAPw", 3, 2, 4, 1, "bjC9CAgOAAQGAQECdSl92wFyAAAAAAAAAAAAAADxAAAzAA", 3, 2, 2, 1, 2, 3, 10, 1, 8, 1, 2, 1, 2, 1, 2, 1, 2, 1, -3, 2, 2, 1, 4, 2, 1, 2, 4, 2, 1, 10, 1, 7, 1, 4, 3, 3, 1, 2, 1, -2, 4, 1, -1, 2, 2, -1, 3, 4, 3, 3, 2, 1, 5, 1, "HQEAHpgr5QgJ9wMLAf4GB5cAAM0AHOsAAAAAAQAAAAA", 3, 2, "IQf6BQcCHxXhBAPZMbOI_PYoTbLz-QEGAmwAAAAA-QAADQAAABTMLgAAAOcZAAAAAAA", 4, 47, "2-YBFPMJOMwNBQL4HwDjCRj8R9vnDesZFQMGIOQAFu4IEgDv-eVn0vkOQ80GIVmj8IAAAAAAAOcZAAAAAAEA_wDnGgv1AAAAAAAAAAAAAAAAAAAAAADXAicAAO0TAADmGgA", 9, 5477, 2, 1, 2, 1, -1, 5, 1, 4, 2, 19, 1, 2, 2, 2, 1, -1, 2, 1, -1, 2, 3, 3, 1, 9, 1, -2, 5, 1, 8, 1, 5, 1, -1, 3, 1, -2, 3, 1, 5, 1, "weR9EgEJAhKBAOoAAAAAAA", 3, 11639, "1QMA2IyBMJzAQSgJ_f4IAQMDqRv5Bh0E9vMFNuFFAgIYAUHoC9ws1y0BHRoB8vc_8xIRIwpDq01ShP4FBADxBAUCEQD2Bgf0CA73EgoEDwwLHf7NAAEAmAAA0_QMHtw6xgAAAAAAAAAACwAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQD-AQAA8QAAAAAXAAAAAAAAAAAAAAAAAAAAAAAA5gA4AAAA", 7, 1, -1, -1, 2, 1, -1, 49, 1, -2, 5, 5, -1, 24, 2, "PCD8DNkXCUdaBk9L8y0FNHn-E2IF-QEHCA0A-JmB7gBgAAAAAAAAAAEAAAAAAAABHgDsAAEKAAEAAAAA7RMAAA", 3, 27, "HxzoBvYFJB7oAM4p9gQdMPcG7BQEAQ4G6y4E7yIFEu4eEPkVZl0BAPQSCOsNABEH9hP4DgIXAPX7Fg14AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB_wEAAAAm_wAA2AEA_wEAAAAAAAAAAAAAAAAAAA", 96, 8358, "YgIZDe8CCwQNAA8EB3wFDfz8EhYGCdQI_egfC_wHB_xOF0x3AAAAAAAAAAAAAAAA_gAAAAAAAAAACgAAC_UAAAAAAPcAEg", 3, 3154, -3, 1, -2, 2, 1, 2, 1, -3, -2, 1, -3, 3, 4, 2, 6, 1, 6, 1, -2, -2, 1, -2, 2, 2, -1, -1, 5, 1, 2, 1, -1, 1, 4, 7, 3, 3, 1, 3, 2, -1, 1, -2, -2, 3, 2, -1, 2, 1, 2, 1, -1, 6, 900, 1, 22, -2, -3, -2, -3, 1, 9, 38, 4, 2, 1, -3, 2, 1, 3, 3, 7, 2, 31, 2, 1, -1055, -1, 2, 2, 3, 3, -1, -1, 2, 2, -1, -3, 1, -2, 2, 3, 2, 1, 3, 2, 5, 2, -1, -2, 3, 1, -2, 2, 7, 1, -3, -2, 2, 4, -1, 3, 1, -3, 2, 1, -2, 1, -14, 3, 14, -2, -2, 2, 1, 3, 2, 4, 1, -1, 2, 2, 1, -3, 2, 3, 9, 1, -2, 3, 1, "OqwE3AsX9QcaQLv-G_WV4gAf4wAAAAHjHQAAAA", 5, 7923, 2, 1, 29, 1, 37, 1, 13, 2, "ZAEMBAABAgMABa_9GX3VyhcFBAUKOQFL8wGZAAAAAAAAAAAA4QAAJPvh_AAAAAD-AAEpAA", 5, 5, 1, 5, 1, -2, 1, 4, -1, 1, -2, 2, 1, -3, 2, 2, -1, 4, 1, 2, 1, -1, -2, -3, -1, 3, 2, -1, 1, 4, 7, 2, "cfsFHgEBCfwO9g8AAwvs_hL-E_YVBP39Bvsb7QoCEO8EBgryGvL8A3IBngAA1wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB_wAAAQAAAAAAAAAAACMA", 11, 11, 2, 1, 81, 1, "GyDl_R_sAg71Dfr0GRD1B_kUA1obkQAGBQEMEPkL-wQFsAQICgECHyPwBAwY6xQBCyjh6xXxMPf5B-4p9goKJBQPWcwBJzUBAQUDAXYAAAAAAAAAAAAAAAAAAAAAAAAJ-wAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAB_wAAAAEAAAAAAAAAAAAA7Av2AAEJAAAAAAA", 3, 2, "Kf4I2SkNAgYEFgcR9AcCgAAAAAAAAAAAAAAJDwAA", 96, 374, "iQIAAQQFAAIAAQACAKYGFwEQ-gH-LOT9IPAJ-wboFQwN8BjhCfb9GQXkNAcA-gXcQsoV6vj4MQPwDwEC-xkX4gYI6yMJ6_z3DQdCn1oA_OQP2yEcxw8Y5_QLLRv4KZgAAAAAAAAAAAAAAADuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH_AAAAAAEA_wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", 18, 4743, 1, 6, 1, 16, 1, 5, 2, 3, 2, 5, -3, 1, 12, 7, 2, 4, 2, -3, -1, 3, 1, 2, 3, 5, 1, 4, 2, -1, 4, 1, 6, 1, -1, 4, 1, 4, 1, -1, -1, 9, 1, -1, 7, 1, 3, 1, "xsH8J-nrJznGCP0XB-kT7gkQDvUNJ_zqCxAFFwL5CwEAyukCCvoAEPQg4zfw8e4UAu4E_g4K3zkB6i_WEAINDOYP_h4VABDz8ArcJPEFCAgc7woQ_AoAAyHx_RIG9PuHAAAAAAAAAAAAAAAAAAAAAAAAAAABAP8BAAAAAPcAAAAD-AABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf8AAQAAHw", 6, 1, 3, 1, 11, 1, 3, 1, 11, 1, 2, 1, 8, 1, 4, 2, 1, 5, 3, 3, -1, -1, 2, 1, 39, 1, "Hwr7EQj-vQIAAedXfAAAAAAABQEAAP8H", 3, -1572, "LQH4AgwC9wAJBQQBAwoECBUGAk8Gfj4BBwcAAcnMRwv-AQMPCQADBQQA-vwREIU5Fg4GD_sEAgQEBH4uB5hTHPu-EA_8H7UF2QEABf0AFIIAAAAAAAAAAAAAAAAAAAAGAAAAAAH2AAAAAAD96RcAAAAAAAAAAAAAAAAAAAAG5BkAAAAAAAAAAP0BAAABACAA7wAAAAAAAP8ABQAAAAA", 96, 2583, "Yv4O-AUNAPMBBBL4CvwDEAAGkQAAAAAAAAAAAAAAAAAAAAAA", 3, 2, "tf4Fmig5MhlTD0sJ_P0JEQACA-8AC-olCgDqFQHoJPMWCAEMAfQLCgX4-wfzF_cADgD3JQUF8gQQCQT7CwHZCQf6EvsGOgf7AZEAAPsS7wABAAD_AAAAAAAAAAAAAAAAAAAAAAAAAAH_AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA_gAAAAAA2SQAAAA", 96, 4607, "5QUDTucslQn7FvoGBv4bAgINQQKJAAABAQz_AAABAAAAAAAAAAAIAA", 6, 1, "jHEMAasCABAD7CCtHxl1K1_EriwTAp__AQD3AAAAAOEf_AAAAQAAAAEACAA", 4, 2, "I2cCeiIA", 3, 1, 2, 1, 2, 4, 6, 2, 5, 1, -1, 2, 1, 8, 1, 4, 2, 4, 6, 2, 2, 64, -144, 2, 1, -1, 2, 2, 2, 4, -1, -2, -3, 4, 2, -3, 1, 12, -1, -2, 1, 9, 5, 4, 2, 5, 2, 7, 2, 7, 2, 4, 5, -22, 3, 2, 3, 1, 2, 2, "3wKZCAsAARr79w4B_P4GoF0DAQT-BPwIAARz_QMB_gQDliQgJv6KAQQI-w_xCw4GAwsDmQB8RgQAAgZDxgGcAPsAAAAAAAAAAAADAAAE_AAAAAAAAAAAAAEAAAAAAAD9AQAAAAEAAAAAAAAAAQAAAAADAOAgAAAAAPULAA", 3, 59, -2, 1, -2, -2, 1, 6, 1, -3, 1, -3, 1, 4, 1, 4, 1, 50, 1, 9, -2, 1, 9, 1, -3, 2, 5, 1, 5, 96, -610, 94, 17649, 96, -17743, 94, 17647, 96, -17741, 94, 17645, 28, -17739, 1, 5, -2, 1, 6, -1, -3, 2, 6, -3, 1, 12, -2, 3, 1, -1, -2, -3, 4, 1, -2, 2, 8, -2, 10, 1, 2, 2, 4, 1, 2, 2, 6, 1, 9, 2, -1, 6, 1, 4, 1, 94, 17571, 9, -17665, 3, 1, 2, 1, -1, 5, 2, 4, 1, 3, 1, -3, 2, 1, 3, 1, 2, 1, -3, -2, 2, 1, -1, -1, 4, 2, 9, 1, -1, -2, 12, 1, -1, -2, 2, 1, 3, 1, -1, 6, 1, -1, 9, 1, 2, 1, 2, 1, 94, 17530, 5, -17624, -1, -1, -1, 5, 2, 11, 1, 45, 2, 2, 2, 12, 10, 3, 3, 5, 2, "LEwbUQn5AAAAAA", 94, -5608, 4, 5540, -1, 2, 1, -3, 3, 6, 2, 1, 3, 2, 1, -52137, 3, 47508, "hO7TQAIo6XvzfQrWqZwZD5Nc5QCWH3HGiYbxqwhOiHsCAIN1-g4h-IrqbGkFUhA8fDICBAABABj7G_4Dmk0uBgD6AHGWAQD4AAsAZpoAAf9mAJwBAPK6t48SAe0V6wAAulsA6xUBAgBZqAAAAOcbAAAAAAAAAAAAAFZJZA", 3, -5, 1, -43, 1, 42, 7, 112, "rgxNUg", 94, 17580], big5: [0, 942, "8EHQotHjCg87q1EwfGXPoA0C-A9ujclE9Qgv0HWEEOj9iqrZDJqc_LjIATD98RzrtkgR661DCfr_AJMGb_iTBHCMBF8MAAUAjAb6BvoH-Qb6BHCMB2j-B4wEcf38kgeTZgb6BvoG-geH8A", 0, 1, "lYdEVjo_KZDraxZFgEFIIOVEcSTS3hs719EL-VC5yMpphxYGmrgQAKo-nVdHwRGreRGYAOKCs823YS3Ic654vKki9p_dkmEMAOt7HOQbQIlZ6wYpHqws-NVBFJpyC4B3h39_gvw6SG34FRaJk8GsXH3cfwdeWkEHfH0FfdyiBnwBAQseUwWXAMSgBfsG-gRimgReQCU5BfsF-wX7BvoGZUEb9bU90j_75wHsBB7sB-wT2D6kP2UFlyu48gvtlwZ6Il4HrLuSBmOXBZ5dBMM5BPwE_ATD5lMFY1-llAWFDi8", 0, 31, 5, -28172, "QMu4epBujPgAeIp7oN93idgFVKcE_ARVAKcE_AdSpwQ", 4, -118530, "QM2-ADHAC_JRtlCtg4b9ANgFVADQ_wH_Af8B_wH_Af8", 0, 1, 1, 7659, 0, 1, "wAk23-wRcB7iAf8B_wI", "$8", 0, 1, 1, 7277, 0, 1, -1, 1, -7640, 1, 374, 2, 8568, 0, 84, 1, 163789, 1, -37477, 0, 1, "CmU", 0, 2, "PZ9wkE4gL_Q", 0, 2, "XddbiA1_rR0nR7wGkhKCBgkNEwIqATE3APrrtE10BWDobXhuBw0MBw8mMEJUn1b3I4MABqLq0HiCXdgHhesAAAIAAAABAAEAAAADAgEAAAACAAABAgIFAgEABQMFCQAAAAAAAQADAAEGAgAEAADlCAHsEdg", 0, 4, "jCulXZHnGe8", 0, 1, "C-pLpI3zWAU", 0, 2, "nycF-0IxKI5lsftdyo2AHq5RAa6MBfsEwjoFWA", 0, 1, "mqPabhTz", 0, 1, "EVoiCe3ZCtqCdo55mz1c_gY3K0sUcIq6hPQVEeB-1SAIg-8Wlp_hp16ibmBJBA4RDxAEFh4oCgRvpmUZF-2ZJKBJUQAF2l8E_AX7BfsGcAAAAAAAAeUb7xIA5AAAHQj4AAH8BAAB4h7iHuIeAeEAAR4AAAAAAAEAAOAg4AAg4KMFeA", 0, 1, "Q_4A0T7WZLp6JVMABAxkrH9tDF270Oz7oIr8_JdglvJlOMZwjpFur5jwxFKsxzcg5l229fqB2AT8BfsFeIMEXZ8Hr0oF-wRkmASbYQReDZEF-wX7BYd0BfsH-QT8BIgqSgb6BPwH-QT8BvoE", 0, 1, "QwIf5hKICl5To3bvtP2O-BhNcp1uiWmC-Cmm2AX7BvoEa5EG-gS-oJ4FYvajBvoH-QT8BcD7", 0, 1, "2X5MDi5nAP1_eTKDSCrpgH68R0FJaf3w_yTfWMDp9O9DlQSI8IQF-wf5BF2fBPwG-gf5BYd0BPwEskoF-wf5Bw", 0, 1, "CzRoUHjXQUiQBWIZgAU", 0, 1, "UXZ4uls-qwj2UuJB_tgF-wT8BPwH-QV46wM", 0, 1, "tJUb3VgMSk1Y3IRKK0rg2sZKjgb6BKUXQAWG1p8HrskO2g", 0, 1, 1, 157629, 1, -38905, 1, 7365, 1, 505, 0, 1, "RIOFc89zWTrc3vH-forw7RlmsrqbgBXn2AT8BVwBngZXowb6BHqCB_kE_AdVOGwG", 0, 2, "XRbWP7y_YPEHaXU2yPAlwXawinq4Ru7BWI5fSLZJtWbor-wSA_wK8wjYBfsG-gb6BvoE_Ab6BPwEo1kE_AT8BVijBfsG-gf5BmGZB_kF-wX7Bg", 0, 1, "Q2eWZpkE-3uD-LtPTJsQaZ6naNsQg3Q6xDvLBfkJwipUq4J76jrIJ_USbpA1yWbfIff02Ab6B_kF-wT8BWKZBoZ0B_kH-Qb6B_kF-wX7BPwEXp4G-gT8B_kG-gf5BPwF-wS5vy7T", 0, 1, "Z1tij6YA7KJRLH4vPBjBYscAXPiMtkjLMzPLt-F1lx05ktiZa46EecwyNMszywMXpj0P7TXZ_PpYr-_YJtklsE6xpabNSzbLbHVxjTfYKYQ_co0704OPVJSHa_MVJugbHM6xOud0tZcr-r83bcgd1_C99pae2UN6vPnY7kXUX4LkLXI1UehEugQxvgCApJZo6L1ZBBFW2Aa-_j4H-QWUEP_cfAWkthyFBLVHBvoG-gb6BlejBVmiBHqCB_kE_Ab6BvoE_AX7BvoE_Ab6BvoFfX4E_AT8BPwEe4EG-gb6BvoH-Qb6BVqhB_kF-wb6BvoF-wT8BfsGevrkogec4O0DVKpT_z0H-QV44CH4C38H-QS7QQRyAOcnAwDZKgMGAQAEAtwkZgSj-gMDWQZW", 0, 1, "WPK2fdi4R_YLBlycU-18Z_IGaHqr1o5YD4QCqWuipKqXLwhGlRlq2AehAFgG-gV2NQFPBK8CBwEAAEMGuQEAAAE_BMACAM2OVYoEuswy", 0, 1, "O8JoCzIixcD9KH0qM3iL_djxP890TpqHoJE05p6DujmP0x2rsq35WQRRaOsyLLo74BqHavfWIzV15IiAwzXFTMty55CLVgY9dm7bBiiGyHjArB8pCxObUB1rBMOeS1AFk-zvjQVYowWEdwaxAuD2DGUG-gVfnAVuLfzdhwdhKm4GZERSBpxeBfsGudnjhQS342IFwtjXAQH-AVC1KdsAgAWBAAF5B4ZzB4oBbgSQ", 0, 1, "AFCzhk52wAGjydNMsD_9WNaoi54R5hkO8SOPgECKtlWL-TEwd3JmBZbLmgZ9GRdNBPwGnAEBAgQDGukX7xHw9hT5DTkF-wRkAhg", 0, 3, "aAIKxpjP2xU", 0, 1, "1nsoQ5ywc9kYBt66RWLuAOcYN3P7cr06iAnyTAObhVMFpVYFb4wFgHsH-QfAALxExxjwC8QHlAb6B2QC", 0, 1, "1XjL3n6ZOgMmOaQA95ta21MA0fVjtuWK54v4hazpD5NABlxcfAer0uGbBYBC0tSTBPwGbu37pAX7BK7FiQZ7KBdABIN5Bw", 0, 1, "SHigCpS4qBSNq7RMQt0gY-o15FCpom1mgETGuW3x-nPdibxRfN4vUAkNpRKUFGYXCXpnXYQLKg2JZaejLQEV6HNjVDLfuFHeGAtS8HRUC3337jZBU56fj_MrYVtX8Tnt_gmNORgHOuU2GQaHDvwQaaxYuAkeIYo_KIo0IDYDH1pttAxjAhBc2136JvekaAA6DxEI8T88qwpB4fChZL4DGg8JtuSbL1GUdofmnHdqFoptU7-GitQMioNzixfYVQ70EQANhzM8DwIMBMKkqQlJ0yq5SKajzCy5XaYjUFBwJZ7IjKkNLGcLLiFpgj7OLyPW0yZQ_R6NfgHYmLU96Bj9erb7IYl9Hn0GANC6LuFPs-t6DK86yDYBEyOYQLoYAAXuIXcQtcD4UaEb3ifz8BicXNm_Xi97AhQKBjge02d3ACTnynTPzCiTdY48gbrlvhKVmKyI2T66ZC5dRI0tF_T-EuxC5K4Yykz3_C56S7fkf_evR1Sl4hQt26ixcGIVRm-ESSjSLm4MijDPDCBmNTY7z0e2qlQ8tYDwXc6YhU9JBhQRqtx4ggI7xOYIo2j9jYxhEMKiBGWiT7E7xBvj55owgQ7yUHI5rhZogvC9aD2NS6KoVkrDO9mFmit5QjzZcLAzt70f_VtUZD3j8vaP9VzbiSg0UQrpuDUAFoJuaaOGeT2-WAALA7HlsXcCGwL9FKXCwXbFOV7e9mqRzfqPdNsUP4NK2UOPEjXaJA_ZDABbqCcVChOVmTU5S8P0Ci_uVVA584KIOMZdVPBCycqAtEF1BqYxtqFBzz038eNbn6_axQgMEEQTMgT7sJJdZDaiDWJ2N3uC2xFrPFMVlm6rTFqkn0bcWtp7XynaIV-i_wr0qZy4sbCchMdOaYi4Gue10BNBhJChIPJj_6hjiEvGqUiFZ-36PvZ-gIijM55_f4J_3h2JdtUonHPnYMggf3lVwo8w5nZrN9LesDxeGtU2t3kE2z5sfdwO1LlchzPktlNKtIBsfnTONr0mEPPYLUfMlovL2UAHcIHyGYZzxap7apRvzBURDAERDXQWgS1Izcv1b7dAG1Zi_hcap00Y2-_uHwv4sMPsEP43W8sdjdwwBAWLwBjWSPPwDp7vFi7UR_zPnp9MtG4KAYOe7hkFGDOeM_8lTRqIMNLvJtYGABwqwfq2_AxaAGuST7Ap1UK8eIa6RHaeBOTL2Xk7gxIMKtS3JfQsygUuUK5L2wQIA5F1BKATXJ6ENxSLpMfWBY2NNkZ0_iJl6rpyqyZmjOIGcrGHp5Mi3Gi72qVX9wn-TMN3a7Okwhvk0jKJbuGnlEmWCeRnXdOG0IyAIdynhcaps6J3jkstfj7P2RWyKSK1SvKnYy7RioXz1yF6mvbSHrlFY5uBfnBMSVhcUfxBxwjp4SMG8qtg9aFYoHc2vcrSOeHRhNnb7Ub18RCQbjrEvkvFqdK6V-Cwm2Jlmsm4m7CIWzLtN-SFhCPaPss-yvsW12qUis2myTbSIPMWf6JPjDRkZcuLND-UYE67QDq36z0UShhyo1wBAQAX1ke56RVvstM9yjkeGn2e_GNhnVCuT-jnOaTMSkqdMG2MCxHDO7bcMVmXn-xx2VtkunpBQfXDaZM8QrOKQHjqiwSHdINWP5Zxdq_xvozNyOP-tEop1cobi9buUEJD7_-sUhruRF8PPd01K_3gdGnRzKu3vgFslVmYweJ9f7_p_U-vNdGf3oH2vEK9_ERZPGe41FY35P9ykiTvRWMBN-AdZb_Z9QjPSJ9iHcsV6OGv3JBlmXSlI9IXTH_9AQUC0X3-3NVPr7tJgo_oI98T5B--INcqAhWDYCy-MfFaep-AkGcbPKZVmS8GgVdBvWCkNsJeYT6TZZKL2Y59PMJmLK_ELt2_Mjm1tlgF-c_IXbZC4yHnL-fCPDXNeMTMyEYnnC0R1qN36IV5lDw3G1586xJu3LNUqbHRxfjB2Itnpfmk6Yd7NasedjtAy_6Gs4qi3PdwjkoFUW-Hd2i91r1DeYo9ZUaZeucvD3RL6wDMPNwd-BTJNSV6XjYMvD3B01PYUZypjtSoVBHy9wfEP4kkqqCMg78r5XFL2G9Kr2e7jmYx3--FebJR_B31XFJO-WmFWKY7bNGE-7BScoygBjcPH4BiHXp0zDKSkNPl2wBr1UW1M9zznUdiI5Jnl3QAiUPBVVhNK5xu-kn9iAPjE40qjPoOhyGqP7l51qBLArtRCAU5s1i1aoooKNMEOZWTbsnUdu-rYFimRXAyGpQ5K283-mMPo0Rco2SaTiaEpktq3e0xAykqy3oJCPYDAelOvyrn7xrM079pDf6B9JS4RZ9ZD3pJGukpkm3ryEq2114duDDxom-kYVNxOUbf28ozdRhMysNCOBZaDpbnHwL09gEHS2hLvmr4xvnqGlpCYZHH3T2SP50vxN9r1kE3Jn7nBy3QCCfXJt2SbHaIOcWWs_VR2SJK3kjiBN0kM09UmoH-JzFJdXy9KCx9ZVV8q7UmGaljYozYed0RuZQOy5zci9vZlLRIXegW_5kqO7lF16lFbQ3v_szQEHyPrFLvDZn8ZNhp04N7AvwBZoWaZCXWniNYkEQiS5bVRi7BiX0K-SbZwjvMKGX7VlfSvFbKf9XGCuKaoGKMX2xFdBtucQ3aoe0BFPoBd4Xiuin67iYREKf2ndM6sQUC8HHGkdwwNoqe1eFzANnl9NG9Hy9ljKJbBNUvaAy32s4o-DfIIJtHAye52m5Pl8VxyIxylSKMobMTl1tbS7OEeopyyHUXnbZIg3oneTYnSLYo1pQvzWykTImAC31qTrDy7CSLg3jiifd--b3Vllsj8AffFmGU-RH0fIjuWNdn_kT_9TtkBTeWi8BceqBbPm_kEkOQHG-s5sLBPLCUNqNO5pm-_I2PbNlU6GSEzTypUNopcNK6Z6HnZq8C_EutZpg41pfq_AbKrQDiWEFwYCQaB9p76xNBsJN4E9lmnd4tkmIJw46sIw1heOG8MjBrk7Nv24Rtf18sH-jm8P-7pJzYJ6hXdEnBgLQDRnyP_fUL29IIV12RWgKVeIY82SYcQGwLVK4Z6B7EGxFYdHHh82l04vdX2IVkt_ZUfwZrB-8XRyZ4nWHd1Ali0LRbagu3WZZSqc8CIbg9ZVG1DW4Mq1ER7x7Zl2Brl3T7rdxTtJd4lViRgiDJiHWtWEt6Ml-tW4ag7ozKNPUJJtiCOESsMwf0sm0k2_bxla34wm2tD9S-SqswwVX2isYBCbVUyLwkQpcjqWPYGgn0eVIyCAh-zqrMmY58kO0CbE5DBe2_oYwcmLs5nqYs_BWFQ8No9QrnmcSBXsirUbM_02nDkmvXy2FWyU1MYPYUHkOO9gu6px7lQk2VQwAboEoGYLS5U4hcn-4U00HE0FobBADCDQMF2DpE7ioEGu5LE-OMiZxnndgIK5pc6LMl9SfjlbzRBO5fDCYloGKLkA0JFOEM3_3PLtAFhwchSrWqKSAJvEoKC_NRQAkOlghEGQAg7yvbWKUsgov_BPsssAXq94gEE_QCInfn6xYxAx4d4wNNs-w3HAIAuCZBB6BtmXdJ0SJvOhbPUw0msKYRIHrvbn6ke7kiFhcnGegzAG-W-h8fPFVFehCWUCQiScwIwQ5bH5yCHSl7xmMpAEudexyDuoaWEwEIBMQJCAFmkOgyMgoJLxJF_BAjBwcACEVAKJcLbVfpGw8QK-kks3QETD6xuoMb9HwPkY8D0F_XUskKmmcaChoEDVTXntJz5RdbEwJ4sk7We4bww1FCKQI7-b_EMAQLCBUFDgbPe_tTq3aIX3mo6JSVaID3h5Nr0ys0znScG85_f4p0fKoTvAaI0qO4R_cHD-8h3ThqW0nsyHGNmWWpVSvTbpCEjNl1ncA-yjSTa0yy6RUvrCJ4TjgX5wr0MaclNshDu1Gw_HqEjnDqFPYoSJaeYDDO8UrDMc3TK32BgbBCiuYYI9vmGP4B4hwo1mSagPqDjXHNgrzy_KPefzPLjnCxTuAfJtgErUwc4ki2is-knbepw6mR9Ad1jQDYBfsFZAWSBGNgOQVj9w-SBGWXBvoHZvOgBGkACP8B-PqZB1cOAP0cAADg-yUA2wAmAAEA2gAAACcB-90oAADYKQAAAdYd5CkAAQDWKvn5SZsr1SsB1CzVLNQsAdMtANMAAC4ACfcAANIu0i8AAADRL9EvAAAAAQAAAQDQMQAAAM8xAAEAAABqBZEAADHPAAEAzpsHkADOADTr4TPNMwAAAABoB2Tyowb6BnmBBpNnB1czbwd8H14E_ASeAF4FnQAAAPdnBGU5AADHE4QEnwAAXQf5BJ8ACFUH-QSfCfcAXQVgmwSo9wEAXASgAFwEoOpyBZ8AAAAAAAACx5MGn1sGlgkA9AwAWwT8BKHAQFsHnlsHn1oF-wWhAMVR6gEAAPpfBrvmWQegWQb6BGmTB2aTB6BZBKQAAAAAWAT8BKQAAFgHao8G-gX7BokZWAajANeABo5sBPwHhXQEplYEjm4G-gZmPlYH-Qb6BXKJBKj_VQf5BfsF-wf5BaXnbwVkRP0BVQb6B1eiBfsFpQABVQb6BfsH-Qf5BWBG0i7CkwWmAACxpAaMG6-kBvoGplQHpbkHJhpUBJ0LVAf5BvoGpgD_wUAAVARmlgRpQNV-BmdAwCIfUgb6BqdTBKpSBfsE_AVoQbCiBHeFB6cBUQSrUQSrAAHOMOLeQgBQBfsF-wWrAL5CANsl72EHqgAAAAAATwarTwX7BqztGvlOBpxeB_kHaJEHkhoATQT8Ba4AAP9OBq0A_04GaEIETAX7BfsFWqEFr0wF-wWwAEsFr-QdSwRiTwBLBPwE_AVenQX7BZ0UAAAE_QBJB_kEswRFBvoGsbqPBfsF-wWBegaxSQT8BvoF-wdanwaySAX7BrJIBfsGskgHsUgGsgABqVcA61wF-wa02iYARgW1Rgb6BPwH-QX7BbYARQb6B5Hqfgb6BmtJRgf5BPwHtAH6BwD_AdrTlgb6BvoG-gZrIyoAq1VCBoM14mAGuL32jwT8BvoE_AT8BPwG-gX7B7jvEbP7AJMGkus8AEEFusR9Bbr9vIgE_AS7AAAAAAAAQQS73WQEuwBBBPwFbU4AAACjnQVgmwb6BfsHuQAAALKOBfsGd0MAAPsGPwZtjQT8BbwBAAAAPgdXogT8B7sAPge7sk8APQZySz0FW6AEvwA9BX1-BL89Br7_ATwGvzsH-QX7BfsE_AX7BcAAOwXByjU7BfsF-wb6BfsGvzsE_AbAAAAAr1EAOge_nf4EEuihBMMArElEBcIAALcASfo_BLvtGwDbJdPZjQX7BZRnBfsH-QaVZQf5BJ1fBfsGtQBFBrQBAEUF-wSWzDkD9mgE_AeSZweRaAT8BWGaBPwE_AdYoQb6BFqiB_kE_AdYoQZ5gQb6B_kG-gf5BKlTBqf_VAX7BfsG-gX7BvoEaJQG-gX7B4jQBQEbgAWL2JgH-QT8BPwF-wR4AoIGeIIH-Qf5BrVFB7S7A-egBHKKBPwHcACJBnx-BfsHWp8H-QRYG4kG-gb6BqxOBnACAf4AiQb6BnEBAAD_AAEAAQAAAB1qBfsG-gaPawT8BnMAhwVnlAT8BPwEsUsG-gdzAIYEdkGzK2cH-QT8BfsEjW8Glso2AAD_2I0G-gR34j1mBHmDB3WEB3g7BP3EAADfIgJ-BvoG-gf5B3v_OcgAAH4F-wX7BPwGWDcH5n4GfH4H-QS34WQHkthLRAW2pCUAAgB6BfsF-waA_X0F-wVaoQRaogZYS1cG-gX7BPwFggB5BfsHe34HfCtSBavYeAT8BoHfmgX7BfsE_AeCdwT8BPwGgwD_eAT8BfsG-gWHdAb6B1ueB_kE_AT8BoV1BIj_AHUF-wWFdgSIAQTSnQT8BvoF-wZ3gwb6BPwEinIG-gVdB5cF-wf5BfsG-gX7BJxgBfsE_AZWpAb6BfsGiHIFieUbcgT8BYlyBvoGiHIEXKAE_AdcnQf5B5XHLHEGigDTL86gB_kEjgAAAW0FiAMC0S8BbQf5BLf_Rgf5BrRGBPwFt9kCaQWQawdeMWoEfhTqFQv5Zwf5BpICAABmB_kHcocG-gWXZAb6BvoG-gX7B2D_mgb6BPwHgd42AB_h0JQFaDDKmQT8BWI2AWIFXjlkBvoF-wVdA5sGYJoF-wS1xjxFBvoEdIgG-gWaYQaZAABhBvoHW54EmADKmgb6BmKYBvoFtkUFmwAAAPsGXwf5BmM4C_Xxbgac_8iXBmNR518F-wX7BvoF-wdWIOABogX7BJ7gfgb6BvoGfH4GmuJ-B5vHOwDGlgf5BvoGnlwF-wedAADuEwH_AlkG-gX7B55bBmSWB_kFinEE_AV6gQT8B_kFovxdBPwG-gWeXQa77RTQbgRdnwX7Bb0-BadUBfsEaD3DPAEAVwe5QAakAFYGplQFqVIGfOeXBH99BH5-BKpSBfsFq1AEfi7HOQAAAQBPBqtPB_kH-Qf5B_kH-QVhRsIA8VMATgSDM0YGhwz_aATB7wBMBXwe4urzWABKBLMAsyoDaQdpJ_9qB7ybogWzAMX0SANEBmKYBrZEBPwEqAYLAAAAQwWXypoE_Ab6B1-aBrhCBvoG-gZgmgX7BvoHlQDKWUEEjOKOBPwHuPxFBfsE_Af5B7PJML4qZQa5AAI_B357B_kGukAEtkYFtLOUB_kG-ge5QAZhU7c7FQA_B15csk4BPgf5BI4wwEA-BG-NBbyyAEjFgAd5gAX7BJxgB_kFi9VXpSh3B_kFhDsAAAAA_wA9Br09BfsEwa-MBcGuUTsF-wT8BPwFwOdUBvoH-QemwJMF-wb6BacBUwb6B_kEnV8F-wZrjwVgVv8BRQaaGgK75VxIBZsAAABgB_kF-wVZGSAAAQDkhAV6Af9GuhrDpAWUZwT8B3x9B_kGg_kA6JYEWxSNBbYARQT8B6VUBPwE_Ab6BPwHen8F-weeWwX7BPwF-wX7BbXhyzZkB_kEYpoGjAkAy5oG-gb6B_kG-gf5BPwFl2QFk2gFteEgRQS3RQb6BrVFB_kFbI8Gk2cF-wR6ggb6B_kEeSRfB55bBvoG-gRpT6OhBvoFfH8E_AT8BH7cogVZXMh-BvoEt6mcBmzvF-0AmweS0ZYGkGoEaClrBpL80JwH-QaQAc6bB5bB_hL4ChE5t0ZJBPwHef_fogSUaAf5BvoH-Qb6B4kBbwf5BPwH-Qb6BvoH-Qf5BI5uBvoEqMAAlAX7BfsE_AeQaQWmVQekVQT8BPwHegF-B3sAfgX7BVoifwdXOyLTcgZ8AH4GjG4G-gf5BPwGk2cG-gVyiQV_fAT8BvoHi24G-geRAWcHXi9sBPwGoNsE4CJ5BvoHngfQhAb6B_kGeYEE_AZhmQf5BpJoBYAWCVwG-gRzMPMBZQaVAGUGlQDLmgex4WcElw69Occu6h4AAMoAAAA2ywA2AAAAyjYAyjfJN8k3YgeS5TPP6DfJJ9n1QskAHBsA4SD4CMg4AAAADFQFnO8RyAA4ABbrFbI5xzkIvzkAxw0tAAABAMYAOgDGOsY6E-FoBKEAAAACAPPRPQD7BQAAvRoZEADDPvIOAPQMw_dGAADDFCkAwz3DPdYqAAHCPgAAAADCPxPTG-wU3CTBPwAAAQAAwEAAAMBBAAAAEPG_AEIAAQAATwWtAAAAAgAAAboRNboHQMcCN8c5ukYAAAAAAQAAAAEJr1D6t0kAAAAAAAAAAAAAAQAAtgBV9r9BAAC1SwABALRMAbMe402zTQC_9BY4s03AQQC4SAAAAACyTrJPAd8hAAAAALFQm6EHvv8CuEcAAAD3-w8AAAAA9goAANwlOQT8BvoHiivFfwR8PKOhBfsG-gb6BnkaZwb6BvoHdYQE_Ad1hAf5BPwE_AT8BIR4BHqCBPwE_AT8BfsF-wWMM-tRBvoG-gb6B_kH-QZ-fAd_egT8BPwEi3EE_AT8BFqiBPwE_AX7BXYxVAb6B_kHrE0F-wb6B_kHbyJoBPwF-wb6BvoE_AT8BPwGhHYG-geS93AEjc2iBvoH-Qf5B_kE_AWlVgX7BfsGq08GsUkHuEEHuQI-BA", 0, 1, "SzzCa56RYrxCxjhrk0m19ggo1oB_5hgZ5dIskdKWdp4a0xnlpQ1QZxx1zDLIcLgFblgJNVi1-f-KbME9aaOgSVE155fISDe1nWG8QuoU4xtFu_L7iAduz42nYBWQr1GyTISxyCImtd0xhn1imOV6mgPrh3u_P6hWwvNIbYI07O1RrTK6N2B512KvMeJEu8M1-gdUFJjwDhjr94Ge4ekd1CIIuTwM8hDucYrsFgYIlFB_EXeseOXlDVenMs2uQEgQr2ShqVyyQwFZoEbH9qhW8BD-nD4iKsHVzWejYi7Gn2m4rZhlmVuT0Unvi7ORVk7t_ZfPN6Jt5-EhOMthWl7hP8AT6rdIA4B6bHohW4HOSMvdVd4LqmmfKzPSMfkP1uBh1tklANAgy7WKQjKKSJYp9VIHZSxDzu4QcIYHI9so-8Yx4S6kK4lrfWhlvfLytC7NVNs6EdFrBpnXG9mDFFbSW3awRbg9nhlukfl9CGXElqvhMIdbgOe4936GQ75PpFKySLKeYKtTrFMG6SnIOuGoq7J2I1y3ibirt3YmAg7wwjZajqhe4jDnPN3MLyKRDT7mYaY1NRb8f1KpMY8kKS_Pk2vNGFm-7hAo1k6wuUWlWc4wKT-WBvhIT-t787FMDFU5b4T3goV54xtxI2qlAVdhnodkEqtT17ps-fN3Bb772YF9g3tKtFKszDNqlOIcA_tcosE9p1jyDDMDx5Buu4CiICoOxZaRgFZh0KZYIQL4jmYImEB1ddZaOPl9yTE-nEXEr2rDPQn1NsTfGlU7cff5Z53fIP9DvCnW_2aDKaBe4TjKSj_xdLBPNLT8KfLPOby0oDDkpPsqDYCc2fAvqyamWAUDbFxGuSIJCGqL7BWuLQzlpCx34NIsWTA26_9ugUoGu8nc2tD9AVI5g_P6MtQW4F4IroNlMCfPJjgof4W8RGrg-C7YZ-ZEY2P_pdD0UsYsLyYETYFA7mUnfCoXTLSJek44582qas8gUrsT53SLWbnTlC5GrGw_mWiWtWzgWqsEbpyZSacOYsErVFJdjoYUxqhWxlf6RZ-p2AT8BPwH-QX7BfsF-wX7BvoH-Qf5BPwE_Af5B4AHAHIG-gX7BZVmBZphBvoHn1oHeQ8Cbwb6BvoH-Qb6BvoF-wRsAo4F-wb6BvoH-QT8B_kH-Qb6BXSHBnt_Bl2dBPwE_AR7gQZbnwf5BfsFWqEFrk0Huj8E_AT8BpRmBvoEfX8G-gf5B69KBHYFGmcG-gT8B_kGd4ME_AT8B7KjpAX7BvoFapEF-wX7B_kF-wR05KQHgXgFapEF-wb6B_kE_AV6Gv5pBfsEtEgF-wesTQT8BIF7B7BJBPwFrU4F-wT8B_kFbo0F-wb6B7VEB4L5fgRzB4IF-wZwigW512sEWlNPB_kE_AT8BJVnBJ9dBPwG-gW0RwWdIzsFvT4GWKIE_ASdXwb6B357BaZVB2eSBJkTUAV736EF-wT8BV-cBvoGtEYF-wa1RQb6BY8oRAT8BqoAUAX7BPwHj2oG-gRd_SYdzCFyBPwErU8H-QR66pgGW58H-QT8B5ISVQX7BX3yjAT8BfsF-wb6B_kF-wWe_l8Ek2kGjG4HdIUGtdUvQQX7BPwF-wf5BvoEgXsE_AR7QUAFgHsFiATqhQb6B10rcQT8BPwF-wf5BfsF-wX7BvoH-Qf5B1ajBPwGaht1BZsaRgVmlQVmlQX7B_kHen8Es0kH-QSfXQX7BWCbBfsGsePkggT8BfsF-wX7B_kE_AX7BfsF-wb6B_kF-wWhWgb6B21JQwaTZwZvQ0gFcIsEs8Y6SQSzSQZnOfH75OakB_kEW1dKB_kE_Af5B_kG-gZfmwb6BPwG-gVxigb6BniCBrDNfQb6BIf_dgf5BInxggR4hAdemwVvCgApWQZ7fwWqx4oH-QX7BqMc8Okm2gEcwS0B1CsD_NUk3f6EBlch_xFyBlg_4AD_AYME_ASCegX7BvoE_AbA39iDBIY1vTjlINIAAPKDB708BnPjpAV0AwEAIRhKBJkLCP8B-QNUBGgvZQd8KFUEeoIG-gX7BfsF-wb6BrNHBbVGBPwG-gb6BpRmBGuRB_kH-QdhXMlzBWuQB_kF-wf5BoJ4BfsH", 0, 1, "WO_7QhvqwcnpcpWktEQvoCerxoG3G74dXqs-rDbYBPwFlA0fsQDnJhHn4wMa46IGeoAHo9IDgQb6BQ", 0, 1, "UvYbDvJEXONhrmjIKvdVuzjIdn3yZqVVplmZ0g32KadX3P3dw6cFbldMsa9ScsPkzngXvA7o3xTKUFsXAR0yjXWhOp4El2UGb049BPwHbYwH-QX7B6VUBfsG-gf5B4QaWwb6BlxWwuz4D5MEmuR-BppgB3noFkXCGWIEwq4pwip3BPwH", 0, 1, "XeZk_aoQA54tJ1H-nDHZ4qRmJuZ_kWqH3CYHSJXkMsYvj2AtVoIGeYEF-wZ0hgRZNzHfH7yBB30IdAT8B_kFqVIF-wX7BvoF", 0, 1, "_kjHfnRDia_K0uLO0cTMyc9aU68TQ47mDA0DNusbGE85mlltpcqV7mBateKwDEqLeXED-60v9zgFPiWf_idsmFGHB346QQXB8usgwR_nATfhIOEf4QAg3yAE_TwFwrYG9E-xA-wUBfkJBTkG8sVDAv68DgjqSQGvStPnJWMHurk", 0, 1, "WSfakQX7", 0, 1, "UREz59vHpkZ86wq6u1Ig5sktrZFHBoV1BY3sO-TtdgeUCVwE_AQ", 0, 1, "Usa8xowYkOmD2AWZJbOKBKcF", 0, 1, "SnUsjKTV2GIOsUZiPb_new3mXA3nB_sL8R5sBXIFAP47qCrW", 0, 1, "Uiko8ZaFBe3b9ZlrJg78_QACBADTCg", 0, 1, "-h1fax33", 0, 1, "IEjgLNtWggawEQ", 0, 1, "1HrM5IDdHKpMXX4kxpkRfJ9a98unB-ykSaAqwcvVjrvU7vlmaHOK5RaNARDw1HYHrwDsXgac_vQe7GIGwc0b7mMGmmAEseUBGOgBGEwGqNkpvA", 0, 1, 1, 119683, 1, 21961, 0, 1, "fsrRik4F", 0, 1, "_WlvbCkgZWAWJAP2COw", 0, 1, "D-c09I4l21RJ-A0A_6qR5ogE5yQEmj3aMB0_BYTrUsM", 0, 1, "Xw82kpSNhcehqG6dz4QKXxeI1VcKAQAA2CfyhQeEBc0oewewSQY", 0, 1, "2W3-vysFCvcpUIgFnNpDQgdh", 0, 1, 1, 14232, 0, 1, "wpTCv1I4_Om37KGF8VX6KNSUEiBkz3KGB3XXJPnDvGOV58zhWnzzfFwHnf4GAP34_xX55RlYBKT0DfYSTweWYwapAPoGAwL_7P0QsjMk", 0, 1, "qb5QB47A1fOaLfc0kBSJ6_kaUQSYyTTvAds17w", 0, 1, "cfDKIpiUofc2d49_hfj-2xT9_7lnnFeAf1ATllS0rD0pyK1r6wy6U7w48wNVsRKUC_QACxjz_gThLvX-f1kHk-7rB-qcBPwG-gb6BfsF-wb6BfsF-wSAfAX7BvoG-gT8BPwHZhZ9B8D_OgZSzzEAzyHfAAAA_yIA", 3, 56874, 1, -64924, 4, 64924, "XLYd4h5Avxq4ACsAJAHZANsAIwDVACkAzQAxAMkANQDLADMAywAzAP8h3iLeJ9kAAQD_AAEA_wAyAM4AMgDOADIAzgAyAM4AMgDOADIAzgA", 6, 20, 2, -56903, 2, 2, 2, 4095, "NfzQAgMwa1vHA-P-Gzf-wf7a_hz-5mGpM1uNewACAPwAIADfAAAh4DD1AAAAAAEA_wAAAAAADe_f_wAD_AAAAAAA", 3, 18, "CwHJH7loAQH-SAD4vTMO_wABAAAi3QAAIwAAAAAA", 5, 56320, "XsoAenr-nxL-WQIG_gsBUgP3AfwBAwAB_oz96yzYUpvgLM0AIxriBf8jAAAAAAARAO8AAAAEAPwA_wAAAAAAAAABAN0AI9wBADHPAAAAIgA", 3, 56671, 1, -51863, 3, -58, "ztLsADTrqAEC_gMBgwHkMwAAAADNUQAAAAAABB8I", 8, -22350, "j_7-_v7-_rL39_f3d2sBknYDAwNUAAH-4A0L9oAAAf4lAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", 3, -116, 10, 55708, 10, -56762, 9, 3767, 1, 8983, 2, 2, 26, 43995, 26, 6, "$1", "$2", 37, -52822, 1, -11857, 2, -17, 1, -4, -3, 32, 8500, -1, 1, -886, 0, 29, "AFinAT8ZKAUthCUFdB8AmXkrGmtAAfwBIAyoYwIW_i8SnsL2SIUZO8spEUvcAAGkFhIVOGsHTgAAAAAAAAAAAwAAAAEAAAEAAAD7AAAAAAAD_QAAAAAAAwEAAQAABAEBAAACAAAAAQAAAAEA", 3, 11, "_nOLDAc5w_78HwIIEe1OCAP8AQ0e_gICAAX8APh-_SUFAP0qXl0BAAEAA-wAAAAAAAAO8gAAAAAAAAAAAAAAAAAAAwAAAAAAAAA", 3, 15, "-wIAFiIO_v0YJUb-Ah48Af4CJrwSFTSEhoMUAK1ELRQC4FcPDBQrChcf90EWUQgGMyQ2vgsECxEBUN6N_P7-AyIRAf6W8lIAAAEAAAAAAAAAAAAFAQAAAAIBAAAAAQEAAQAAAwAAAAMAAAAAAAEBAAQAAAAAAAEABAIAAAAAAAAB2wAAAAAAAAAAAAA", 4, -5, 2, 11, "2QRm_kQAIUwA_RGV_mUAEAXBav4X_g7-TDP0DvgB-v4T-_z1-gMH_v70Bw3f_jsXAkIB3i24q_7-GwBvCIQW_q1ESAD9_lNAR_39AAE1aUP-Jwj-_XDUBFIJMQYIAE4AAwAAAAAAAAABAAABAAAA-wUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwADAAAAAAIAAQEAAAEAAAABAAAAAwAAAAADAAIAAAAABAABAAAAAAAGAQABAAEAAAA", 4, 6, "i_EwEC7sBhBGg7VWUgAyABUvCgH-WQkP8Ar3AgD94gME9AIJAwk9_f4BHwgbImb5APsHjGQY_k8AlwX8_QXwCfgM-_r6CvcLzf3-Vfz3BP4C-e8AHABL8wr5-wj-1QAuAPwDcBtiZCdv_ZoLvfw3_QACUvf83bL-AwAEABUz9vwD60IWmkb5AQUA7wQL-fEAIe79IHp5hD1TMkMBCAUgSwkBAFYGCAgPDgNOAwvs1AsWG6EQdaQB9w8G1Sb52h8A6_z9ChDnCRz4A84e5yID6hHx_gEnQABt_gQA_YL9AAF2TwGnD_Af5yfYHvzvFPnYDSDuAfz1BgDpGwPw-fMMvQXzBl4G7gz5Bu8R_uuzTl70FfUE9fz2Fu72Grf-_QAw_gOcEwD9_lEAAvdeIIL3AmwMGkT9FAFe8wr1I_kM8Sf-chL-6fUS4xzxAfr5Htwo1Sb9_fSyAfy4Amp1AQAAAAEAAAIAAQDUAAAAAAAAAAAAAQAAAAAAAAD_AAAAAAABAAIAAAAAAAAAAQAAAAAAAQAAAAABAAAAAAAAAAAAAAAAAAACAAABAAAAAAAAAgAAAAAAAAAAAAACAAAAAAAAAQABAQAAAQAAAAMAAAAAAAADAAAAAAEAAQAAAAAEAAABAAAAAAAAAAAAAAAEAgAEBAIAAwAAAQAAAAAAAAAAAQAAAAEAAAAAAAQCAAABDbgAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAEAAAAAAAAAAAEAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAQAAAAAAAAAAAAEBAAAAAAAAAAAAAAAAAgAAAAAAAAEAAAAAAAAAAAEBAAAAAAEAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAABAQ", 4, -18, "XPkH6vwZ8gMNaXIbOucGAPsVzg8V3xvbLfvqBe4L9RHvFgYD6fMFAPrp_v5j_dOV_gsASWzz3f7-toRZQPwJ-gL-F7wi-AH9Ri02Dg5HxgtC9x7QFBED_v4crxAH-_ylfAVl-wL4AfkvHBcPAgwAwi3v5QvsLu_6_OwEEuARGucQAejZ_QITDf4BRD89_P4C9f0HCnz8lgH-_RRnAAAAAAAAAAQAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAIAAAAAAQIAAAABAAECAAABAgMBAAAAAAAAAgAAAAcAAQIAAAABAAABAAEAAAAAAM4zAAAAAAEAAAUAAAAAuAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAEAAAAAAAAAAAABAAAAAA", 3, 16, "1v0CmwEg4Rzq-vsMDfP1E-AEFQ3HBSLxEGuI8_L-9wT9F58s_QD7D2n8GOT0IvQJ_P0H9uQDHvKZBP4zAv0D_AF-LfwAcOkW8AEFAWQB-_4F9WYh_AT4AF8vAAFWAP38YAIc9wkPBBoF4BPqCwUBAe_6_in-AT5JAvf6AvYYCM8nAPb83xT-EwjtBeck1ib9AO7lIW9oFD0Z_vj5-wvxDgX0_AX9YR0J2yrWAw8V-dcADgn0EeQk-OjtB7BCABeTB8cECr0aGM0JAP0lyCn95Av0B-wo7SvN-yX57uFC7PkJtPgD9w6SAAoPHgFWDQr9-Nj-9gv5l1_7AOk9LwHwF0ABAIf-sf6AA1U3_nm06vwO7wn9CvUENRgOpen7Ew_hGff6-AkI6gwN-JYiq0piAgX84wL4BBAJpQibI_77CP12LmkLQA0AMtP5DyDw_Q3l8iEG6gzWIfP9F_MP2J86_g6t9AYC_v77fwH5_UtJIx5A0BPnJfru7QwT-vrsFgID5vsFCe39Fz-CCBQC_ivf5MH7_f4Bi_sm4wQa4QTvCxr5bTkC_f0CW0wA_f2N-CQlB_ldIgVTDSQ3IvwEAPsE_IgKAgToGSQi9_nj_Cj-_vncmjny8vAT7A4J6QX3_BH1HPA8BWURJEIH8gYH7wgI8tIH0x3i-xvJ-EXzBdQM4iUK0hYOFLwoCPr0lxgCLhwER6lBJvcW4-Yk7PgjAQD35NlD7RDwBAbYHH8O-PgC_Qr19YtB_AR09gDVEvD2GvLyZhIh_AH8X_gA_ADUUwAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAABAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAABAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAABAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAACAAAAAAAAAAAAAAEAAAAAAgAAAAEAAAABAAIAAAAAAQAAAgMAAAEAAAAAAAAAAAAAAQABAAAAAAAAAAAAAAAAAAAAAAQAzDYGAQAAAQAAAAEABAABAAAAAAAAAAEAtwAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAABAAAAAAAAAAAAAAEAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBAAAAAAAAAAIAAAAAAAAAAAAB_wAAAAH_AgAAAAAAAQAAAAAAAAEBAAAAAAAAAQAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAACAAEA_wAB_wAB_wAAAAAAAQACAAAAAAEAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAQABAAAAAAAAAAAAAAAAAP8BAAAAAAAAAAMAAAAAAAAAAAIAAAAAAAABAAAAAAAAAgAAAAAAAAAAAAAB", 3, 13, "yP38ATv3_hAB8v0K1CUR9wA4Av7-cQAWAPizAX39f4QC-gj9_AExVTBEC_wDJJ8O9OgABxT58g8F-BYtxBsB3fcKHeAcBsgEGQ_a9_wM9AsPFkkoAf7SHRVSM_kAmgHT_kAY_iP1-wf6B_34A-ED8gGH_oK0zXYAAAAB_wABAP8AAQABAAAAAQAAAAAAAAAAAQAAAAIBAAAAAAAAAgAAAQAAAAAAAAAAAAAAAAAAAAABAQABAP8AAAH_AQD_AAAB_wAAAAAAAAEDAAAAAgABAAEAAAIAAQAAAQABAAAAAAAAAAABAAAAAQAABAE", 3, -6, "YgZhIQUNpjIDtgK-WlgAFcs2_tIw7O814vr3_ugFExPIL-kN_tr6PvzTLN1yJwD8Kv75BIoF9wYBzFQf_UEIJ_A1xOgME_MZ1APzJ-T7-0Df9RHzAL0R9vdFBUcAAbYGAwL799gzAgX75vxh7FcCAv35BgP-S0wD-pwP_e79BwUK8vk-_X8B-Ylg_v7ICQHqBBf7BRQa-vIG9_gQsKsU9k7v8CXsAwj58BXs7AD8JP77AE8nA3wGBfMO-fj7thsAAQkWD_0M5QgR1IljNATrtlvv-wbmGs0EKEj-LWsDAP39y3kq8v7eEf7hOdgc5OsZ9CL97gvfLjUNC_TuBmk_gvwD-v6OZhvk8QnzdQj-_f5kBgHqAAn-_Aj10iQZAgBa9QAHwEb2EOQWAu0H8v4SIvoP_vYH_vkCif4D9wYC7qsDUCwKd5f18_4VAfH7BAQB8AsBHiQ0MPtEEfwD_SUBsRDtFOcGEfH6FPQM8fL9_hMPGQD8A45vJgH17Rf46_4a4gb84Cjw9hoQNR_oEATiFvjTBgkA-vue9_39CPQM-wL4ATYx_icA1DQlAfrhTwTwCPn5DvkH8pxL-wRv-v6LBPkE_KneAP35AQbzBVwmyfsvTAwJQfsC3ur7CA3uGxDXBh_-Ate_X_3uOFp5BGIG_vw6_gklAP2EOEkj-90ZAuEG5iT4Bdk00_UtzzbPDRWwAv3VJQT72QMVBzLBASZB0woHHAPV-yX36wMlVv3-_fwGQv7-WPsAqf4HDPoL7hfqBAoC78pV_fwDfwD9_gh2AR8U_AErAQT5CP774iPlFgci6DHWB_X5Jt8b_PAY2CHsUgAsVwbKIwsC0e8wEcY33_kXzzzbAxAHCuX88Prt_hHi-PoH_QfvCPz-R_4QIvsAAY78CQP995rdQ2Ut8vAhyfY69e8Y0kDo2P4OCAr2AeCvhzAAPmItNuXYLuoXFv4KwQPjIdwvGr4-_c8MR5okEOwRBvz53f3lQdImEg8A8vFNPwOa_vr8BW19BPgC9w7SFQAkBUIA-w0eRADfFALARf0IWwb9-QEBMNcKFgIEjZYCigfyEPnyBA9jBP2w_C28CgID7wIQ6hLv_gtg-zEBA0kt--jmDAf9BvPdMgH-AlQP-d8p8ybt5vcI9RbWAwAJIK0UXPj1DfAQBOX9GYlK6SLmA_b9B_ua8gUBC_vx-wYmEE4C_vwB_L_-V_sgAznzDPwL-_3yBAgB7hLzBPjTBA9Zdibw_AMF-5_gCv0E9wMBAPRTKf72_iIAVoqPCSUV5ur3E_fuFQEBZfCAAQDzdP79fkrVBCbUDRL66RkN6fID9y_68J5z5yDwBMwKIe1zIfoJ7wsA7_sC2ABlFiLkEggLy_1g-Qb8OQAlGgPjErVH9wICOkv2AAF3MDsA_SgP0AMpOwbWGtoK-HOIHOcS9hEMKVnoQvAo3_wGBBDsEPQWAId99fB2hx5kB_sALf4evgEDAfgh6AP4hgAf_dzaCvf-LdkV-PgR2B_w5wE_BPu6EJOMQvsCWv0lMj4A_AIIG8wQNOLVBP33P_zLMRe--EjEGOzxFtkgjL2PNBTgLfb1uQALCfAUN60vN_u17g70EO8I7gIPAP366woB_ABE_nf4B_X-BQGaABn8ICdynW8OAp36Avn6l_7-Tv1lDO8JAQH4_QMBTQW48Rfs1UID7gT7DQIQTwA1RjLP_vYF_OoM9w0GIJ0JzBn0FNLkRbUtAQJisuUbvzD0123V9dcqzAp7g_kT5gYI6w14aQDu0RKkJPQI3QQSBvT17QX7HwogLAz2CQP5BPMC_gj40fr7TA7tDvb6Duo0_AOfkQb7BvkDy_IT9GQBaUQADeUU7gL2CYL6-wUB_vv7A_zxBwAG5BE8A_4BACcC2TgAAd4CBPkI-sD-FQkDsCoH_AAR-O0KA_MXt_cFYQb9_QBLrwjqEucN6gkRAArqBuMAHuNIAEryBv4C-RbgINwX7_gbWQcC8f7-9g7vtgXcLE_-SUZSAWv0ONbTJ90HBkX99wjw9fLl-DDpAPAq3wsCD-7iDPf4KN8A7mUyEObx_QAN7RP0dZDY7Bzo8yC6UccdAvL0JQzWBffrKk3-EymkDCPiC80MKf3f8iP98CXEBScP1fwMmQoP-uQd9A_55Rj45yHt4xfkDfn-MOr6Cf7i_RkBABkBh-8Q8P4IBPT-6gB7D_r3BBXwAe8IAvmLnyHmAPP88hQB6_oEAaqQXv0F8wr-gADWSJ8N-EkBAd3lF-8NyxL6AAc2_vuxAS397P4H7AgE9w0A655BOvTF80PwBN0i7uD4KwEFA9gX_QKZGfT--P38BgACA06F9AQC-wQD6Ar8yUaHBgDyAgYW9OY80BPn9Av9DAHCKfkn_kD8APvtEP4CG_0IBgMG7_kBy1AF9AuUEpj-CO4R5xj69gf-_gPsAtAEVP3-X20f4AQC_RzvGOziFAP38wUaPf_7ADf9_QAsA_38Xx0BmQAB9gf57_cIALT9AiwHmIsEDMYG9vAW7Pr5AR_cGniQj_6ue1ABGvvlFvECAwDoHgjoB-Uh_V4IBA_27gv3fyf8AUX-dwQC7f4BCpFoCPkDAAH5AfotVCEC0wfxAfx-AjM7KUiN9wsr6gD7-v0ctFzQ-0_T5hrWFcw4DfYuNf7LBfT-C-wr7CT3zxsD7wgb_N8e2RzfpQLm_-DpFOA0FOEL4vIf3O8WKgb58PEVA1ihwRTw2SqcBOMM-Q2rUwOtCxP-BgX8loyV5f39Cc0BoPgB4V_dBwv1-eoA_aACeP5DAbHz9ekhBfb6KM78NAMA_PTrIADhKen9_gjnHPUC9CT05MNvAP1--yzILw74AfQCZBIMDAksffUG_dQEE-ku7AcSvCsU-HTcHuYCDuM84fHJDvEE_gTqMdS25REE6RPxEAX6Au_4CAzCIv5G_QCYLftmF_0C_Y-89wMG9QQD-v29_gVWAv78AwcEEv3kFwgL0xQPBgD5Af70Av4wBS17CHAgAJYBUQEG_LftADVaALEB_Mh-Drn7-vkDCAUA-9aXAAAAAAEAAAABALUAAgAA_wEA_wEAAAAAAAAA_wEAAP8BAAAA_wABAP8BAAEAAAAAAAAAAQAAAAABAAAAAAEBAAD_AAAB_wH_AAAB_wAAAQD_AQIAAAAAAAEBAAAAAQAAAAAA_wEAAAAAAAEB_wAAAAAAAAABAAAAAAAAAAAAAAH_AQEAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAACAAH_AQAAAAAAAAAAAAAAAAAAAAIAAAAAAQAAAAAAAAAAAQAAAQAAAAAAAAAAAAAAAAD_AQAAAAAAAAAAAwAAAQAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAgAAAAAAAAEAAf8AAAACAAAAAAAAAAAAAAAAAAABAAAAAAEAAAAAAQAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAQAAAQABAQAAAAAAAAAAAAAAAAACAAAAAAEAAAAAAAAAAf8B_wAB_wAB_wH_AAEAAQAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAIAAAAAAAIAAAAAAAAAAAAAAgAAAAABAQAAAAEBAP8B_wAB_wH_AQAAAAEAAAAAAAAABAEAAAAAAAAAAAIBAQABAACzAgAAAAAAAAAAAAAAAAAAAAAAAAEAAAEAAAAAAAEAAAAAAAAT7wAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAABAAD_AAABAP8AAgABAAAAAAAAAAAAAAEAAAAAAAABAAAAAAABAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAEAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAACAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAA8BAAAAAAAAAAAAAAAQAAAAAAAOwVAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAABAQAAAAAAAAAAAAH_AAAAAAAAAAAAAAAB_wAAAAAAAAAAAAAAAAADAQD_AAIAAAEAAAAAAAEAAAD_AQAAAAEAAAAAAAAAAAAAAAEAAAABAAAAAAABAAABAAAAAQABAAAAAAAAAAEAAAEAAAAAAAAAAAAAAAAAAgAAAAAAAQAAAQAAAAAAAAEAAAAAAQAAAAAAAAAAAAAAAAAAAAAAA9knAAAAAAAAAAAAAgAAAAAAAAABAAEAAAAAAAAAAAIAAAAAAAAAAQAAAAEAAgAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAABAEAAAAAAAAAAAAAAOQAHgADAQIAAACyAAAAAAAAAAAX6gEAAAAAAAABAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBAAAAAAAAAAAAAAEBAAAAAAABAAAAAAABAAABAAAAAAEAAAAAAAAAAAEAAAAAAQAAAAABAP8B_wAAAf8B_wEAAAEAAQAAAAAAAAAAAAAAAAAAAAAAAAH_AAIAAAAAAAABAAAAAAAAAAAAAAEAAQAAAAAB_wAAAAAAAAAAAAEAAP8AAf8DAAAAAAAAAQAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAEAAAEAAAABAAAAAAAAAAAAAAABAAAAAAAAAAAAAAEAAAAAAAEAAQAAAgAAAAAAAAAAAAEAAAAAAAAAAAABAAEAAAAAAAAAAAAAANgqAAEAAAEAAAAAAAAAAAAAAQABAf8B_wAB_wAAAAEA_wH_AAAAAQAA_wH_AAMAAAAAAAAAAAIAAAABAAEAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAEAAAEBAAAAAAAB_wH_AQAAAQAAAAAAAAAAAwAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAQAAAAAAAAAAAQAFAACwAgAAAAAAAAAAAAACAAAAAAAAAAECAAAAAAAAAAAAAAAAAAAAAAIAAQAAAAAAAAAAAAAAAAEBAAAAAAAAAAADAAEAAAABAAAAAgAAAP8B_wEAAAAAAAAAAAAAAAEAAgAAAAAAAAAAAAAAAAAAAQAAAQAAAAAAAAABAgAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAABAAEAAAABAAAAAAAAAAAAAQAB_wH_AAAAAAABAAEAAAAAAAAAAAAAAAABAAAAAAAAAAAAAQAAC_UBAAAAAAAAAAEAAAAAAQAAAQAAAAAAAgAAAAAAAAEAAAABAAAAAAAAAAAAAQACAAAAAAAAAAAAAAAAAAAAAAIAAAABAAAA_wABAAAAAQAAAAAAAAAAAAABAAEAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAABAAAAAAAAAAABAQD_AQAAAQAAAAAAAAAAAAAAAAAAAQAAAAAAAQAAAAAAAAAAAAAAAAAAAAADAQAAAAAAAAAAAAABAAABAAAAAAAAAAAAAQAAAQICAQAAsQAAAAAAAAAAAAAAAQABAAEAAgEAAP8BAAAAAP8BAAAA_wIAAQAAAAAAAAAAAQAAAAABAAAAAAAAAQAAAAAAAAAAAAEAAQABAAAAAAAAAQAAAAIAAAAAAAAAAAABAgAAAAAAAAAAAAAAAQAAAAEAAAMAAAAAAAAAAAAAAAAAAAAAAAACAAEDAP8B_wEAAAAAAAD_AAEAAAAAAAAAAAD_Af8AAAMAAAAAAAEAAAEAAQAAAAABAAEAAAAAAAABAAAAAQAAAAAAAQAAAQAAAAAAAQAAAAAAAAAAAAABAAABAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAEAAAEAAAAAAAAAAAEAAAACAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAEB_wAAAAAB_wIAAAAAAAAAAAAAAAAAAAIAAAAAAAEAAAACAAAAAAEAAAAAAAAAAAEAAAAAAAABAAAAAAAAAAAAAAMAAAAAAAEAAAAAAQAAAAEAAAABAAAAAAEAAAEAAQAAAgEAsgD_AAABAAAAAA", 3, 170, "jfxlwXsM_fgM9PQp-ggcwfgATx7-FOgR-vzGm_EP6Rb75f38AXgAN_bN_AGA9wT9BfxnKEX9wPAG7vcs-fP6EijoGuId7QnvGX86BQkkE9UHH_TtARPoG_797hHsCBDBAQA1_Aj8cfvIGBz64yPx9ugOAucjPv1VIAB4PAfMFO0x5u0c9R_r9fMywHyZ8P4_DAT2rUSyCBEh9_oB_qAI9QQB-gB3Hymp-AQE-T_59A_zFuYTbvwD_PkDc_7-AxLvEQD53iv9FRP6C9wT8Ar69gMKtDoYBnsBNzk8UgAAAQMAAAAAAAAAAAAAAAAAAgAAAAAAAAABAv8B_wEAAAAAAAEAAQABAAAAAAAAAAABAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAECAAAAAAAAAAAAAAAAAAAAAAAAAAABAAABAAAABAD_AQAA_wEAAP8BAP8BAQAAAAAEAAAAAAAAAAAAAAAAAAAAAP8BAAACAAAAAQABAAEAAAAAAQEAAAAAAAAAAAABAAAAAAEAAAAAAAAAAgAAAAAAAAABAAAAAAAAAAABAQAAAAAAAAAAAAAAAAAAAAIAAAAB", 3, 372, "oPn9fiXc0z0A5f0R_fLXONkGe_EB6QUR7_D99AYHAbL2CgAB9LEV9PzQNSy5Fvj88CX26AIhcAEdc_0H_QcA9AD4DfaLMQOH5AwE7Bn1AfybYv0DCfwD8QEGQwT5BAm4_PkJVQEB90H1-zLBN9zxCBX0KMH6A1IBAAFWLP0DkQnwllYI_gXE8g779QP8Bt02ADcd_jL3lgL5pRQP2am_Bfv7BGopMrMBX2URDe_6E_H9_Av9_PUTSvwI_aiuFkN3HTtn3hfgQugHC_1nlPsJ7wAd6QL6CvESAem1UQLvCgLwhPoBHhHs4Aod_un77SnoEB2NvO7vIeAc5QsM-Pzv-RMJCgYB9QzjFAoC5gCjMwb0Bv5DKQAmAwGs_br9AAVC8RH6vqYA9wX-bh43txr2BQf87gAzBvYSB_r-6wZoOD0A_DmK9f5SDE8A8A7uHwDZBSP88yQb_gPq08gH8gX1iPs_E_AFDtsKBg8CAPT1BQIFbgElYE_sAg32-wXzCPp0_c7-A_kJ_bldjRXBOvvy2S7YFfUV-vMY6qHrAAEqOAIE9gX7SwAJMZcHAvv1C-rrF_X8BfjS9A7GAz7xOmiDDQIB6Qi8-7gOjfQBEMKY8Q_0AQdF_f38Yfn5VbwwU_0C-rLgcAv4BB7kZgGZ-w0HD_UFBPAKlABV_KkT7x35PsfaGPgPu1ErLc8Y7QD6CAYDkGv0B-sYAfb3Dvf-B_4H61QQKQE2BvUBnfsJncj2Bfv6BUEHAvn6EaUCrGdHBfD4FNP_-wED_PkDUA8H8PoQ5xHzE_vyBA7sCe8Urgh0AP3-A1L89gf9_v0L9CkgZzjZ-R30Ahrr6yDh3FgQ4R7z5A_-DQJv-g3zBG5hCAEB7hX85gsw_TOGAv77AqygAfwB-fkDAvk__Qb8AP24afr9sDSlTNQa5cxl7e4U6fmBAAAEAAD_AQAAAAAAAP8B_wECAAAAAAAAAAAAAAEAAQAAAAAAAQAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAEAAAEAAAAAAAAAAAABAAAAAAAAAAABAAAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAAMAAgAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAQAAAQAAAAACAAABAAC6R7IAAAAAAAAAAQAABAAAAAAAAAAAAAAAAAACAAAAAQIAAAABAwIAAAAAAAAAAAECAAAAAAAAAAAAAAAAAAEBAAAAAAAEAAAAAAAAAAAAAAAAAAABAAEDAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAIBAAAAAAABAAEAAAAAAQAAAAEAAAABAQAAAAAAAQH_AAAAAAABAAIAAAAAAAAAAAEAAAAAAQEAAAABAAADAAAAAAAAAAAAAgAAAAABAQAAAAAAAAEAAAAB_wAAAAEA_wAAAAACAAAAAgAAAAAAAQAAAAAAAQAAAAAAAQACAP8BAAD_AQAAAAAAAAAAAgEAAAABAAAAAAAAAAAAAQAAAAAAAAEAAAAAAAAAAAEAAAABAAIAAAAAAAEAAQCyAAAAAQQAAAAAAAIAAAADAAAAAQABAAAAAQEAAgAAAAABAAIAAAAAAAAAAAABAAEABAAAAAAAAAAAAAABAAABAwAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAQABAAEAAAACAAAAAQAAAAAAAAEAAAABAAABAAIA_wAB_wEAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAEAAAEAAAAAAQAAAAAAAAAAAAEAAwAAAAAAAAAAAAABAQAAAAAAAAAAAAIAAAAAAAIAAAAAAAAAAAEAAAAAAAAAAQEAAAABAAAAAAEAAAAAAAEAAAACAAAAAAAAAAAAAAAAAA", 3, 629, "yP3qBh1FAYEycm9-y_2u_P4CjQNLQw79AP1iDJayGCr-XySFT8D9CwfzAPu_JEmM-Bb3_AnrAK8YNlkB8gfzFv3rAAH5fv0xF1VAAflqAfsAUZ-yAP1jAGX7AvME_cVsAAj7BvAG7rABe_5WATrE2SMC-OYJ_uxI_AXtpStBMxDy_iS0UwkC_fr1aogDOfsEIgAjw_ULCxD6_QPnAfw8AfkEDPn8AQJFfgIGS1MB_AEEZoMA_fB2aLJBAkj-_nz-M8r3kAsCfzQWBnE4AAISmlsFBP7-Cg7Q_Af3_PhHAwjxAvcC7QZKSdUBQgwYo_7YAWVRl7n91AD4BPkIKgEL7wAa7UIC_h8Q8wzqDgARAwkH6wRh_vYH4hr78BDzAPYSrgFx9RTu9Q353_le3AAl_DLvDeMEEwD4C-oKC_IQ89cuRvw5eh5i-QJgiAPMAvPa_u4ErdcQ9wElBPsgQ68O_v0HJ1sCOXjSLgEd-wTMQMRR8QHdalOSAsADAf6bLlX2CaEAvc7-Bcmz2YuU_RfoCwT7AgkATlU9d_v5CO8Lo_179wP8MRZM6vnjTpON_laCBAb93flrOzJGLwP91QCI_gFRV2AuAR7-eFMRCPW3mc6LLv2UaXw-_C9aFewI_v79SgFQtgIFlXYC_dNPCnMEAQT9-fi2VQD4zGf98e39_P2QhPzb94kEDfXkUSlCCQDU_owB_rVU_XuwJOVW7wYnY6Xj_Uas_h7-YZL8jIOVAHkBzeb7DADqAIT9qen_94RHLucM_JcDXDf9KTcJKSIH_sEjye-Z_gEtAv1NVQbxWAX-0_wDAwbs_QD7ewD8ggL-jrlU3BdCMRIAZHg3rQIoMP4D4KOkqdcF-4Gp7sI1BpkAgQCJb_qAIkwIAcyE4B-w_QDsd0yol3W_3FGYAjb_DRq3AP36AH5cKpoNQcbpAlOVAAEAAAEAAAABAAEB_wIAAAACAAEAAAAAAAEAtAMAAgADBAIBAgAAAf8AAAEBAQMAAAAAAAAAAQAABQD_Af8BAAEAAAACAAEAAQEAAAEAAAACAAEAAAAAAgAAAAAAAAIAAAAAAAABAAABAAEAAQMAAAAAAAAAAAIAAAACAAACAAAAAQEBAAAAAAAAAQABAAABAAACAAAAAAAAAAAAAAIAAAABAAAAAAEAAAAAAQAAAAAAAQAAAAABAAEAAAAAAAAAAAACAAABAQCyBQIAAANEvwMAAAAEAAEABAAAAAYAAAAAAAACAAAAAQABAAABAAEAAQIAAQACAAAAAAACAAAAAAH_AQAAAgQAAAAAAAACAQD_AAIAAAACAAAAAAAAAAACAAEAAAAAAAABAAABAAEAAgAAAAAAAAAAAAAAAAACAQABAAAAAAEAAAABAAEAAQAAAAACAAAAAAEAAAC0BAAAAAACAwAAAAIEAAQAAAEBAwYAAAIBAQIAAwAAAAEAAgAAAAAT7wAAAQEBAQMAAf8BAAAAAgABAAACAAAAAAACAAEAAAADAAMA_wICAQEAAAEAAAACAAIAAAEAAACyAAUAAAMDAQQABAAAAQQB_wEFAgACAAIBBQIAAQcAAAIAAAABAAACAAACAQAAAQACAwAAAAAAAAECAAAAAQABAQAAAAABAAEAAQAAAAEAAQAAALIABQAABQIAAgIEBgAFAAMBAQEAAwMABAABCAAAAgIAAQABAgMAAAMAAAABAQEAAAEBAAAAAQACAAAAtwcFAwAAAQUJBgIAAAIAAAMFAAIDBQAEAAADAQEBAAAAAAACAAABAQC4Ag0LBgABCAAJAAADAAD3CwQDAwAAAAECAQABAQABAAEAAL8NBQwADAEFAwMABAEBAQPSBxQJAwMA5A0DAwMAAAgAAu4ICtQoAQMA3g", 10, -22547, 10, 10, 10, -782, "NghFGuETFE0-MExTdVpXS3RbENKrseM-APEdTgAAAAMAAAEBAAAGAgLSLwABAAYAEAEZB2oC", "$7", "OwH__wAo", 83, 2307, 86, 13, "$C", "$c", "59AAFXCLjeVJd44e1yirqSEAABCnBHKKBHbyW7JOOQY", 0, 40, "4gEi-i7kCnkA4wP_AAAAM-8ADwD-AA", 3, 1, -1, 2, 1, 1, 7, 2, 6, 1, 7, -1, -2, -1, -1, 1, 7, 1, 5, -1, 1, 7, -3, 2, 1, -1, 2, 6, 1, 6, 1, 4, 0, 3, "g8wK-CDdpFI-39cZmCRnhAQ6RUk0YQSbd4YfZC4G_s9jb0xm4ijj7uHRGEcq8Qqr8wz3-_wxDy_VAPMXUQKNKDj-kHsBRj9GxCAM-_tyAdkt0ZPvCRPIHtwO9hAU5AIc8PDvHZ5h9QaVe_wtPHzZ_U77CQdD-wj1AvgH1r4PVv0AAmCVDn0XWWD--owBBfwE-_YG-QqJ_k_6_gL-BPz25C0LCfL6CfYAJOxVANibVPXbJgMD_AHNMBr9AAL4jQH7AjLkJuYJENko6gzhFtQFCyEtKWIBAosAWlkOGwCgBvIp8NMCCPIkEfHm-yKm-P1bAwb8AQazOWXxB_b2E-3-F_nsA5UBYgH4Av0I9_sMAUopA3z9AvsEdxda_Vv-_hz6BQTtAv4W9AcDBPNFSAgBAATy6Qn-9RAG7gX0AcK4A_7-Ak8BEfv2-xTvDPCESABd7gMYBgPh_fkw0hkNBskM8RUS5QXoW_0FAvr4Cs8B-wD9p_5aAOu79mAD9gEJ8_71CAIB9vgA81D13wED-Aj4j_cG_QVk4wj3Agbu_RT68tRK0i_eB_YXC_cJ8-8S1QIvHQF2_AAS6opNADBVAfL3AQ_wBeIOA-YGB_Em4fH-N8oD_JIBdQL6_QX-BQn0BfcA7QUUjjhvBBT-4xn09AUGEtoLAgfrEpoCLQGuAmb1-xT5-APyAwn0B_z1BxD59XD8BA4CAAAAAP__AQEATAADAgD7AAAACKRiA-8D_QAAAAAAAwEBAAQCAAMBCAYAAQbcAAAAAAAAAAQBAAQAAgACAAEAAAACAAABAwAKAAAAAAYAAQYHFrkAAP8B_wH_AQAAAAAAAP8BAgEAAAABAAAAAQIAAQAAAgAAAAAAAAACAQAAAAAAAQEAAQAAAAAAAwAAAAAAAAAAAAMAAgAAAAAAAAAFAAAAAAAAAAAEAgAAAQIBBAUDAAAAAAQDBwAAAAAGAAAAuQAAAAAAAAAAAAAAAAAAAAIAAQAAAAABAAAAAAEAAAAAAAAAAAAAAAAAAAIAAAEAAAAAAAIAAAAAAAAAAAAAAAIAAQAAAAAAAAAAAAAAAQEAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAB_wMAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAgAAAAAAAAAAAAQBAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAIAAAAAAAAAAQAAAAACAAAAAQMHAAAAAAACAAAAAAAAAAAKAwABAAAAAAAGAAAAuAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAEAAAAAAAEAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAgABAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAQ", 3, -7, "VC37_mAGR_jyGNgo1Qwb5gMN9eoCHeT9-vwS9yhvBhzs6wsT4wT7C-0GB4RqEk3yBw318gcHAff3E_7lE3rmIQPjBBzt_e8Y_u0k8Qfp-QP2ABqQWv1fPnVY_gLq3B3YOc8Y8fcIAiYE3wrW1RLiXeFvnPnoSNUZ58ID7A3y_QwE6xfo5mv0DPAS9QEF8QTS_Av4-_0L8D8KVgD9TQsWQ_3-BAID_AH-_Er8hbICf3mHN1ke9BT893J_H-ru_QIZ8QYN4Rv58_gHGOEe8uvN_v0A53v4B_kI_gHaAfoD_IgD_v0IifcN3hYB9RIH_OH3J-sO4wX4MlcEdgF6Phr-Av4h5gv3KfNJqfYn3w4A2c9L5Ruza9EE6AAE5woF_fgD9gkL9PpeGEWN_A8R8OscAv757Q0E4w0JAeod9fi6o4MH8wrzDwL77v0CC_wA-vj9BxAYAF8AAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAADAAAB_wEAAP8BAAAA_wEAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf8AAAAAAAAEAAAAAAAAAAAAAAIAAAAAAAAAAAAAAQAAAAAAAAABAAEAAAAAAQAAAAABAAAAAAACAAABAAACAAQAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAYDAAAAAAAAAQAAAAAGAAAAALkAAAAAAAAAAAAAAAAAAAAAAAADAAAAAQAAAAAAAQAAAAAAL9EAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAQEAAAAAAf8AAAAAAAAAAAAAAAAAAAAAAgEAAAAAAAAAAAAAAAAAAAAAAAAAAAE", 3, 39, "IAOL8_34BwFhJicvsAEaHevmDfMBEfDzARzEHxMNB9MAiz396Rj05w0V_Ov9CRIA5Rrl9FABZhR26hAC5gn7EPcO4hYE9OAAsDDV8SHePN_n9g0l-PrVF-VD_vf03vYUGAjBSckm3uE39B7OAPgm4FxZATEfAQc_AAYL-PEcAtL3z1jQFCDf9u4cJL4WHssLMMYYC9sZ5gam5x7y_vASAPOXBwAhAwL6WxkDAvMK-_yhRvUF_PP8_v420wf2BALxEiABPxgAXgLOSkNeAAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAgAAAQD_AQD_AAEA_wABAAD_Af8AAwAAAAEAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAEAAQAAAAAAAAD_AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAQABAAAAAAEAAQ", 3, -6, "CuwD_uwAHQoA8gr-_vr5DzYB_vn-kPcBBvex_VIuAHj9AHf_AAABAAEAAAAAAAAAAAABAAAAAAAAAAAAAQAAAQABAAA", 3, 5, "AwT4Vjj7MEgGAAQioO4Y8Pb5DfQd9QLtCvMFBw7mMSFyRCT6DeAX1GSw6h339BACFu76-fn5-xn4-Yn8B_bNDBgC_mkwAmpw_QzxEMsBFe_4CAP8C_6A-gEB9gPP5gELDg3q2f4-A_TJAB8EAwYN-QHcSzn-NvkAAgWS-PcLAPUMakCPh7s0-tQL8DXkBAPiJfPrGPD7AOct9Af1AMllovznC_b--_0IBwjoB0w7zvwWAOb5B_ITFDg6Bf5WUv2XEu4CBQj4L_5_BfsBhvw29fwM2WDl9xHuG-URBfvvFPGKLKsdRdUXAPAMoFQR_vHsF_Ij-wTTGesm9uYe6AcB-3_8AP2HFOcJwAAL-i7oAAcPA8Ya6hj1AQEe9e_o9AERAQUe7Or6CwL9AwI4FAVd_QP6_gQ9VOgAEZZTMMUJCgEh-2GPBtcI-DbYC-IiFZY4IvIBA5Fs9wH3Gkv2_Qvtbaj0-gsB8_h9AAACAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQAAAAAB_wH_Af8AAAAAAAAB_wAAAAAAAAAABAAAAAIAAAAAAQEAAwIAAAABAAAAAAAAAAABAAUAAAAAALoAAAAAAAD_AAEAAP8AAQAAAAAAAAABAAAAAAAAAAEAAAAAAAAAAQAC_wEA_wAAAf8BAP8BAP8B_wAAAAEAAAIAAAH_AAAAAAAAAAAAAAAAAgABAAAAAAAAAAAAAQAAAAEAAAAAAAAAAf8CAAAAAAABAAABAAAAAAAAAAAAAAAAAAAAAAIAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAEAAAABAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAV6wAAAAAAAAEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAP8QAAAAAAAA", 3, -9, "2vMSYDX-_on5-Qn3_AcF0QUL8OUq-wXy9Qj4CPz8AA_1ABQAKzkDUBD5CPv-9gPPPlP99AL-EO0DAwAHBPsI9RL5-AX89QcJ9gYiBvMM9v7-mQDzDf788QH-qAL7BQD9_FA38w7xCfgBA_oIcQz4AfsE95j-8_wJ_fwL8vz8TwT8Afz9Ovsw_v1VJ_rA9wb7C_kEAC31DfkW1DfTMOgB5PUFHwvMDt0zEMgN-xb3-R39BgbKDR7bIAr-TwXt9gMM6A_uBA7qH_MHBe0C9Q7yA64AKAcA-w3wDe8T-vUHlTQPIyj-0gE8Af4aASr2DPz7CPf53wn4AAj7BfIC-wQHa_0AhQz3gQJcJvtPT_D59vwB8vcRFNUE8xnuF7IvGQkB9wDh-S0E4_l-mgH-AWf8WW7YAMUQAuP1JhDT_voh8sYlMujqDuQNBAq-_PMYzRPlFwvsDwrvEufbN-b0DvIG9CztE9YZCuT3Bhz2VwP3_BH22fw34g4FBuYQ8usZ9PEW7EWvDusSI_jdCQTrGRX7Uv6YxOwR_AXrG-QY_ukg4RD7Dg_1fAIE-ACCAWL6COoF9TfxCRgA-hT0A-roKdsS9AMJ8nEyJPf6P-AO7_kT4uAXCN1AxSbQQM0nlmPYDPsP--LieZf7-f0CBbVgDQgL0AA__KoYMwj8y_493Oca6e4GN9XwDBz69BToGtMCFfr98rj8AwBY_f0A_Z2V6gj-wDc8-NQ-3SvHF_725yb2AP0Y1fIvAska7Az5BiHgKdn1Fdc-Eukf3BfjE-4c6wIGDOz3_RT2C2_8AAKd-e8JBvH99g8OaW0B_A78-wn4-QECDP7oE1v-agP8-wAE_r75SWX1_QMAAf4J5xX5Egn2A_wB2R4KEwIBAPgH9Vk-_f0AlwT7pBHs8ArxAQ7kEfIT-QEBAgXhCHAD_QyRB_r9Awrm_BcF9gAK8Ow6MQYA_S4AAQIA9Qf5Vf78K_sEzwzzARHxDPEC8xH1BO4m-gb5_UEbEgTk7PgwzxrxEwPbHhTTBQgQ_Q7g8iYJ2A4YzibgJscjvvxo9wr-A_T1F_D5BBPnBgAG-QCTNgsS-Qfv9g_9-A7xAfsMB98G-vNTAvta9gTxGgEgAB8n1_39QgX2BQEWBf7--ggAQuYFCu8UzfoFA_0A4BYA_GwBAfgBlgf8AQTrFPAAC_AFiwsB8_D9Bf1PqpngsQP5_gnsF98IAQ7KM_XvBNd0Pf6SAukW_AfJzVzw9AYlyyHuEdgOGdgVC-x9HA3hBAj7BMxS3Pb-Fwv29wr-9P4OJU3kCton-9kt1SgG6BiITAUM6wcd0QEOD_IDCUzi_Qj8-AM9IwYLJ9UJ8_Ub_AbdBhfq8yfo9g_uA_UDCQT-_BZN_gUd7xIV6_VP3RcL7u8d5AMBwkEUBPLuBAY-SRz-HRYCBtPZVdYVFd4cAmt93h7-5xP67gQE_vwn5gFYNAL59wv8JhAADyEBqe8OBPAH8AeOCsYw103B_QYdxiDz-BEc_OLtJcQ7Z0Nc3dZN49cs_usi_gy2-RQABw3cNM0UKw-hcQED_FcCAfsnMgEAPMtJANcpPrMABxzIEwEbFagWF_QQ6ccqLwnzBM_2NxD5zegNIhHBUOsS3SPYE84AI8X9EMsyAvEB_A_sCBHgLw4tAPz-BYb4JPEOAfMK-vj8EdYh_QP66gMGCwPy_vkL9hHIMz_8evIGBPYBBPK9_EdrAPwI9wQD_ACRDXMDAPYQA_gDAfj-9QMR_v79kQf4CPeUTP1l8AgDAwHxF-xc-wn4thbz7wIQAuQd7g7mARTnDe7vACUAO_0ANXn9AK3VbgYH_Pf1D-yrB3AAAAIAAAAB_wAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAQABAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAAAAAAAAAEAAAAAAAABAAAAAAAAAAAAAAIAAAAAAAAAAAAAAQAAAAAAAAH_AQEAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAICAAAAAAEAAAAAAQABAAH_AAH_AAEAAAAAAAAAAAAAAAEAAAAAAAUAAAICAbMCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEAAAAAAAEAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAf8AAAAB_wAB_wH_AAH_AAAAAAAB_wH_AQD_AAABAAEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAQAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgABAAAAAAABAQAAAAAAAAAB_wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAABAQAAAAH_AAAAAAAB_wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwH_Af8B_wH_Af8AAQAA_wABAAABAAAAAQAAAAAAAP8BAAAAAAABAP8BAP8AAAEA_wEBAAAAAAAAAAABAAABAAAAAAAAAAAAAAEAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAEAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAEAAAAAAAEAAAAAAAAAAAAAAAABAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAAIAAAAAAAEAAAAAAAAAAQAAAAAAAAIAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAQAAAEAAAAAAAEBAAG3AAAAAAAAAAAAAAAAAAABAAIAAAACAAAAAAH_AAAAAAAAAAAAAAAAAAAAAgEAAAAAAAD_AQAAAAAAAAAAAAAAAAEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQABAAAAAQAAAAAAAf8BAAD_Af8AAAABAAAA_wEAAQEAAAAAAAAAAf8AAAAAAAAB_wAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAEAAAAAAAAAAQL_Af8B_wAAAf8AAAAAAQD_AAH_AQD_Af8AAf8AAAAAAQAA_wAAAAAAAAH_AAEA_wMAAAAAAAAAAAAAAAEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAD_AQAAAAAAAAAAAAEAAAAAAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAQAAAQAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAQAAAAEAAAAAAAAAAQAAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAABAAAAAAEAAAAAAAAAAAA", 3, 8, "BDcAATXFkykpnCcp1PwX-Rm1ASL320HbB_Im4ekCBx7TPwXOMvS7MOEkzAkYKK8oAdU22wo4vyLZCQPsD_YP8g3wD_ztEOh2Df5kHOH-B_33BfoF9E7HywL-RfwAcv7rH-YWAOsADPUI-AECDyH-OQPxCPvO-whO-vn5DgXyBQPuDu0pBwL-7Af2D_EADfQF-gf0Qwb61iXX-vwL8AEF_gb9_V0C-gL9oAga3RYL6PzzEez9CP0i2hkH9P3tEGQR_gP29gkA-fxBBfot_nsD_ZihQfoSiQAxBgEG5xUF6RP57RD49hn97AEeov0CAEYX8AP6_hLiE-8k1RK6QQUM8_Ep2gvoUT4U--r9-yXl-A77C_XhJQ2KyvwG7v34A_oOCPIK8AgJ6QEW69ZFAQBFEz3x5hoM-fEJ_vqNXv77Av15BvkE-3hu_UlRAOAZ8Pv7F-gf2RbfR7oB_qAr-SQB9hYDDg_b9QIg_eoA6BkJ9xjz-doPJeQB49szEvLsYCJAsgUI-vr-Dvrjp0X42BUTDs0FJM4IFAEgzQDrNsYJJ4qHuzTWLtQx4egy1-4P6yTyAeAf3EvACf79_gX4WXHtAPz9AKI68cYw3vMACxAHDAvqA9wq7fgc2CjiCwQY-8D4-_4W_B3zHPnMFvSjDP0Q_OAbBA8F8fbgFeoHJO7wAvAIDPQ9_gT-_a0F-P4FCf76BQAG_gXoDgD98wMGBowd_v4fW_0Lax_z8wb9_P4X6vr2BwebGyd3CQDxAwMO_ewEE3KmEvn69BDvABrh9R_mFeQABfr7lwYA-AT9DPAH9JL--0x6_QgG9AjyDf3-8Bb97E4B-tj9-QzxBfQT7Af4Dwfv-BTa_fsAAzn-ATMAREL7FuQM8QYPrjwX8AfUHLsr-vsBAqtNFh8CFf3X6-5F4MgcL9z-Gv7pqVbYAvlFyDS5EuOvceMS6jEQyBT9BRxVyKwL7vw0FcXmNPMZ4br48hTt2x5XqhX69_QW99D0AQAP_P7xA7QVQwX-_P4B-QmPD_jh3TcKAfAN_fIFwQ7-Gv4BH_0ARpsAJ_oBAP0FAPsBXe8LBPzhGPn-BAr4CBH4Af4EAQD5CEbsBATz0vwBAQT99gJfANgJ3QkrzDH4JKob-yb-4hAGB8YqDsAiDuwh2wT4Cdts_AH89gD9BTYrAvr8fQMA-Zz9AJ1JArUC_QT3_a-OAvmYfOjtAhAK5w7yBu4YA_7z_PenAGcBRHt67fYF6RIM5BHu9yLm-vmP8hMH7fr99BbuDAn85wsF8hj6bmxwEfbvFO8S_Qfu_foQ8f77DvaXaAJ_Hv38CPMG9RL-_vX9EOsF2AD5hPgF9g34A_gBb_4rRnX7GBwSAd4AHvkT898l4AnVLvb00v0D_yENARYB-wAJ9_A_pzPb_e4HDO8uvyz-7QsR-ywA_v5l_h2OBBLWLccZ-w_UB_QY5RsU8A8E-OYv5BDPNOPfFvb8Or34MfLvIIMC_YIAAAAAAQAAAf8AAf8AAAAB_wAAAAAB_wAAAAAAAAAAAAEA_wEA_wAAAAAAAAH_AAAAAAAAAf8AAwAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAB_wEAAAAAAAEAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAIAAAEAAP8AAf8AAQAAAAAAAAAAAAEAAAAAAAAAAAD_AAEAAAAAAAAAAAADAAAAAQAAAAAAAAAAAAABAAABAAAEArAAAAIAAAAAAAAAAAAAAAAAAAAAAQEAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAQABAAAAAAAAAAAAAAEAAAAAAAAAAAABAAABAQAAAAAAAAAAAAAAAS_RAAABAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD_AQAAAAEAAAEAAAAAAAAAAAECAAAAAAAAAAAAAAAAAAAAAAAAAAD_AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAACPcQAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAABAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAQAA9AwBAP8AAAAAAf8AAAAAAQAAAQAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAABAAABAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAEBAAAAAAAAAOYaAAAAAAABAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAH_AAAAAAAAAAAA_wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAP8B_wAAAf8BAAD_AQABAAAAAAAAAAABAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAIAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC_wEAAAAAAAABAAAAAAEAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAEAAAAAAAAAAAEAAAABAAAAAAABAAAAAQABAQAAAgCyAAAAAAAAAAAAAAAAAAABAQAAAAEAAwAAAP8BAAAAAP8BAP8AAwAAAAAAAAAAAAAAAAAAAAAAAAABAQAAAAAAAAAAAAAAAAAAAAAAAQAAAQEAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAQAAAQAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAA", 3, 82, 2, 34, "_s8m-xEh0j7DMtpEygAM8CLW2hwrPIX0PhLvC_i1GwY0wff4QuLfPeTtEOkYZQj49gT8DOsK-hWsDkP9_a8JA_oVEP0D_PQGkQEAeRKF8QMI-_gJo8j6CPzrEe4OBC73Cfj61SzyBvoL9QHz8QAK_v7-A_AJ_Zoe5f74_YECAEGZE-0G_gX2_g7y9hLrFArdOAP8_ewPCuAGFv4E1zD1AQQA4gncJeIGB_r3J6luAAH4RTj-LPz8AwX-_omBDPz9GhPz6QH8DfoMC9zvFh7MCRPm8TIEzg0F-C3BHRjQNvz9CNTgz9HvBELU7e8C9wEn6BT8B9kR9wIO1Sf2AwzjABDr9RXg5e8JAAcD7w35BPT7_rED_f5KAfzC7fEG_AamKgBr-Qe-cvj8De8M-AP-_vgBAwsA_P4V-AMB_P38Cfz5XvcG-TH-0STeJfMV4hjzEM0d5yNKn_MSDNoKGOj7BQwN1ggh8-2hcAJdWCT8AwT8AfgI_P1O_kiWAFP9BpX-JvUB_gf6CekxA1YAIAD9kQACsVcDLMcNAO4HDADwDIAAZP1Y-QnoCwj-_BEB5fIJ7hH58Q_fkPET7gIL_Pj7Xf_0CPn-DPQJ9gcF_QlXMf0H8g_wAQr7BPgDyvMC-5bnAgJnaNj39Tf-8eYR9xv98fIX9uvYTHlAASUJ5BEE8vv-ARb7yEjm3QP-ATYAAfr4CATyBFAFEM0SHNvyO97s9TgB4CjK-yXi71jH3RQR7u4d-hMM6eYv4OwhOlP9_gNa_v4CPuRXCD7L-vsC1ew11Dvf9RXSHN_9Bjz-yaJgCRHpKMI33RUVzRPyEDb86xTv-Q4L5wf4BfwI8QoL5AG9-WsDAAABAP8B_wEAAAAAAAAAAP8BAAD_AAEAAAAA_wEAAAD_AAEA_wEAAAAAAAIAAAAAAAAAAAAAAQAAAAABAAAAAQAAAAAAAAEAAAAAAQAAAAAAAAABAAAAAAAAAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAABAAAAAAAAAAAAAQAAAAAAAAAAAAAA1ykAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAEAAAEAAAAAAAABAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAABAAAAAAAAAQAAAAAAAgAAAAAAAQEA_wH_AQAAAAD_AQABAAAAAgAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAEAAAAAAAAAAAAAAAABAAABAAAAAAAAAAAAAAABAAABAAAAAAEAAAKyAQD_AQD_AAEA_wEBAAAABAAAAAAAAAAAAAAAAAAAAAAAAQEAAAAAAAAAAAACAAAAAAH_Af8BAAAAAQEAAAAAAAAAAAAAAAEAAAAf4QAAAQACAAAAAAAAAAAAAAAAAAAAAAABAgAAAAAAAAAAAAAAAAAAAAEAAAAAAAEAAAAAAAAEAAD_AAH_AAH_AAABAP8B_wAB_wABAP8AAf8AAQAAAAD_AQD_AQEAAAAAAQD_AQMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAEAAQA", 3, 11, "Xf0F-P4IJAEA-_r7BwLz_I7-dqb4-gP-BvYN8nMAAAAAAAEAAAAAAAAAAAABAAABAAAAAAAAAAA", 3, 128, "m_EB-f5E7RP8BPwF8_oABNAG_vsF-NrCeAH-AxPy7SHgCRDqDwID_ivjDvzvCSH26w_6_v3wljUD_D_9_gH5AXsCO_v-9gz2_X44A_79_QLSFtPwKOT6AxHqHPTeL84NA-c1xyLh8wcIFdf-LOcp9BDT-iDXOvTAAAf-CR4HD9oNFTLzDAASaZHk-wb2Dvj2DA785f0Q_RH8DfPtCOkr-ewEAfCqBgf2dgEAAAABAAAAAAAAAAAAAAEAAAAAAPIPAAAAAQAAAAAAAAAAAQAAAAEAAAAAAAH_AAAAAAAAAgAAAAAAAAAAAAEAAQAAAAAAAAEAAAAAAAADAAAAAAAAAAAAAAD_Af8BAP8B_wH_AAAAAf8AAf8BAAAA_wH_AQD_AAAAAAEAAAAAAAEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAAAA", 3, 11, "Bg_6_PqYAf5JAvvi9vEa_QIA5RvmAQQS6vYCG2QOQVX5-Q7xAgm4-wT5hAIB_gnmBfr6BwwA7P0F-gj6AhH38wEFAvIAW_z-9wPD-_0AB_MHVgAD9gAB-0_yAPsY3Bgh7fgQ7QXuItIl4f0FF-YH8xb9COkB4Svk7ccv_gIB8_0wMQL5Vy8D-Uf-Tv4IAv73-guKVfEWAgEA_cbwAQMA-foMAfIL9OY4_gf-_lT8Iwz89A_--vf7B4_9AgH3D_j4AQz8_n5POwAL9gMC9sxVrI7vDQTy_AkE6xik_qz0C_X6B_kJUAEBBfL-_AUR8QX90LwE9_0N-v37_Qn6AQSyAP0Ief3-AfxlcOAK7S7uEfoK7QT400r--f7588s5FxflWUv8JSX1AQkAA-39_hFWEDHiHco11R4PCOT11jHgAwEo-ev-BBr59tsh9_73APcO_gFQAgAc_jz-AqYd1yP0EfmVZfjgK91boAgL8f0k7_jpJuEh4QL9FPz8-B3pAAkI9fwH7RrjCRMAwQDK_AAE-AX-FBoF8_0CC2l0rv0DC_UI-Pz9iiqzAgP6_gYA8QP9RQv7BPME9wUACvEAw58D_m4B_PsFJgQD9fcP9A0Q2hX3-Q7sBvIBAvgAQA719BIA8voN-AQH6AMG9gYQ_h43AP02PTr-QkT0Bwr79QT7B_0E70qJAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAABAAAAAAEAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAABAAABAAAAAAAAAAABAAAAAAAAAAAB_wEAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAQAAAAAAAAAAAAAAAQAAAAABAP8AAQAAAQABALIAAAAAAAIAAwAAAAAAAAAAAAEAAQAAAAAAAAADAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAEAAAAAAAAAAAEAAgAAAAAAAAAAAAAAAwAAAAAAAAAAAAABAAAAAQAAAAAAAAAAAAEDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAwAAAAAAAAAAAAAAAAH_AAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAABAAEAAAAAAAABAAAAAAAAAQABAAAAAAAAAAAAAAEAAAAAAAAAAAABAAAAAAAAAAAAAAABAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAQAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAQAAAQAAAAAAAAAAAAAAAA", 3, 98, "Vu4l4QUN9ucFHdwg4Qz1G9ocFdwfBt8R-CvZ9vYQBvYB_jbzB_v-9fgUAeANG-EKAAvmDwf97pQHCfwA-AnwBvkL_PLR7gEPAQDnNs_6ENcVAgYW7wuVAP1k-AL-AngBNgGLCvkHBPAFAAPuDn149wb8Bv38QQIBCnM4AQBc_AD7AZf26RbmCGq9A94H7u5E5uD-vVHcKu3l_TzNIdopD_v06ff-8gr2-hqlEPD6APsI9QfrKjYG_Yj9_FsHPPkC8foHAXRP_fj-C_IG_v3RBfQGOgP-_TtMBAH0AfwGEP796RrnCpzxCP31FPP6Ce0IBWj9ACb-JwAjFyro_vwB-wjKnvgA-P3--gP8AVT9-gJa9wzwCPr-CP5MdQDEtP1T_AfxBir4BP4D9RD5-Qf4A5j-NSP3ugjqI-MV-wX86Av6Bu0k--ztJvPqBgXIUVvC3ErfDvgQ-f73E-oEBfgP9gnxC_GQ-gAnGvjkGQID8wmFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAABAAAAAAAB_wAAAAAAAAAAAAIAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAEAAAAAAAABAAAAAAEAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAD_Af8BAP8AAQAA_wEAAAAAAAD_AQD_AQIAAAAAAAAAAAEAAQAAAAAAAAABAAABAAAAAAAAAAAAAAAAAAEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAQAAAAAAAAABALIAAAAAAAEEAAAAAAAAAAAAAgAAAAMAAAAAAAAAAAAAAAIBAAEAAgAAAAAAAAAAAwAAAAAAAQAAAAEEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAQMAAAAAAAAAAAAAAAAAAgAAAAAAAAIAAAEAAAAAAAAAAA", 3, 96, "D3S-BAD9XETL9QYE_v389kcCCQT4APUS8wQFpvyz_voB-wVjAQBDCeIN_vsS5RbnDgb5_fYECOkAHvndRA4F8BTv8R72BuEi4wr6DfUKOf7-dv05jggH_foB9Cxx_gEm_A4X7QrqF9co9QPYBAwX2P3eNgfvBgsD4yDfBfzz_CH3DshV6wIX6vsM-wbxGvn-Cer3FAXpAQj4BCDTgv0IAQIQ5ApqAf5DACr5_frzBRbsAgLxBfr9FfYGNCAB_v0l_mR13v4F_Pv6-_xE-LlhB_j9BQH7AgDhK7Tx8DTbAxnSBgAODCG8HQ7d_fz8IQUD5fwEAxjNCm34CPkB8fYB-3P--AT7gAb6Af43_hxPAgX--_3hBQD9CP78_QP-Zwr9YPf5AgH-_QQBAP0Guj_-A_pLUQ31_Ar6A_7hG_0Ogw0lzvcAAQb3FPwA-vgI_Lc3XP4DIhcRIAMk_v4xS5D7AGkD-gIC-9bLLABVrABpBg0AAvgF-uoSFQT4-ggB-JdG_gD87PMDI-Tz-wAP7PiwakH7BADzAw758AD6KtX6Evb9-Qn5eEEH9Av89wQGUf5IB_T2AgMCSxYu1fdEDAYA9AYB_pv-srwM7wb-De8IAfkCCivzBQz0CfzxDvb7Yf1DAHxbAP2O_lUR-QL-8AEHCfz6CwL5_OsEG1GT_gaqff77-A_--vkT8O8H9hnqCsAyASfy8_R19wP8-QkA9-D8-w_8BBHnDAHy8xHuD_f1FgH8BzIj_v5mBf39WwX99v4HBgHz_gb7C-p1AAEAAAAAAAEAAAAAAAAAAAEAAf8AAAH_AAEAAAEAAAAAAAAAAAIA_wH_AAH_Af8BAAAA_wAB_wABAAACAAAAGuYAAAAAAAAAAAAAAAEAAAAAAAEBAAAAAAAAAAEAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAEBAAAAAAABAAEAAQAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAEAAAAAAAAAAAAAAAAB_wAAAAAAAAAAAAEAAAAB_wEAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAA4h4BAAAAAAAAAAEAAAAAsgAABQAAAAAAAwIBAAEBAAMAAAAAAAAAAAADAf8AAQD_AQABAAAEAAAAAAAAAAAAAAEAAQQAAAAAAAD_Af8B_wABAv8AAf8CAQAAAAAAAAABAAEAAAAAAAAAAAABAAEBAAAAAAAAAAABAgAAAAAAAAAAAAAAAgAAAAAAAAAAAAABAAAAAQEAAAEAAwAAAAAAAAAAAAAAAAAAAAAAAf8AAAEBAAAAAAAAAAAAAAAAAAAAAAAAAf8AAAIAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAABAAABAAAAAAAAAAAAAAAAAA", 3, 241, "S9wRAAJp_AEH-grWBSTjAesd5hvzB-7yEAXtI98g8QML7gEsAP3hIwLnHPgERf4ChgH5AvgF9wIxAfwBIY8CAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAQAAxzkAAAEAAAAAAAAAAAAAAAAAAAA", 3, 85, "uIj6_dT7_QP2DPj6Af65Gyv7ACMLFAH-e_78-wHzAhriDfQDnvb7-hDvDfz1CvoBCvgBM_1SIf4VDgX-_v4jCN4AYGC89gH4AAIBLQL9NpgBAAABAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAEAAAEAAAAAAAAAAACyAAEAAQMAAAAAAAIAAAE", 3, 554, "w6xOOwsI_PsCAXVZ_gAI-OsEB_ET_PMa4_0QgU9bDA349RRdAQECBAAAAAAAAAAAAQQAAAAAAAAAAAAAAAABAAEEAAAAAA", 3, -11, "Ke0M9w3h_fz6Ap8A_f79KfnxC1JJaAD5LCv9Bfr6BpG2AMoI_PIOsP2L_gL3BvcK9wHz4v44AjBFAHle_Y78AYcF--sHBvH8FAUF3wYD-PQe9QjuAx35CPIAEQL--vUL9gr3X_cA-wn6-wT7Li7-P1n3AfUSAv32CfvwDwTrM_4jawABov0C_cEK-vYEC0aP_v0AAmCL_nD8MOgH8hf1KPLfDM884wkZ9PHuCfERFJVcAAVHAQD7_YwD_nAAAAAAAgAAAAAAAAAAAAIAAAABAQEAAAACAAAAAAAAAQACAAAAAAAAAgAAAAAAAAAAAAEAAAAAAAABAQABAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAD_wH_AAEAAAD_Af8BAAEAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAQAAAAEAAAAAAAABAAAAAAAAAQAAAAAAAgAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAABAQAAAAAAAAA", 3, 38, "XPwD-Wf9_QKJ_vtiAHL6D_cG9gb9Bvv6_fetSP4D_SqyAPT9BQH7DeMCFO_8C-8L-JwJCPkD6A73DQQA8O0IAPr4G-0HBuwJBQfgK_wuOzASAAuYAAAAAAAAAAEAAAAAAQAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAQAAAA", 3, 8, "N3oC_S9hgAAmANAANx3-_v3LCPoADvz5_RD3_ABM-PkH_PwQ9Qb6_gb69w3RAJPU_j3w_hMu3gEA_SQy_QMA-wSIu_0AiVH-Afz9qIwCAv45RHlh_TFcALjcAfwc5PUNBPsG8Bv2AAX7AkwCUj1oCfIK-gEBBUDXAfvU_AD9AgEytf11_fwAVwfnJO4E6Rb6F_Dz5wr2DwYH--cO7hH0_A_pGvTXAf5OAIkBQQBhAQD7YQCN_Qry_gfeAfz6_QvyBAn0mQL7SQH--fzuDQzlR8YG9xD89JX5Cvj0BfcKBPMHDewJ-AcF9QQb6ewPAPEB_kr-Av5J_SwE_f77N6j-Xv4r-QCJ_oMDIQsd5vkG9AdCAAX9APsA1vz-ZJhSZVwD_ST-npf8AAL6Br9tdKw6Efv4A_j8DQby_gj0BgPz_QQD9w4eIvsE_I5-_sw0AJQDmt790fwB6P0Ac4X7-vIT_vMI8Az0E_Cz_v5RBIQhgmT8-Zf94gMI_f3--ASNRwEA_SMX2PH-D_YEAPr8lf4FBAUCBO4G_ff5GOoA8Rvo-x7mGeTHIU4C_i38ARYcFv4tJgz-BaXZAIj7IC7-Bfvo_AADUwMAAAIDAgABAAEAAgQAAAAAAQAABAAAAAAAAAAGAAAAAAAAAAAAAAAAAAACAAABAAECAAAAAQAAAAACAAAAAAAAAQAAAAIAAAAAAAIAAAABAAEBAAEAAAT_Af8BAP8BAAAA_wMAAAAAAAEAAAACAAAAAAAAAAIBAAABAAAAAAABAQAAAAAAAwD_AQAA_wEAAAAA_wH_AQAAAP8B_wH_AAH_AQABAAACAAAAAAABAAAAAAABAAAAAAABAAAAAAAAAAAAAAAAAQAAAQD_AQD_AQAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAABAAAAAAAAALIAAQAEAAAFAAIAAQMEBv8B_wEFAAAAAAAAAgAAAQIBAQIAAAMAAAIAAAAAAAEAAQEFAAAAAAAAAAAAAAAAAAIAAAAAAAAAAQAAAAACAAAAAAIAAAEAAQAAAgAAAAMAAAAAAAAAAAAAAAABAAACAAAAAQAAAAEAAQAAAAAAAAAAAQAAAAAAAQAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAEAAAAAAAAArwgAAAMCAAIAAQcAAAAGAAAB", 3, 1095, "UssAidVY_AP9lT-HfrsA5QT8Af6Z_J-9N1aMyAD9-AUD9fv9A_pLTf48ggX9A_75lX_-Bff9BQDIAeQEA_kAA_f9AgD8-KOG_mGIBvIEAPcC-AH-CP1_SBEPGv7wAfYE9PkN-vr8_Qr4pPYL-_AEC_QNCe_-_R7fB9g5RP3-DygpDJpbTv6K2opWH7EBACT7cFQlAPy6kP7HX_4B7GOS_i7WzQX4AvQJAvEB-wRC_f6KjQH8_LzTfsv-WKXyB_kGZQA6VQJwAgAAAQEAAAACAAMAAQACAAAAAAAAAgEAAgEEAAAAAAACAAAAAAEAAAACAAAAAAACAQAAAAAAAAEAAgMAAAAAAAAAAAADAAEAAAEAAQAAAAAAAAAAAAABAAAAAAEAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAQABAAAAAAAAsgEGAAECAivXAwAAAwAAAQUAAAAFAAIBAAADAQUAAgQEAAAAAAAAAgAAAAEAAAACAAAAAQEBAQACAwAAAAADAAECAA", 3, 196, "UgX3-QL9CQPyAaz79_MHDOsR6gz3C_3xCQf-9ATUDSEAEhUb_v4MCyH-_QBj-YAev78AJEsB-wLCtwnvYn7-syzx49X0_v0VSACcAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAAAAAAAAALcABQEJAQAFBQAAAAICAAMCAAADAgEDBAIAAAADAA", 3, 776, "nSD-BKj8AHtg_AN_HXh2gwkD_vv7AaH7CPsC_voAB_X9Bpt9J44DAAADAAACAQAAAAADAAEBAAAAAAAC_wEAAAAAAAD_AAEAAQA", 3, 45, "1FmJXwD9AkfDgy0AXy8BiqP9Av1GAFYPAAYAAAAFAgAFAAIDAAACAAAAAwA", 3, 1124, 2, 816, "fP6DmAAL_v7K_gEBAdUo7AgF_p0BAv4C_o9TEz0wAv7-pEcIzHXzHLAD_f7qE_79A57-4hOZw_yRctP-AV79DB-BJwBXlEm4AQC88AEwvhYIJFvZ_QDn_sXqDyFT4_U9vfUOoksAOdnKTug3FeuWVFJZEfAIC_b2DvP0EfAIC_b2DvP3EfAIC_b2DvP0_hwAAf59UwWTZZ1vdYZoOcWTCO8fgV8BlBJgeHMHmnLgLkeVX7lYkMClnaMaUs00JciyUV6XyRUWPSWbP78Gk2XdXYN4k13W0jtRnEXY62e117xIs0OkY-YQTL3mEjz--sNxm0kYBXuUBQEK9n5TDC5fqt9wDt9NjxoVeKE8JAtPLJ0sTLjxXHtqj3UwwRH6nEYQ_Z_oeeD0uXRfIXii9MTKBuxJ0gDFUK7N0qzOOAQKAvitHOZCJAOD_7Ta0ZZMUG6bX1dSTDObZbErAxHs-O8w6DEUAZ7HNZnWjgkUWYxOrqVB524iW0CQeOkX_uN9kG-ClX49GQifAaH_lXYB7v10A7wgCvYJVMgctm6pImde0OxBDvsSwiuiZk22fvtn974DQyTn_ydazX2GHJXr-OUu8Uxyw3kKDCXZzhqW_Gu1SWyoSsrU4RyPI2HpZbeCa1bNkI3ObYdFpwowwMogEnLKTKUR8-Gv9Vjiw9CK5e0hdXRjTaly9ED9zrpFMl20zSCTp2MFm7uxTe_YBy0AXBUcJDAkrkYA_ioTrotrW-oE1mqGj9IQGNecK5fqbCB2AaRbQdzxMoC8FUnPlfX_Hy2_h4fwJ_FZnRIDzSHTcA6o9Pv2IvGbUB5taV3DxgdTwDDrY3FWuGq8zl0FDp4vzzzO9FA8vsO_HTsntHauckwUMCKkZ5IUc446yPZyYRc1yXZhOMFstNesfypkdcFe5Yw3IL9LSba2k_nA6t07O8jHwwOV6tMc9cg71SnQYefx7DE2nO32mQZt4rYC-22yFzOqVKtLB1enWKX3MfHskYwA0vUO5C-SV3uLvrGErKxdTUu1zgnOUnSbCPrtfJaI6RE4LevESpl0RLzvIXEpVnyTT4l_M_4xzkvuQyu0AOexOWEInoiZLGhTC-7hGge1mVW9Fps3cA8k4LpWPtSD55iMZHSQEefgLAuGbazfWhFBxp5o9gjLUtVsCIltklOtuUWtTnkbBVfuUMisT0f9pyPJNUW5j6rFH4dNLNA01RbAJxhS1IAQM74NH98j-zJJgkG6_qwUj7HgyUpRuOwXmlMX8SXvC8pjsPOOfEC-BProFaBeZJvun3AF-Qb47xeEbTIo2UoIAAgk48vhuSazGULBIy2zFOkS7XBqJAj31CrPl6eF1FAz0vsx4BwTrygRESFIlwH99vfIL0SnACbQPsjBdKEjBaDamPYf05p_BpFioWrR_qGMZJo6xKj7He1O0xIHgROE7WKyAk6UnJFCssNDfDpV0P45ww7yJugsthyfQlcpfUGF2jREdWwEi4tI2Mf8HAbkLoFOv3rOQBVNKST9HwbhnJpeCGG2SLOSAxEUjkPC8Ui2KMnUAQcZbqTLN_NfArIB_QXcezIUOjHbv7fkFwvRiCaK9lx8q66ry93ILCrF0ml5AX3VAEXA2gJsgDHJgR2dqMaJAAACAAMAAAYAAAAAAwEBAwAAAgAAAAAAAAABAAAAAAC4GQwMBQEDAwAAAAYCAAAAAgAAAQDRAAwKAgAAAwECAAkBAAABAAEAAAEDAAHDCQcUCAYAAAYAAQPUFAUJCALYJAIC0gAuAQAA2Rr20Agc3ssAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAANrZBbVGBfsHpr0x3uWiBfsFtkUFpVYEnO_7dgX7BfsG-gf5B3CJBHSIBfsG-gb6BvoFc4gHgHkH-QePagR0AeMdR59NVAX7BHWHB3KHB_kE_Ab6BfsF-wb6BX4sUQX7BHUATLQAAOsVhwZzAAL-MuZvB4DzAAAAAAAAACoJzTRSB3SFBncZagf5BfsHdACFB41sB4kL7d76oAaT0w8AhQZ1AIUF-waZ3IUGdQAAIGUHYDTgABniCfznngd0hQf5BXaFBHgc5REH54QH-QV4_wDzkQf5Bl-bBfsF-wZ39wgg4QABggT8BGmTBIpyBHoQcgaIAPAAIt5BvAT_AIIHV6IGeYEFjwTn36IEe4EEfIAE_Ad5gAd5AN0jAIAGegP8gQX7BrWiJA_OOGoGfPuDBqfUfwX7BPwF-wd6fwf5B_kFkGsE_AZ7fwZ8ANyiBX3dIxrmfgf5BWCbBVqhBoD0CQr2fQZiCJAGfQZ3BvoF-wV-APIPfAd9F-l8BPwHfewUAAABewX7Bn8AAHsGfgEltqAF-wT8BaW2AyMM9AB6BPwEd_sQ9YUHfwB6BIIA2iYKLMt5BfsEXg6QB4B5BPwHgHkEgzhBBoE0RQaB_uCbBvoH-QT8BrNHBvoGggZyBF0E-SGBB5rFIgAAeAX7BfsGltwKByPddwT8BoPwhwaD-n0H-QSFdwf5BYTYnwX7BIQBBP51BYV2B4N2BoV1BV0q_3UH-QeFC2kGukAE_AeFADCmKtYrCmkG-gaHAABzBIlzBW4a25gEiQD6eQSKcgX7BYlyBfsFiXIGiHIFiQByBvoG-gX7BfsHmGEEvc5xB_kGXS5vB4gAAHEF-wSL3SQGJNZwB_kFi3AEjQFuBov_cAWMANT9ngZdLAJvBmQnANKdB6TNGW8G-gWNbgeL0SwDbgVfL20FgwsAbQePagb6B_kFWh2EB4xtBo0BbAT8BPwHjRbqbAVnlAX7BfsF-wX7BFoGnAW-PQX7BKPpcAX7BfsFkAABAWkF-wT8BqdTB3IbAhZUB49qBpZkB5r17H4Ek8g4aQaQagT8BGlO3ADOMmkFYDJpBZJpBPwF-wT8B_kH-QV0hwX7BfsF-wWTAAAAAAAAANH8NABnBpMA6RcA63wHkiJFBpNnBPwG-gaTZweRAiLe5zveIUUGlABmBYsKAMyaBIwHAwEAZQT8BGyQBJcAAABlBPwGlQFkBfsG-gaI0KIF-wX7BZYB9W8GlmQFYTZkBJhkBpb_AQ_xwz0f1wrVjwb6BfsG-gd8fQT8BJhkBZj_AWMG-gZ9fQa14gAAAGMHYJkFmP8BAAEAAAAAAGIHlwu2oQX7BZkAAABiB6VUBPwF-waZAADtdAaZYQaZYQX7BfsGmQFgB_kGihAAAB7jXwWbAf9gBrH5UAf5BPwGmxDgEF8EnV8HmgD1agVhO18FnA"] }; }); var H1 = RA((p3, x1) => { x1.exports = () => u1(); }); var _3 = {}; OA(_3, { TextDecoder: () => q }); var { Buffer: rA } = globalThis, sA = rA && !rA.TYPED_ARRAY_SUPPORT, Y = sA ? rA : null, y = !!globalThis.HermesInternal, cA = !!globalThis.Deno, J = new Uint8Array(Uint16Array.of(258).buffer)[0] === 2, eA = A => A && (sA || `${A}`.includes("[native code]")); !sA && eA(() => { }) && (eA = () => !1); var F = eA(globalThis.TextEncoder) ? new TextEncoder : null, P = eA(globalThis.TextDecoder) ? new TextDecoder("utf-8", { ignoreBOM: !0 }) : null, N = (() => { if (P)
                try {
                    return new TextDecoder("latin1", { ignoreBOM: !0 });
                }
                catch { } return null; })(); function c2(A, B, e, Q) { let t = "", f = B; for (let n = e - 3; f < n; f += 4) {
                let E = A[f], _ = A[f + 1], w = A[f + 2], g = A[f + 3];
                t += Q[E], t += Q[_], t += Q[w], t += Q[g];
            } for (; f < e;)
                t += Q[A[f++]]; return t; } function i2(A, B, e, Q) { let t = "", f = B; for (let n = e - 15; f < n; f += 16) {
                let E = A[f], _ = A[f + 1], w = A[f + 2], g = A[f + 3], o = A[f + 4], s = A[f + 5], i = A[f + 6], c = A[f + 7], C = A[f + 8], r = A[f + 9], D = A[f + 10], I = A[f + 11], l = A[f + 12], j = A[f + 13], AA = A[f + 14], nA = A[f + 15];
                t += `${Q[E]}${Q[_]}${Q[w]}${Q[g]}${Q[o]}${Q[s]}${Q[i]}${Q[c]}${Q[C]}${Q[r]}${Q[D]}${Q[I]}${Q[l]}${Q[j]}${Q[AA]}${Q[nA]}`;
            } for (; f < e;)
                t += Q[A[f++]]; return t; } var XA = y ? i2 : c2; function zA(A, B, e, Q) { if (e - B > 3e4) {
                let t = [];
                for (let n = B; n < e;) {
                    let E = n + 500, _ = E > e ? e : E;
                    t.push(XA(A, n, _, Q)), n = _;
                }
                let f = t.join("");
                return t.length = 0, f;
            } return XA(A, B, e, Q); } function C2(A, B) { let e = A.length; if (e > 64) {
                let Q = A.charCodeAt.bind(A);
                for (let t = 0; t < e; t++)
                    B[t] = Q(t);
            }
            else
                for (let Q = 0; Q < e; Q++)
                    B[Q] = A.charCodeAt(Q); return B; } function D2(A, B) { let e = A.length; for (let Q = 0; Q < e; Q++)
                B[Q] = A.charCodeAt(Q); return B; } var iA = y ? C2 : D2; var CA = globalThis.Buffer; function a(A) { if (!(A && A instanceof Uint8Array))
                throw new TypeError("Expected an Uint8Array"); } var R = "Input is not a string"; function K(A, B) { switch (B) {
                case "uint8":
                    if (A.constructor !== Uint8Array)
                        throw new Error("Unexpected");
                    return A;
                case "arraybuffer":
                    if (A.byteLength !== A.buffer.byteLength)
                        throw new Error("Unexpected");
                    return A.buffer;
                case "buffer": return A.length <= 64 ? CA.from(A) : CA.from(A.buffer, A.byteOffset, A.byteLength);
            } throw new TypeError("Unexpected format"); } function mA(A, B) { switch (B) {
                case "uint8": return A.length <= 64 || A.byteOffset !== 0 || A.byteLength !== A.buffer.byteLength ? new Uint8Array(A) : new Uint8Array(A.buffer, A.byteOffset, A.byteLength);
                case "arraybuffer": return A.buffer.byteLength === A.byteLength ? A.buffer : A.buffer.slice(A.byteOffset, A.byteOffset + A.byteLength);
                case "buffer":
                    if (A.constructor !== CA)
                        throw new Error("Unexpected");
                    return A;
            } throw new TypeError("Unexpected format"); } var NA = globalThis.atob, KA = Uint8Array.prototype.toBase64, JA = 8192, I2 = KA && NA; function X(A) { let B = 0, e = A.length; if (e > 64) {
                let Q = (4 - (A.byteOffset & 3)) % 4;
                for (; B < Q; B++)
                    if (A[B] >= 128)
                        return B;
                let t = (A.byteLength - Q) / 4 | 0, f = new Uint32Array(A.buffer, A.byteOffset + Q, t), n = 0;
                for (let E = t - 3; !(n >= E); B += 16, n += 4) {
                    let _ = f[n], w = f[n + 1], g = f[n + 2], o = f[n + 3];
                    if (_ & 2155905152 || w & 2155905152 || g & 2155905152 || o & 2155905152)
                        break;
                }
                for (; n < t && !(f[n] & 2155905152); B += 4, n++)
                    ;
            } for (; B < e; B++)
                if (A[B] >= 128)
                    return B; return e; } function H(A, B = 0, e = A.length) { B |= 0, e |= 0; let Q = e - B; if (Q === 0)
                return ""; if (I2 && Q >= 256 && Q < 1e8 && A.toBase64 === KA && A.BYTES_PER_ELEMENT === 1) {
                let f = B === 0 && e === A.length ? A : A.subarray(B, e);
                return NA(f.toBase64());
            } if (Q > JA) {
                let f = "";
                for (let n = B; n < e;) {
                    let E = Math.min(e, n + JA);
                    f += String.fromCharCode.apply(String, A.subarray(n, E)), n = E;
                }
                return f;
            } let t = B === 0 && e === A.length ? A : A.subarray(B, e); return String.fromCharCode.apply(String, t); } var G = Y && J && !cA ? (A, B = A.length) => B > 32 ? Y.from(A.buffer, A.byteOffset, B * 2).ucs2Slice() : H(A, 0, B) : (A, B = A.length) => H(A, 0, B), z = Y ? A => A.byteLength >= 768 && !cA ? Y.from(A.buffer, A.byteOffset, A.byteLength).latin1Slice(0, A.byteLength) : P.decode(A) : N ? A => N.decode(A) : A => H(A instanceof Uint8Array ? A : new Uint8Array(A.buffer, A.byteOffset, A.byteLength)); var VA = A => iA(A, new Uint8Array(A.length)), P2 = y && F?.encodeInto, WA = P2 ? (A, B) => { let e = new Uint8Array(A.length + 4), Q = F.encodeInto(A, e); if (Q.read !== A.length || Q.written !== A.length)
                throw new SyntaxError(B); return e.subarray(0, A.length); } : Y ? (A, B) => { let e = Y.from(A, "utf8"); if (e.length !== A.length)
                throw new SyntaxError(B); return new Uint8Array(e.buffer, e.byteOffset, e.byteLength); } : (A, B) => { let e = F.encode(A); if (e.length !== A.length)
                throw new SyntaxError(B); return e; }; function ZA(A) { if (Object.keys(A).length > 0)
                throw new TypeError("Unexpected extra options"); } var I3 = Object.getPrototypeOf(Uint8Array); var lA = {}; OA(lA, { E_CHAR: () => m, E_LAST: () => DA, E_LENGTH: () => Q1, E_PADDING: () => e1, fromBase64: () => PA, toBase64: () => IA }); var qA = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"], $A = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"], A1 = {}, B1 = {}, m = "Invalid character in base64 input", e1 = "Invalid base64 padding", Q1 = "Invalid base64 length", DA = "Invalid last chunk"; function IA(A, B, e) { let Q = A.length / 3 | 0, t = Q * 3, f = "", n = 0, E = B ? $A : qA, _ = B ? B1 : A1; if (!_.pairs)
                if (_.pairs = [], P) {
                    _.codepairs = new Uint16Array(64 * 64);
                    let c = _.codepairs, C = new Uint8Array(c.buffer, c.byteOffset, c.byteLength);
                    for (let r = 0; r < 64; r++) {
                        let D = E[r].charCodeAt(0);
                        for (let I = 0; I < 64; I++)
                            C[r << 7 | I << 1] = C[I << 7 | (r << 1) + 1] = D;
                    }
                }
                else {
                    let c = _.pairs;
                    for (let C = 0; C < 64; C++)
                        for (let r = 0; r < 64; r++)
                            c.push(`${E[C]}${E[r]}`);
                } let { pairs: w, codepairs: g } = _; if (P) {
                let c = new Uint16Array(Q * 2), C = 0;
                for (let r = A.length - 11; n < r; n += 12, C += 8) {
                    let D = A[n], I = A[n + 1], l = A[n + 2], j = A[n + 3], AA = A[n + 4], nA = A[n + 5], Q2 = A[n + 6], pA = A[n + 7], t2 = A[n + 8], f2 = A[n + 9], LA = A[n + 10], E2 = A[n + 11];
                    c[C] = g[D << 4 | I >> 4], c[C + 1] = g[(I & 15) << 8 | l], c[C + 2] = g[j << 4 | AA >> 4], c[C + 3] = g[(AA & 15) << 8 | nA], c[C + 4] = g[Q2 << 4 | pA >> 4], c[C + 5] = g[(pA & 15) << 8 | t2], c[C + 6] = g[f2 << 4 | LA >> 4], c[C + 7] = g[(LA & 15) << 8 | E2];
                }
                for (let r = A.length - 2; n < r; n += 3, C += 2) {
                    let D = A[n], I = A[n + 1], l = A[n + 2];
                    c[C] = g[D << 4 | I >> 4], c[C + 1] = g[(I & 15) << 8 | l];
                }
                f = z(c);
            }
            else
                for (; n < t; n += 3) {
                    let c = A[n], C = A[n + 1], r = A[n + 2];
                    f += w[c << 4 | C >> 4], f += w[(C & 15) << 8 | r];
                } let o = 0, s = 2, i = A.length; for (; n < i; n++) {
                let c = A[n];
                f += E[o | c >> s], s === 6 && (s = 0, f += E[c & 63]), o = c << 6 - s & 63, s += 2;
            } return s !== 2 && (f += E[o]), e && (f += ["", "==", "="][i - t]), f; } var l2 = F ? 128 : 65536; function PA(A, B) { let e = A.length; for (; A[e - 1] === "=";)
                e--; let Q = A.length - e, t = e % 4, f = e - t; if (t === 1)
                throw new SyntaxError(Q1); if (Q > 3 || Q !== 0 && A.length % 4 !== 0)
                throw new SyntaxError(e1); let n = B ? $A : qA, E = B ? B1 : A1; E.fromMap || (E.fromMap = new Int8Array(l2).fill(-1), n.forEach((c, C) => E.fromMap[c.charCodeAt(0)] = C)); let _ = E.fromMap, w = new Uint8Array(Math.floor(e * 3 / 4)), g = 0, o = 0; if (F) {
                let c = WA(A, m);
                for (; o < f; o += 4) {
                    let C = c[o], r = c[o + 1], D = c[o + 2], I = c[o + 3], l = _[C] << 18 | _[r] << 12 | _[D] << 6 | _[I];
                    if (l < 0)
                        throw new SyntaxError(m);
                    w[g] = l >> 16, w[g + 1] = l >> 8 & 255, w[g + 2] = l & 255, g += 3;
                }
            }
            else
                for (; o < f; o += 4) {
                    let c = A.charCodeAt(o), C = A.charCodeAt(o + 1), r = A.charCodeAt(o + 2), D = A.charCodeAt(o + 3), I = _[c] << 18 | _[C] << 12 | _[r] << 6 | _[D];
                    if (I < 0)
                        throw new SyntaxError(m);
                    w[g] = I >> 16, w[g + 1] = I >> 8 & 255, w[g + 2] = I & 255, g += 3;
                } if (t < 2)
                return w; let s = _[A.charCodeAt(o++)] << 6 | _[A.charCodeAt(o++)]; if (s < 0)
                throw new SyntaxError(m); if (w[g++] = s >> 4, t < 3) {
                if (s & 15)
                    throw new SyntaxError(DA);
                return w;
            } let i = _[A.charCodeAt(o++)]; if (i < 0)
                throw new SyntaxError(m); if (w[g++] = s << 4 & 255 | i >> 2, i & 3)
                throw new SyntaxError(DA); return w; } var { Buffer: O, atob: g1, btoa: n1 } = globalThis, _1 = O && !O.TYPED_ARRAY_SUPPORT, { toBase64: t1 } = Uint8Array.prototype, { E_CHAR: V, E_PADDING: Z, E_LENGTH: u2, E_LAST: x2 } = lA, H2 = n1 && y, h2 = g1 && y, v2 = A => A.constructor === O && O.isBuffer(A), a2 = A => v2(A) ? A : O.from(A.buffer, A.byteOffset, A.byteLength); function f1(A, B) { if (B)
                return A; let e = A.indexOf("=", A.length - 3); return e === -1 ? A : A.slice(0, e); } function E1(A, B) { return B && A.length % 4 !== 0 ? A + "=".repeat(4 - A.length % 4) : A; } var M2 = A => t1 && A.toBase64 === t1; function F2(A, { padding: B = !0 } = {}) { return a(A), M2(A) ? B ? A.toBase64() : A.toBase64({ omitPadding: !B }) : _1 ? f1(a2(A).base64Slice(0, A.byteLength), B) : H2 ? f1(n1(H(A)), B) : IA(A, !1, B); } function r1(A, B) { if (!B)
                return o1(A, !0, !1, "uint8", null); let { format: e = "uint8", padding: Q = !1, ...t } = B; return o1(A, !0, Q, e, t); } function o1(A, B, e, Q, t) { if (typeof A != "string")
                throw new TypeError(R); t !== null && ZA(t); let f = e === "both" ? A.endsWith("=") : void 0; if (e === !0 || f === !0) {
                if (A.length % 4 !== 0)
                    throw new SyntaxError(Z);
                if (A[A.length - 3] === "=")
                    throw new SyntaxError(Z);
            }
            else if (e === !1 || f === !1) {
                if (A.length % 4 === 1)
                    throw new SyntaxError(u2);
                if (e === !1 && A.endsWith("="))
                    throw new SyntaxError("Did not expect padding in base64 input");
            }
            else
                throw new TypeError("Invalid padding option"); return W(A, B, e, Q); } var b2 = /[\t\n\f\r ]/; function w1(A, B) { let e = A.indexOf("=", A.length - 3), Q = e >= 0 ? A.length - e : 0, t = A.length - Q, f = t % 4, n = B.length - (t - f) / 4 * 3; return f === 0 && n === 0 || f === 2 && n === 1 || f === 3 && n === 2; } var W; Uint8Array.fromBase64 ? W = (A, B, e, Q) => { let t = B ? "base64url" : "base64", f; if (e === !0)
                f = Uint8Array.fromBase64(A, { alphabet: t, lastChunkHandling: "strict" });
            else
                try {
                    let n = A.length % 4 > 0 ? `${A}${"=".repeat(4 - A.length % 4)}` : A;
                    f = Uint8Array.fromBase64(n, { alphabet: t, lastChunkHandling: "strict" });
                }
                catch (n) {
                    throw b2.test(A) ? new SyntaxError(V) : n;
                } if (!w1(A, f))
                throw new SyntaxError(V); return K(f, Q); } : _1 ? W = (A, B, e, Q) => { let t = O.byteLength(A, "base64"), f = O.allocUnsafeSlow(t); if (f.base64Write(A) !== t)
                throw new SyntaxError(Z); let n = B ? f.base64urlSlice(0, f.length) : f.base64Slice(0, f.length); if (A !== n) {
                if (e === !B)
                    throw new SyntaxError(Z);
                if (E1(A, !0) !== E1(n, B))
                    throw new SyntaxError(Z);
            } return mA(f, Q); } : h2 ? W = (A, B, e, Q) => { let t; if (B) {
                if (/[\t\n\f\r +/]/.test(A))
                    throw new SyntaxError(V);
                A = A.replaceAll("-", "+").replaceAll("_", "/");
            } try {
                t = VA(g1(A));
            }
            catch {
                throw new SyntaxError(V);
            } if (!B && !w1(A, t))
                throw new SyntaxError(V); if (t.length % 3 !== 0) {
                let f = F2(t.subarray(-(t.length % 3))), n = A.length % 4 === 0 ? A.slice(-4) : A.slice(-(A.length % 4)).padEnd(4, "=");
                if (f !== n)
                    throw new SyntaxError(x2);
            } return K(t, Q); } : W = (A, B, e, Q) => K(PA(A, B), Q); var C1 = "Input is not well-formed utf16", uA = String.prototype.isWellFormed, xA = String.prototype.toWellFormed, s1 = 65533; var c1 = A => new Uint16Array(A.buffer, A.byteOffset, A.byteLength / 2); var U2 = P ? new TextDecoder("utf-16le", { ignoreBOM: !0, fatal: !0 }) : null, G2 = P ? new TextDecoder("utf-16le", { ignoreBOM: !0 }) : null, k2 = P ? new TextDecoder("utf-16be", { ignoreBOM: !0, fatal: !0 }) : null, y2 = P ? new TextDecoder("utf-16be", { ignoreBOM: !0 }) : null; function D1(A, B, e) { if (e === "uint16") {
                if (!(A instanceof Uint16Array))
                    throw new TypeError("Expected an Uint16Array");
            }
            else if (e === "uint8-le" || e === "uint8-be") {
                if (a(A), A.byteLength % 2 !== 0)
                    throw new TypeError("Expected even number of bytes");
            }
            else
                throw new TypeError("Unknown format"); return (e === "uint8-le" || e === "uint16" && J ? B ? G2 : U2 : B ? y2 : k2).decode(A); } function I1(A, B, e) { let Q; switch (e) {
                case "uint16":
                    if (!(A instanceof Uint16Array))
                        throw new TypeError("Expected an Uint16Array");
                    Q = A;
                    break;
                case "uint8-le":
                    if (a(A), A.byteLength % 2 !== 0)
                        throw new TypeError("Expected even number of bytes");
                    Q = i1(A, !0);
                    break;
                case "uint8-be":
                    if (a(A), A.byteLength % 2 !== 0)
                        throw new TypeError("Expected even number of bytes");
                    Q = i1(A, !1);
                    break;
                default: throw new TypeError("Unknown format");
            } let t = T2(Q, B, !B && uA || B && xA); if (!B && uA && !uA.call(t))
                throw new TypeError(C1); return B && xA ? xA.call(t) : t; } function i1(A, B) { return c1(B === J ? A.byteOffset % 2 === 0 ? A : Uint8Array.from(A) : p2(Uint8Array.from(A))); } var T2 = (A, B = !1, e = !1) => { if (e || Y2(A))
                return G(A); if (!B)
                throw new TypeError(C1); return G(L2(Uint16Array.from(A))); }; function p2(A) { let B = 0; for (let e = A.length - 3; B < e; B += 4) {
                let Q = A[B], t = A[B + 1], f = A[B + 2], n = A[B + 3];
                A[B] = t, A[B + 1] = Q, A[B + 2] = n, A[B + 3] = f;
            } for (let e = A.length - 1; B < e; B += 2) {
                let Q = A[B], t = A[B + 1];
                A[B] = t, A[B + 1] = Q;
            } return A; } function L2(A) { let B = A.length; for (let e = 0; e < B; e++) {
                let Q = A[e];
                if (Q >= 55296 && Q < 57344)
                    if (Q > 56319 || e + 1 >= B)
                        A[e] = s1;
                    else {
                        let t = A[e + 1];
                        t < 56320 || t >= 57344 ? A[e] = s1 : e++;
                    }
            } return A; } function Y2(A) { let B = A.length, e = 0, Q = 2147516416, t = 55296, f = 57344; if (B > 32 && A.byteOffset % 4 === 0) {
                let n = A.byteLength / 4 | 0, E = new Uint32Array(A.buffer, A.byteOffset, n);
                for (let _ = n - 3; !(e >= _); e += 4) {
                    let w = E[e], g = E[e + 1], o = E[e + 2], s = E[e + 3];
                    if (w & Q || g & Q || o & Q || s & Q)
                        break;
                }
                for (; e < n && !(E[e] & Q); e++)
                    ;
                e *= 2;
            } for (let n = B - 3; !(e >= n); e += 4) {
                let E = A[e], _ = A[e + 1], w = A[e + 2], g = A[e + 3];
                if (E >= t && E < f || _ >= t && _ < f || w >= t && w < f || g >= t && g < f)
                    break;
            } for (; e < B; e++) {
                let n = A[e];
                if (n >= t && n < f) {
                    if (n >= 56320 || e + 1 >= B)
                        return !1;
                    e++;
                    let E = A[e];
                    if (E < 56320 || E >= f)
                        return !1;
                }
            } return !0; } function R2() { if (!P)
                return !1; try {
                let A = new TextDecoder("utf-16le").decode(Uint8Array.of(1, 2, 3, 216)), B = new TextDecoder("utf-16be").decode(Uint8Array.of(2, 1, 216, 3));
                return A === B && A === "\u0201\uFFFD";
            }
            catch { } return !1; } var P1 = R2() ? D1 : I1; var QA = (A, B = "uint16") => P1(A, !1, B), l1 = (A, B = "uint16") => P1(A, !0, B); var v1 = r2(H1(), 1), HA = { jis0208: 11104, jis0212: 7211, "euc-kr": 23750, gb18030: 23940, big5: 19782 }, d, h1 = new Map; function S2(A) { let B = r1(A), e = B.length, Q = e >> 1, t = new Uint8Array(e), f = -1, n = 0; for (let E = 0, _ = 0; E < e; E += 2, _++)
                f = f + B[_] + 1 & 255, n = n + B[Q + _] & 255, t[E] = f, t[E + 1] = n; return t; } function hA(A, B, e) { let Q = 0; for (let t = 0; t < B.length; t++) {
                let f = B[t];
                if (typeof f == "number")
                    if (f === 0)
                        e += B[++t];
                    else {
                        f < 0 ? (Q -= f, f = 1) : Q += B[++t];
                        for (let n = 0; n < f; n++, e++, Q++)
                            if (Q <= 65535)
                                A[e] = Q;
                            else {
                                let E = String.fromCodePoint(Q);
                                A[e] = E.charCodeAt(0) << 16 | E.charCodeAt(1);
                            }
                    }
                else if (f[0] === "$" && Object.hasOwn(d, f))
                    e = hA(A, d[f], e);
                else {
                    let n;
                    for (let E of QA(S2(f), "uint8-le"))
                        n = E, A[e++] = E.length === 1 ? E.charCodeAt(0) : E.charCodeAt(0) << 16 | E.charCodeAt(1);
                    Q = n.codePointAt(0) + 1;
                }
            } return e; } function b(A) { let B = h1.get(A); if (B)
                return B; if (d || (d = (0, v1.default)()), !Object.hasOwn(d, A))
                throw new Error("Unknown encoding"); if (!d[A])
                throw new Error("Table already used (likely incorrect bundler dedupe)"); let e; if (A.endsWith("-ranges")) {
                e = [];
                let Q = 0, t = 0, f = d[A];
                for (; f.length > 0;)
                    e.push([Q += f.shift(), t += f.shift()]);
            }
            else if (A.endsWith("-katakana")) {
                let Q = -1;
                e = new Uint16Array(d[A].map(t => Q += t + 1));
            }
            else if (A === "big5")
                e = new Uint32Array(HA[A]), hA(e, d[A], 0), e[1133] = 13239044, e[1135] = 13239052, e[1164] = 15336196, e[1166] = 15336204;
            else {
                if (!Object.hasOwn(HA, A))
                    throw new Error("Unknown encoding");
                e = new Uint16Array(HA[A]), hA(e, d[A], 0);
            } return d[A] = null, h1.set(A, e), e; } var M1 = "Input is not well-formed for this encoding", tA = { "euc-kr": A => { let B = b("euc-kr"), e = 0, Q = 0, t, f = E => { if (E < 65 || E > 254)
                    e = 0, t[Q++] = A(), E < 128 && (t[Q++] = E);
                else {
                    let _ = B[(e - 129) * 190 + E - 65];
                    e = 0, _ ? t[Q++] = _ : (t[Q++] = A(), E < 128 && (t[Q++] = E));
                } }; return { decode: (E, _, w, g) => { let o = _; if (t = new Uint16Array(w - _ + (e ? 1 : 0)), Q = 0, !e)
                        for (let i = w - 1; o < i;) {
                            let c = E[o];
                            if (c < 128)
                                t[Q++] = c, o++;
                            else {
                                if (c === 128 || c === 255)
                                    break;
                                let C = E[o + 1];
                                if (C < 65 || C === 255)
                                    break;
                                let r = B[(c - 129) * 190 + C - 65];
                                if (!r)
                                    break;
                                t[Q++] = r, o += 2;
                            }
                        } for (e && o < w && f(E[o++]); o < w;) {
                        let i = E[o++];
                        i < 128 ? t[Q++] = i : i === 128 || i === 255 ? t[Q++] = A() : (e = i, o < w && f(E[o++]));
                    } e && !g && (e = 0, t[Q++] = A()); let s = G(t, Q); return t = null, s; }, isAscii: () => e === 0 }; }, "euc-jp": A => { let B = b("jis0208"), e = b("jis0212"), Q = !1, t = 0, f = 0, n, E = w => { if (t === 142 && w >= 161 && w <= 223)
                    t = 0, n[f++] = 65216 + w;
                else if (t === 143 && w >= 161 && w <= 254)
                    Q = !0, t = w;
                else {
                    let g;
                    t >= 161 && t <= 254 && w >= 161 && w <= 254 && (g = (Q ? e : B)[(t - 161) * 94 + w - 161]), t = 0, Q = !1, g ? n[f++] = g : (n[f++] = A(), w < 128 && (n[f++] = w));
                } }; return { decode: (w, g, o, s) => { let i = g; if (n = new Uint16Array(o - g + (t ? 1 : 0)), f = 0, !t)
                        for (let C = o - 1; i < C;) {
                            let r = w[i];
                            if (r < 128)
                                n[f++] = r, i++;
                            else {
                                let D = w[i + 1];
                                if (r === 142 && D >= 161 && D <= 223)
                                    n[f++] = 65216 + D, i += 2;
                                else {
                                    if (r < 161 || r === 255 || D < 161 || D === 255)
                                        break;
                                    let I = B[(r - 161) * 94 + D - 161];
                                    if (!I)
                                        break;
                                    n[f++] = I, i += 2;
                                }
                            }
                        } for (t && i < o && E(w[i++]), t && i < o && E(w[i++]); i < o;) {
                        let C = w[i++];
                        C < 128 ? n[f++] = C : C < 161 && C !== 142 && C !== 143 || C === 255 ? n[f++] = A() : (t = C, i < o && E(w[i++]), t && i < o && E(w[i++]));
                    } t && !s && (t = 0, Q = !1, n[f++] = A()); let c = G(n, f); return n = null, c; }, isAscii: () => t === 0 }; }, "iso-2022-jp": A => { let B = b("jis0208"), e = 1, Q = 1, t = 0, f = !1, n = (w, g) => { if (e < 5 && g === 27) {
                    e = 6;
                    return;
                } switch (e) {
                    case 1:
                    case 2:
                        if (f = !1, e === 2) {
                            if (g === 92)
                                return 165;
                            if (g === 126)
                                return 8254;
                        }
                        return g <= 127 && g !== 14 && g !== 15 ? g : A();
                    case 3: return f = !1, g >= 33 && g <= 95 ? 65344 + g : A();
                    case 4:
                        if (f = !1, g < 33 || g > 126)
                            return A();
                        t = g, e = 5;
                        return;
                    case 5:
                        if (f = !1, g === 27)
                            return e = 6, A();
                        if (e = 4, g >= 33 && g <= 126) {
                            let o = B[(t - 33) * 94 + g - 33];
                            if (o)
                                return o;
                        }
                        return A();
                    case 6:
                        if (g === 36 || g === 40) {
                            t = g, e = 7;
                            return;
                        }
                        return f = !1, e = Q, w.push(g), A();
                    case 7: {
                        let o = t;
                        t = 0;
                        let s;
                        if (o === 40 ? g === 66 ? s = 1 : g === 74 ? s = 2 : g === 73 && (s = 3) : o === 36 && (g === 64 || g === 66) && (s = 4), s) {
                            e = Q = s;
                            let i = f;
                            return f = !0, i ? A() : void 0;
                        }
                        return f = !1, e = Q, w.push(g, o), A();
                    }
                } }, E = w => { if (e < 5)
                    return null; switch (f = !1, e) {
                    case 5: return e = 4, A();
                    case 6: return e = Q, A();
                    case 7: return e = Q, w.push(t), t = 0, A();
                } }; return { decode: (w, g, o, s) => { let i = new Uint16Array(o - g + 2), c = 0, C = g, r = []; for (; C < o || r.length > 0;) {
                        let D = n(r, r.length > 0 ? r.pop() : w[C++]);
                        D !== void 0 && (i[c++] = D);
                    } if (!s)
                        for (; C <= o || r.length > 0;)
                            if (C < o || r.length > 0) {
                                let D = n(r, r.length > 0 ? r.pop() : w[C++]);
                                D !== void 0 && (i[c++] = D);
                            }
                            else {
                                let D = E(r);
                                if (D === null)
                                    break;
                                i[c++] = D;
                            } return s || (e = Q = 1, t = 0, f = !1), G(i, c); }, isAscii: () => !1 }; }, shift_jis: A => { let B = b("jis0208"), e = 0, Q = 0, t, f = E => { let _ = e; if (e = 0, E >= 64 && E <= 252 && E !== 127) {
                    let w = (_ - (_ < 160 ? 129 : 193)) * 188 + E - (E < 127 ? 64 : 65);
                    if (w >= 8836 && w <= 10715) {
                        t[Q++] = 48508 + w;
                        return;
                    }
                    let g = B[w];
                    if (g) {
                        t[Q++] = g;
                        return;
                    }
                } t[Q++] = A(), E < 128 && (t[Q++] = E); }; return { decode: (E, _, w, g) => { t = new Uint16Array(w - _ + (e ? 1 : 0)), Q = 0; let o = _; if (!e)
                        for (let i = w - 1; o < i;) {
                            let c = E[o];
                            if (c <= 128)
                                t[Q++] = c, o++;
                            else if (c >= 161 && c <= 223)
                                t[Q++] = 65216 + c, o++;
                            else {
                                if (c === 160 || c > 252)
                                    break;
                                let C = E[o + 1];
                                if (C < 64 || C > 252 || C === 127)
                                    break;
                                let r = (c - (c < 160 ? 129 : 193)) * 188 + C - (C < 127 ? 64 : 65);
                                if (r >= 8836 && r <= 10715)
                                    t[Q++] = 48508 + r, o += 2;
                                else {
                                    let D = B[r];
                                    if (!D)
                                        break;
                                    t[Q++] = D, o += 2;
                                }
                            }
                        } for (e && o < w && f(E[o++]); o < w;) {
                        let i = E[o++];
                        i <= 128 ? t[Q++] = i : i >= 161 && i <= 223 ? t[Q++] = 65216 + i : i === 160 || i > 252 ? t[Q++] = A() : (e = i, o < w && f(E[o++]));
                    } e && !g && (e = 0, t[Q++] = A()); let s = G(t, Q); return t = null, s; }, isAscii: () => e === 0 }; }, gbk: A => tA.gb18030(A), gb18030: A => { let B = b("gb18030"), e = b("gb18030-ranges"), Q = 0, t = 0, f = 0, n = _ => { if (_ > 39419 && _ < 189e3 || _ > 1237575)
                    return; if (_ === 7457)
                    return 59335; let w = 0, g = 0; for (let [o, s] of e) {
                    if (o > _)
                        break;
                    w = o, g = s;
                } return g + _ - w; }; return { decode: (_, w, g, o) => { let s = new Uint16Array(g - w + (Q ? 3 : 0)), i = 0, c = w, C = []; if (Q === 0)
                        for (let r = g - 1; c < r;) {
                            let D = _[c];
                            if (D < 128)
                                s[i++] = D, c++;
                            else if (D === 128)
                                s[i++] = 8364, c++;
                            else {
                                if (D === 255)
                                    break;
                                let I = _[c + 1], l;
                                if (I < 127) {
                                    if (I < 64)
                                        break;
                                    l = B[(D - 129) * 190 + I - 64];
                                }
                                else {
                                    if (I === 255 || I === 127)
                                        break;
                                    l = B[(D - 129) * 190 + I - 65];
                                }
                                if (!l)
                                    break;
                                s[i++] = l, c += 2;
                            }
                        } for (; c < g || C.length > 0;) {
                        let r = C.length > 0 ? C.pop() : _[c++];
                        if (Q)
                            if (t)
                                if (f)
                                    if (r <= 57 && r >= 48) {
                                        let D = n((Q - 129) * 12600 + (t - 48) * 1260 + (f - 129) * 10 + r - 48);
                                        if (Q = t = f = 0, D === void 0)
                                            s[i++] = A();
                                        else if (D <= 65535)
                                            s[i++] = D;
                                        else {
                                            let I = D - 65536;
                                            s[i++] = 55296 | I >> 10, s[i++] = 56320 | I & 1023;
                                        }
                                    }
                                    else
                                        C.push(r, f, t), Q = t = f = 0, s[i++] = A();
                                else
                                    r >= 129 && r <= 254 ? f = r : (C.push(r, t), Q = t = 0, s[i++] = A());
                            else if (r <= 57 && r >= 48)
                                t = r;
                            else {
                                let D;
                                r >= 64 && r <= 254 && r !== 127 && (D = B[(Q - 129) * 190 + r - (r < 127 ? 64 : 65)]), Q = 0, D ? s[i++] = D : (s[i++] = A(), r < 128 && (s[i++] = r));
                            }
                        else
                            r < 128 ? s[i++] = r : r === 128 ? s[i++] = 8364 : r === 255 ? s[i++] = A() : Q = r;
                    } return Q && !o && (Q = t = f = 0, s[i++] = A()), G(s, i); }, isAscii: () => Q === 0 }; }, big5: A => { let B = b("big5"), e = 0, Q = 0, t, f = E => { if (E < 64 || E > 126 && E < 161 || E === 255)
                    e = 0, t[Q++] = A(), E < 128 && (t[Q++] = E);
                else {
                    let _ = B[(e - 129) * 157 + E - (E < 127 ? 64 : 98)];
                    e = 0, _ > 65536 ? (t[Q++] = _ >> 16, t[Q++] = _ & 65535) : _ ? t[Q++] = _ : (t[Q++] = A(), E < 128 && (t[Q++] = E));
                } }; return { decode: (E, _, w, g) => { let o = _; if (t = new Uint16Array(w - _ + (e ? 1 : 0)), Q = 0, !e)
                        for (let i = w - 1; o < i;) {
                            let c = E[o];
                            if (c < 128)
                                t[Q++] = c, o++;
                            else {
                                if (c === 128 || c === 255)
                                    break;
                                let C = E[o + 1];
                                if (C < 64 || C > 126 && C < 161 || C === 255)
                                    break;
                                let r = B[(c - 129) * 157 + C - (C < 127 ? 64 : 98)];
                                if (r > 65536)
                                    t[Q++] = r >> 16, t[Q++] = r & 65535;
                                else {
                                    if (!r)
                                        break;
                                    t[Q++] = r;
                                }
                                o += 2;
                            }
                        } for (e && o < w && f(E[o++]); o < w;) {
                        let i = E[o++];
                        i < 128 ? t[Q++] = i : i === 128 || i === 255 ? t[Q++] = A() : (e = i, o < w && f(E[o++]));
                    } e && !g && (e = 0, t[Q++] = A()); let s = G(t, Q); return t = null, s; }, isAscii: () => e === 0 }; } }, F1 = A => A !== "iso-2022-jp"; function b1(A, B = !1) { if (typeof B != "boolean")
                throw new TypeError("loose option should be boolean"); if (!Object.hasOwn(tA, A))
                throw new RangeError("Unsupported encoding"); let e, Q = F1(A), t, f = B ? () => 65533 : () => { throw t || (e = null), new TypeError(M1); }; return (n, E = !1) => { let _ = ""; if (Q && (!e || e.isAscii?.())) {
                let w = X(n);
                if (w === n.length)
                    return z(n);
                _ = H(n, 0, w);
            } return t = E, e || (e = tA[A](f)), _ + e.decode(n, _.length, n.length, E); }; } var a1 = new Map, j2 = [[148, 236], [149, 237], [150, 243]], X2 = [[30, 89], [38, 97], [43, 102], [44, 103], [50, 109], [67, 126], [84, 144], [100, 160]], MA = { __proto__: null, big5: A => (A / 157 | 0) + 129 << 8 | (A % 157 < 63 ? 64 : 98) + A % 157, shift_jis: A => { let B = A / 188 | 0, e = A % 188; return B + (B < 31 ? 129 : 193) << 8 | (e < 63 ? 64 : 65) + e; }, "iso-2022-jp": A => (A / 94 | 0) + 33 << 8 | A % 94 + 33, "euc-jp": A => (A / 94 | 0) + 161 << 8 | A % 94 + 161, "euc-kr": A => (A / 190 | 0) + 129 << 8 | A % 190 + 65, gb18030: A => (A / 190 | 0) + 129 << 8 | (A % 190 < 63 ? 64 : 65) + A % 190 }; MA.gbk = MA.gb18030; function z2(A, B, e) { let Q = a1.get(A); if (Q)
                return Q; let t = A, f = A === "shift_jis"; A === "iso-2022-jp" && (t = "jis0208"), A === "gbk" && (t = "gb18030"), (A === "euc-jp" || f) && (t = "jis0208"); let E = b(t), _ = new Uint16Array(B), w = MA[A] || (g => g + 1); for (let g = 0; g < E.length; g++) {
                let o = E[g];
                if (o) {
                    if (A === "big5") {
                        if (g < 5024 || _[o] && o !== 9552 && o !== 9566 && o !== 9569 && o !== 9578 && o !== 21313 && o !== 21317)
                            continue;
                    }
                    else if (f && g >= 8272 && g <= 8835 || _[o])
                        continue;
                    if (o > 65535) {
                        let s = String.fromCharCode(o >> 16, o & 65535);
                        _[s.codePointAt(0)] = w(g);
                    }
                    else
                        _[o] = w(g);
                }
            } if (e)
                for (let g = 0; g < 128; g++)
                    _[g] = g; if (f || A === "euc-jp") {
                f && (_[128] = 128);
                let g = f ? 65216 : 28864;
                for (let o = 65377; o <= 65439; o++)
                    _[o] = o - g;
                _[8722] = _[65293], _[165] = 92, _[8254] = 126;
            }
            else if (t === "gb18030") {
                A === "gbk" && (_[8364] = 128);
                for (let g = 59277; g <= 59283; g++)
                    _[g] = g - 16564;
                for (let [g, o] of j2)
                    _[59136 | g] = 42496 | o;
                for (let [g, o] of X2)
                    _[59392 | g] = 65024 | o;
            } return a1.set(A, _), _; } var m2 = /[^\x00-\xFF]/, vA, aA; function FA(A, B) { if (!Object.hasOwn(tA, A))
                throw new RangeError("Unsupported encoding"); let e = A === "big5" ? 194727 : 65536, Q = A === "iso-2022-jp", t = A === "gb18030", f = F1(A), n = Q ? 5 : t ? 4 : 2, E = Q ? 3 : 0, _ = z2(A, e, f); return t && !vA && (vA = b("gb18030-ranges")), Q && !aA && (aA = b("iso-2022-jp-katakana")), w => { if (typeof w != "string")
                throw new TypeError(R); if (f && F && !m2.test(w)) {
                let c = F.encode(w);
                if (c.length === w.length)
                    return c;
            } let g = w.length, o = new Uint8Array(g * n + E), s = 0; if (f)
                for (; s < g;) {
                    let c = w.charCodeAt(s);
                    if (c >= 128)
                        break;
                    o[s++] = c;
                } let i = c => { if (B)
                return B(c, o, s); throw new TypeError(M1); }; if (!_ || _.length < e)
                throw new Error("Unreachable"); if (Q) {
                let c = 0, C = () => { c = 0, o[s++] = 27, o[s++] = 40, o[s++] = 66; };
                for (let r = 0; r < g; r++) {
                    let D = w.charCodeAt(r);
                    if (D >= 55296 && D < 57344)
                        if (c === 2 && C(), D >= 56320 || r + 1 === g)
                            s += i(D);
                        else {
                            let I = w.charCodeAt(r + 1);
                            I < 56320 || I >= 57344 ? s += i(D) : (r++, s += i(65536 + (I & 1023 | (D & 1023) << 10)));
                        }
                    else if (D < 128)
                        (c === 2 || c === 1 && (D === 92 || D === 126)) && C(), D === 14 || D === 15 || D === 27 ? s += i(65533) : o[s++] = D;
                    else if (D === 165 || D === 8254)
                        c !== 1 && (c = 1, o[s++] = 27, o[s++] = 40, o[s++] = 74), o[s++] = D === 165 ? 92 : 126;
                    else {
                        D === 8722 && (D = 65293), D >= 65377 && D <= 65439 && (D = aA[D - 65377]);
                        let I = _[D];
                        I ? (c !== 2 && (c = 2, o[s++] = 27, o[s++] = 36, o[s++] = 66), o[s++] = I >> 8, o[s++] = I & 255) : (c === 2 && C(), s += i(D));
                    }
                }
                c && C();
            }
            else if (t) {
                let c = C => { let r = 0, D = 0; for (let [l, j] of vA) {
                    if (j > C)
                        break;
                    r = l, D = j;
                } let I = C === 59335 ? 7457 : r + C - D; o[s++] = 129 + (I / 12600 | 0), I %= 12600, o[s++] = 48 + (I / 1260 | 0), I %= 1260, o[s++] = 129 + (I / 10 | 0), o[s++] = 48 + I % 10; };
                for (let C = s; C < g; C++) {
                    let r = w.charCodeAt(C);
                    if (r >= 55296 && r < 57344)
                        if (r >= 56320 || C + 1 === g)
                            s += i(r);
                        else {
                            let D = w.charCodeAt(C + 1);
                            D < 56320 || D >= 57344 ? s += i(r) : (C++, c(65536 + (D & 1023 | (r & 1023) << 10)));
                        }
                    else {
                        let D = _[r];
                        D & 65280 ? (o[s++] = D >> 8, o[s++] = D & 255) : D || r === 0 ? o[s++] = D : r === 58853 ? s += i(r) : c(r);
                    }
                }
            }
            else {
                let c = A === "big5" ? C => { let r = _[C]; r & 65280 ? (o[s++] = r >> 8, o[s++] = r & 255) : r || C === 0 ? o[s++] = r : s += i(C); } : C => { s += i(C); };
                for (let C = s; C < g; C++) {
                    let r = w.charCodeAt(C);
                    if (r >= 55296 && r < 57344)
                        if (r >= 56320 || C + 1 === g)
                            s += i(r);
                        else {
                            let D = w.charCodeAt(C + 1);
                            D < 56320 || D >= 57344 ? s += i(r) : (C++, c(65536 + (D & 1023 | (r & 1023) << 10)));
                        }
                    else {
                        let D = _[r];
                        D & 65280 ? (o[s++] = D >> 8, o[s++] = D & 255) : D || r === 0 ? o[s++] = D : s += i(r);
                    }
                }
            } return s === o.length ? o : o.slice(0, s); }; } function d1(A, B = !1) { let e = b1(A, B), Q = !1; return (t, f = !1) => (a(t), !Q && t.byteLength === 0 ? "" : (Q = f, e(t, f))); } var x = "Input is not well-formed utf8", h = 65533, J2 = y, { decodeURIComponent: U1, escape: G1 } = globalThis; function fA(A, B) { let e = H(A, 0, X(A)); if (e.length === A.length)
                return e; if (J2 && G1 && U1) {
                let Q = G1(H(A, e.length, A.length));
                try {
                    return e + U1(Q);
                }
                catch {
                    if (!B)
                        throw new TypeError(x);
                }
            } return e + N2(A, B, e.length); } function N2(A, B, e = 0) { e |= 0; let Q = A.length, t = "", f = 512, n = Math.min(Q - e, f + 1), E = new Array(n).fill(0), _ = 0; for (let w = e; w < Q; w++) {
                _ >= f && (E.length = _, t += String.fromCharCode.apply(String, E), E.length <= f && E.push(0), _ = 0);
                let g = A[w];
                if (g < 128)
                    E[_++] = g;
                else if (g < 194) {
                    if (!B)
                        throw new TypeError(x);
                    E[_++] = h;
                }
                else if (g < 224) {
                    if (w + 1 >= Q) {
                        if (!B)
                            throw new TypeError(x);
                        E[_++] = h;
                        break;
                    }
                    let o = A[w + 1];
                    if (o < 128 || o > 191) {
                        if (!B)
                            throw new TypeError(x);
                        E[_++] = h;
                        continue;
                    }
                    w++, E[_++] = (g & 31) << 6 | o & 63;
                }
                else if (g < 240) {
                    if (w + 1 >= Q) {
                        if (!B)
                            throw new TypeError(x);
                        E[_++] = h;
                        break;
                    }
                    let o = g === 224 ? 160 : 128, s = g === 237 ? 159 : 191, i = A[w + 1];
                    if (i < o || i > s) {
                        if (!B)
                            throw new TypeError(x);
                        E[_++] = h;
                        continue;
                    }
                    if (w++, w + 1 >= Q) {
                        if (!B)
                            throw new TypeError(x);
                        E[_++] = h;
                        break;
                    }
                    let c = A[w + 1];
                    if (c < 128 || c > 191) {
                        if (!B)
                            throw new TypeError(x);
                        E[_++] = h;
                        continue;
                    }
                    w++, E[_++] = (g & 15) << 12 | (i & 63) << 6 | c & 63;
                }
                else if (g <= 244) {
                    if (w + 1 >= Q) {
                        if (!B)
                            throw new TypeError(x);
                        E[_++] = h;
                        break;
                    }
                    let o = g === 240 ? 144 : 128, s = g === 244 ? 143 : 191, i = A[w + 1];
                    if (i < o || i > s) {
                        if (!B)
                            throw new TypeError(x);
                        E[_++] = h;
                        continue;
                    }
                    if (w++, w + 1 >= Q) {
                        if (!B)
                            throw new TypeError(x);
                        E[_++] = h;
                        break;
                    }
                    let c = A[w + 1];
                    if (c < 128 || c > 191) {
                        if (!B)
                            throw new TypeError(x);
                        E[_++] = h;
                        continue;
                    }
                    if (w++, w + 1 >= Q) {
                        if (!B)
                            throw new TypeError(x);
                        E[_++] = h;
                        break;
                    }
                    let C = A[w + 1];
                    if (C < 128 || C > 191) {
                        if (!B)
                            throw new TypeError(x);
                        E[_++] = h;
                        continue;
                    }
                    w++;
                    let r = (g & 15) << 18 | (i & 63) << 12 | (c & 63) << 6 | C & 63;
                    if (r > 65535) {
                        let D = r - 65536;
                        E[_++] = 55296 + (D >> 10 & 1023), E[_++] = 56320 + (D & 1023);
                    }
                    else
                        E[_++] = r;
                }
                else {
                    if (!B)
                        throw new TypeError(x);
                    E[_++] = h;
                }
            } return _ === 0 ? t : (E.length = _, t + String.fromCharCode.apply(String, E)); } var W2 = P, Z2 = P ? new TextDecoder("utf-8", { ignoreBOM: !0, fatal: !0 }) : null, { isWellFormed: BB } = String.prototype; function k1(A, B = !1) { return a(A), A.byteLength === 0 ? "" : P || !fA ? B ? W2.decode(A) : Z2.decode(A) : fA(A, B); } var y1 = A => k1(A, !1), T1 = A => k1(A, !0); var R1 = [189, 148, 0, 0, 63, 0, 116, 64, 0, 68, 0, 78, 0, 78, 0, 0, 63, 64, 114, 117, 0, 0, 123, 0, 0, 128, 149, 0, 149, 0, 0, 132, 0, 117, 0, 0, 32, 0, 85, 33, 0, 37, 0, 47, 0, 47, 0, 0, 32, 33, 83, 86, 0, 0, 92, 0, 0, 97, 118, 0, 118, 0, 0, 101, 474], O1 = [[58, 3424], [4, 65533], [29, 3424], [4, 65533]], S1 = [[47], 78, [12], 83, 128, [17], 47, [12], 52, 97], p1 = [8236, 0, 8088, 0, 8090, 8097, 8090, 8090, 0, 8103], EA = [8236, 0, 8088, 271, 8090, 8097, 8090, 8090, 574, 8103], j1 = [64, 0, 157, [4], 39, 68, 109, 62, 67, 0, 0, 82, 75, 68, 0, 175, 75, 86, 105, 92, 108, 144, 114, 115, 0, 120, [3], 154, 104, 128, 143, 0, 158, 159, 0, 37, 78, 31, 36, 0, 0, 51, 44, 37, 0, 144, 44, 55, 74, 61, 77, 113, 83, 84, 0, 89, [3], 123, 73, 97, 112, 0, 127, 128], k = [8071, 8071, 8073, 8073, 8077, 8061, 8061], L1 = [-22, 910, 879, 879, 899, 880, 880, 894, 876, 893, [8, 879], 894, [4, 878], 864, 859, 884, 882, 861, 877, 881, 876, 873, 875, 846, 815, 815, 835, 816, 816, 830, 812, 829, [8, 815], 830, [4, 814], 800, 795, 820, 818, 797, 813, 817, 812, 809, 811], Y1 = [9344, 9345, 9354, 9357, 9360, 9363, 9366, 9373, 9380, 9387, 9394, 9461, 9464, 9467, 9470, [4, 9473], 8845, 9484, 8580, 8580, 8625, 8652, 8652, 6, 8838, 20, 21, 25, 88, [3, 9392], 942], bA = { ibm866: [[48, 912], [3, 9441], ...[29, 62, 122, 122, 109, 107, 120, 101, 106, 111, 109, 107, 31, 34, 65, 56, 39, 10, 69, 102, 102, 96, 89, 109, 105, 98, 81, 108, 102, 102, 97, 97, 84, 82, 75, 75, 98, 96, 13, 0, 123, 118, 125, 128, 111].map(A => A + 9266), [16, 864], 785, 864, 786, 865, 787, 866, 792, 871, -72, 8480, -67, 8479, 8218, -89, 9378, -95], "koi8-u": [...Y1, 944, 9391, 944, 944, [5, 9391], 996, 944, [4, 9391], 846, 848, 9390, 848, 848, [5, 9390], 979, 848, ...L1], "koi8-r": [...Y1, [15, 9391], 846, [11, 9390], ...L1], macintosh: [68, 68, 69, 70, 77, 81, 86, 90, 88, 89, 90, 88, 89, 90, 91, 89, 90, 90, 91, 89, 90, 90, 91, 92, 90, 91, 92, 90, 94, 92, 93, 93, 8064, 15, 0, 0, 3, 8061, 16, 56, 6, 0, 8312, 9, -4, 8627, 24, 41, 8558, 0, 8626, 8626, -15, 0, 8524, 8538, 8535, 775, 8561, -17, -2, 748, 40, 57, -1, -32, -22, 8535, 206, 8579, 8512, -28, -13, 8029, -42, -11, -9, 8, 132, 132, 8003, 8003, 8010, 8010, 8004, 8004, 33, 9459, 39, 159, 8042, 8145, 8029, 8029, 64035, 64035, 8001, -42, 7992, 7995, 8012, -35, -28, -38, -29, -33, [3, -29], -33, -27, -27, 63503, -31, -24, -24, -27, 60, 464, 485, -73, [3, 479], -68, 480, 477, 456], "x-mac-cyrillic": [[32, 912], 8064, 15, 1006, 0, 3, 8061, 16, 863, 6, 0, 8312, 855, 934, 8627, 853, 932, 8558, 0, 8626, 8626, 930, 0, 987, 849, 844, 923, 845, 924, 845, 924, 844, 923, 920, 836, -22, 8535, 206, 8579, 8512, -28, -13, 8029, -42, 832, 911, 831, 910, 902, 8003, 8003, 8010, 8010, 8004, 8004, 33, 8007, 822, 901, 821, 900, 8250, 804, 883, 880, [31, 848], 8109], "windows-874": [8236, [4], 8097, [11], ...k, [9], ...O1] }; [[...p1, 214, 8110, 206, 215, 239, 234, 0, ...k, 0, 8329, 199, 8095, 191, 200, 224, 219, 0, 550, 566, 158, 0, 95, [4], 180, [4], 204, 0, 0, 553, 143, [5], 76, 165, 0, 129, 544, 128, ...R1], [898, 898, 8088, 976, 8090, 8097, 8090, 8090, 8228, 8103, 895, 8110, 894, 895, 893, 896, 962, ...k, 0, 8329, 959, 8095, 958, 959, 957, 960, 0, 877, 956, 869, 0, 1003, 0, 0, 857, 0, 858, [4], 856, 0, 0, 852, 931, 989, [3], 921, 8285, 922, 0, 924, 840, 919, 920, [64, 848]], [...EA, 214, 8110, 198, 0, 239, 0, 0, ...k, 580, 8329, 199, 8095, 183, 0, 224, 217], [8236, 0, 8088, 271, 8090, 8097, 8090, 8090, 0, 8103, 0, 8110, [5], ...k, 0, 8329, 0, 8095, [5], 740, 740, [7], 65533, [4], 8038, [4], 720, [3], [3, 720], 0, 720, 0, [20, 720], 65533, [44, 720], 65533], [...EA, 214, 8110, 198, [4], ...k, 580, 8329, 199, 8095, 183, 0, 0, 217, 0, ...S1], [...EA, 0, 8110, [5], ...k, 580, 8329, 0, 8095, [8], 8198, [5], 45, [15], 61, [5], [20, 1264], [5, 1308], [7, 65533], [27, 1264], 65533, 65533, 7953, 7953, 65533], [8236, 1533, 8088, 271, 8090, 8097, 8090, 8090, 574, 8103, 1519, 8110, 198, 1529, 1546, 1529, 1567, ...k, 1553, 8329, 1527, 8095, 183, 8047, 8047, 1563, 0, 1387, [8], 1556, [15], 1377, [4], 1376, 1537, [22, 1376], 0, [4, 1375], [4, 1380], 0, 1379, 0, [4, 1378], [5], 1373, 1373, 0, 0, [4, 1371], 0, 1370, 1370, 0, 1369, 0, 1368, 0, 0, 7953, 7953, 1491], [...p1, 0, 8110, 0, 27, 569, 41, 0, ...k, 0, 8329, 0, 8095, 0, 18, 573, 0, 0, 65533, [3], 65533, 0, 0, 48, 0, 172, [4], 23, [8], ...j1, 474], [...EA, 0, 8110, 198, [4], ...k, 580, 8329, 0, 8095, 183, 0, 0, 217, [35], 63, [8], 564, [3], 64, 0, 567, 0, 0, 203, [7], 210, 549, [4], 32, [8], 533, [3], 33, 0, 561, 0, 0, 172, [7], 179, 8109]].forEach((A, B) => { bA[`windows-${B + 1250}`] = A; }); [[], [99, 566, 158, 0, 152, 180, 0, 0, 183, 180, 185, 205, 0, 207, 204, 0, 84, 553, 143, 0, 137, 165, 528, 0, 168, 165, 170, 190, 544, 192, ...R1], [133, 566, 0, 0, 65533, 126, 0, 0, 135, 180, 115, 136, 0, 65533, 204, 0, 118, [4], 111, 0, 0, 120, 165, 100, 121, 0, 65533, 189, [3], 65533, 0, 69, 66, [9], 65533, [4], 75, 0, 0, 68, [4], 143, 126, [4], 65533, 0, 38, 35, [9], 65533, [4], 44, 0, 0, 37, [4], 112, 95, 474], [99, 150, 179, 0, 131, 149, 0, 0, 183, 104, 119, 186, 0, 207, 0, 0, 84, 553, 164, 0, 116, 134, 528, 0, 168, 89, 104, 171, 141, 192, 140, 64, [6], 103, 68, 0, 78, 0, 74, 0, 0, 91, 64, 116, 122, 99, [5], 153, [3], 139, 140, 0, 33, [6], 72, 37, 0, 47, 0, 43, 0, 0, 60, 33, 85, 91, 68, [5], 122, [3], 108, 109, 474], [[12, 864], 0, [66, 864], 8230, [12, 864], -86, 864, 864], [[3, 65533], 0, [7, 65533], 1376, 0, [13, 65533], 1376, [3, 65533], 1376, 65533, [26, 1376], [5, 65533], [19, 1376], [13, 65533]], [8055, 8055, 0, 8200, 8202, [4], 720, [3], 65533, 8038, [4], [3, 720], 0, [3, 720], 0, 720, 0, [20, 720], 65533, [44, 720], 65533], [65533, [8], 45, [15], 61, [4], [32, 65533], 7992, [27, 1264], 65533, 65533, 7953, 7953, 65533], S1, [99, 112, 127, 134, 131, 144, 0, 147, 103, 182, 187, 209, 0, 188, 155, 0, 84, 97, 112, 119, 116, 129, 0, 132, 88, 167, 172, 194, 8024, 173, 140, 64, [6], 103, 68, 0, 78, 0, 74, [4], 116, 122, [4], 145, 0, 153, [6], 33, [6], 72, 37, 0, 47, 0, 43, [4], 85, 91, [4], 114, 0, 122, [5], 57], O1, null, [8060, [3], 8057, 0, 0, 48, 0, 172, [4], 23, [4], 8040, [3], ...j1, 7962], [7521, 7521, 0, 102, 102, 7524, 0, 7640, 0, 7640, 7520, 7750, 0, 0, 201, 7534, 7534, 110, 110, 7564, 7564, 0, 7583, 7625, 7582, 7625, 7589, 7735, 7623, 7623, 7586, [16], 164, [6], 7571, [6], 152, [17], 133, [6], 7540, [6], 121], [[3], 8200, 0, 186, 0, 185, [11], 201, [3], 198, [3], 150, 150, 186], [99, 99, 158, 8200, 8057, 186, 0, 185, 0, 366, 0, 205, 0, 204, 204, 0, 0, 90, 143, 201, 8040, 0, 0, 198, 84, 351, 0, 150, 150, 186, 189, [3], 63, 0, 65, [10], 64, 114, [3], 123, 0, 131, 152, [4], 59, 316, [4], 32, 0, 34, [10], 33, 83, [3], 92, 0, 100, 121, [4], 28, 285]].forEach((A, B) => { A && (bA[`iso-8859-${B + 1}`] = [[33], ...A]); }); var dA = bA; var z1 = "Input is not well-formed for this encoding", m1 = "x-user-defined", J1 = "iso-8859-8-i", UA = A => { if (!(Object.hasOwn(dA, A) || A === m1 || A === J1))
                throw new RangeError("Unsupported encoding"); }, N1 = 65533; function q2(A) { return UA(A), A === m1 ? Array.from({ length: 128 }, (Q, t) => 63360 + t) : (A === J1 && (A = "iso-8859-8"), dA[A].flatMap(Q => Array.isArray(Q) ? new Array(Q[0]).fill(Q[1] ?? 0) : Q).map((Q, t) => Q === N1 ? Q : Q + 128 + t)); } var X1 = new Map; function K1(A) { let B = X1.get(A); if (B)
                return B; let e = A === "iso-8859-1"; if (e && !P)
                return (E, _ = !1) => H(E); let Q, t = q2(A), f = t.includes(N1), n = (E, _ = !1) => { if (!Q) {
                let s = Array.from({ length: 128 }, (i, c) => c).concat(t);
                for (; s.length < 256;)
                    s.push(s.length);
                Q = s.map(i => String.fromCharCode(i));
            } let w = X(E); if (w === E.length)
                return z(E); if (e)
                return H(E); let g = H(E, 0, w), o = zA(E, g.length, E.length, Q); if (!_ && f && o.includes("\uFFFD"))
                throw new TypeError(z1); return g + o; }; return X1.set(A, n), n; } var { TextDecoder: V1, btoa: $2 } = globalThis, oA, A3 = new Set(["iso-8859-1", "iso-8859-9", "iso-8859-11", "iso-8859-6", "iso-8859-8", "iso-8859-8-i", "iso-8859-16"]); function B3(A) { if (A === "windows-1252") {
                if (oA === void 0) {
                    oA = !1;
                    try {
                        let B = new Uint8Array(9);
                        B[8] = 128, oA = new V1(A).decode(B).codePointAt(8) === 8364;
                    }
                    catch { }
                }
                return oA;
            } return !A3.has(A); } function W1(A, B = !1) { if (typeof B != "boolean")
                throw new TypeError("loose option should be boolean"); if (UA(A), N && B3(A))
                try {
                    let Q = new V1(A, { fatal: !B });
                    return t => (a(t), t.byteLength === 0 ? "" : Q.decode(t));
                }
                catch { } let e = K1(A); return Q => (a(Q), Q.byteLength === 0 ? "" : e(Q, B)); } var rB = Uint8Array.fromBase64 && $2; var U = { "utf-8": ["unicode-1-1-utf-8", "unicode11utf8", "unicode20utf8", "utf8", "x-unicode20utf8"], "utf-16be": ["unicodefffe"], "utf-16le": ["csunicode", "iso-10646-ucs-2", "ucs-2", "unicode", "unicodefeff", "utf-16"], "iso-8859-2": ["iso-ir-101"], "iso-8859-3": ["iso-ir-109"], "iso-8859-4": ["iso-ir-110"], "iso-8859-5": ["csisolatincyrillic", "cyrillic", "iso-ir-144"], "iso-8859-6": ["arabic", "asmo-708", "csiso88596e", "csiso88596i", "csisolatinarabic", "ecma-114", "iso-8859-6-e", "iso-8859-6-i", "iso-ir-127"], "iso-8859-7": ["csisolatingreek", "ecma-118", "elot_928", "greek", "greek8", "iso-ir-126", "sun_eu_greek"], "iso-8859-8": ["csiso88598e", "csisolatinhebrew", "hebrew", "iso-8859-8-e", "iso-ir-138", "visual"], "iso-8859-8-i": ["csiso88598i", "logical"], "iso-8859-16": [], "koi8-r": ["cskoi8r", "koi", "koi8", "koi8_r"], "koi8-u": ["koi8-ru"], "windows-874": ["dos-874", "iso-8859-11", "iso8859-11", "iso885911", "tis-620"], ibm866: ["866", "cp866", "csibm866"], "x-mac-cyrillic": ["x-mac-ukrainian"], macintosh: ["csmacintosh", "mac", "x-mac-roman"], gbk: ["chinese", "csgb2312", "csiso58gb231280", "gb2312", "gb_2312", "gb_2312-80", "iso-ir-58", "x-gbk"], gb18030: [], big5: ["big5-hkscs", "cn-big5", "csbig5", "x-x-big5"], "euc-jp": ["cseucpkdfmtjapanese", "x-euc-jp"], shift_jis: ["csshiftjis", "ms932", "ms_kanji", "shift-jis", "sjis", "windows-31j", "x-sjis"], "euc-kr": ["cseuckr", "csksc56011987", "iso-ir-149", "korean", "ks_c_5601-1987", "ks_c_5601-1989", "ksc5601", "ksc_5601", "windows-949"], "iso-2022-jp": ["csiso2022jp"], replacement: ["csiso2022kr", "hz-gb-2312", "iso-2022-cn", "iso-2022-cn-ext", "iso-2022-kr"], "x-user-defined": [] }; for (let A of [10, 13, 14, 15])
                U[`iso-8859-${A}`] = [`iso8859-${A}`, `iso8859${A}`]; for (let A of [2, 6, 7])
                U[`iso-8859-${A}`].push(`iso_8859-${A}:1987`); for (let A of [3, 4, 5, 8])
                U[`iso-8859-${A}`].push(`iso_8859-${A}:1988`); for (let A = 2; A < 9; A++)
                U[`iso-8859-${A}`].push(`iso8859-${A}`, `iso8859${A}`, `iso_8859-${A}`); for (let A = 2; A < 5; A++)
                U[`iso-8859-${A}`].push(`csisolatin${A}`, `l${A}`, `latin${A}`); for (let A = 0; A < 9; A++)
                U[`windows-125${A}`] = [`cp125${A}`, `x-cp125${A}`]; U["windows-1252"].push("ansi_x3.4-1968", "ascii", "cp819", "csisolatin1", "ibm819", "iso-8859-1", "iso-ir-100", "iso8859-1", "iso88591", "iso_8859-1", "iso_8859-1:1987", "l1", "latin1", "us-ascii"); U["windows-1254"].push("csisolatin5", "iso-8859-9", "iso-ir-148", "iso8859-9", "iso88599", "iso_8859-9", "iso_8859-9:1989", "l5", "latin5"); U["iso-8859-10"].push("csisolatin6", "iso-ir-157", "l6", "latin6"); U["iso-8859-15"].push("csisolatin9", "iso_8859-15", "l9"); var GA = U; function e3(A) { if (A instanceof ArrayBuffer || globalThis.SharedArrayBuffer && A instanceof SharedArrayBuffer)
                return !0; if (!A || typeof A.byteLength != "number")
                return !1; let B = Object.prototype.toString.call(A); return B === "[object ArrayBuffer]" || B === "[object SharedArrayBuffer]"; } function Z1(A) { if (A instanceof Uint8Array)
                return A; if (ArrayBuffer.isView(A))
                return new Uint8Array(A.buffer, A.byteOffset, A.byteLength); if (e3(A)) {
                if ("detached" in A)
                    return A.detached === !0 ? new Uint8Array : new Uint8Array(A);
                try {
                    return new Uint8Array(A);
                }
                catch {
                    return new Uint8Array;
                }
            } throw new TypeError("Argument must be a SharedArrayBuffer, ArrayBuffer or ArrayBufferView"); } function kA(A, B, e) { switch (e) {
                case "utf-8": {
                    let Q = 0;
                    for (; Q < 2 && Q < B && (A[B - Q - 1] & 192) === 128;)
                        Q++;
                    if (Q === B)
                        return 0;
                    let t = A[B - Q - 1];
                    if (t < 194 || t > 244)
                        return 0;
                    if (Q === 0)
                        return 1;
                    if (t < 224 || t < 240 && Q >= 2)
                        return 0;
                    let f = t === 240 ? 144 : t === 224 ? 160 : 128, n = t === 244 ? 143 : t === 237 ? 159 : 191, E = A[B - Q];
                    return E >= f && E <= n ? Q + 1 : 0;
                }
                case "utf-16le":
                case "utf-16be": {
                    let Q = B % 2;
                    if (B < 2)
                        return Q;
                    let t = B - Q - 1, f = e === "utf-16le" ? A[t] << 8 ^ A[t - 1] : A[t - 1] << 8 ^ A[t];
                    return f >= 55296 && f < 56320 ? Q + 2 : Q;
                }
            } throw new Error("Unsupported encoding"); } function q1(A, B, e) { if (A.length === 0)
                return B; let Q = B.length; if (A.length < 3) {
                let f = new Uint8Array(Q + A.length);
                return f.set(B), f.set(A, Q), f;
            } let t = new Uint8Array(Q + 3); t.set(B), t.set(A.subarray(0, 3), Q); for (let f = 1; f <= 3; f++) {
                let n = kA(t, Q + f, e);
                if (n <= f) {
                    let E = f - n;
                    return E > 0 ? t.subarray(0, Q + E) : B;
                }
            } } var t3 = "Unknown encoding", f3 = "import '@exodus/bytes/encoding.js' for legacy multi-byte encodings support", $1 = 'The "options" argument must be of type object', E3 = "\uFFFD", o3 = new Set(["big5", "euc-kr", "euc-jp", "iso-2022-jp", "shift_jis", "gbk", "gb18030"]), TA, w3, wA; function A2(A) { if (A === "utf-8" || A === "utf8" || A === "UTF-8" || A === "UTF8")
                return "utf-8"; if (A === "windows-1252" || A === "ascii" || A === "latin1")
                return "windows-1252"; if (/[^\w\t\n\f\r .:-]/i.test(A))
                return null; let B = `${A}`.trim().toLowerCase(); if (Object.hasOwn(GA, B))
                return B; if (!wA) {
                wA = new Map;
                for (let [Q, t] of Object.entries(GA))
                    for (let f of t)
                        wA.set(f, Q);
            } let e = wA.get(B); return e || null; } var g3 = A => o3.has(A); function B2(A, B) { TA = A, w3 = B; } var yA = (A, B, e) => Object.defineProperty(A, B, { value: e, writable: !1 }); function n3(A, B) { if (A === "utf-8")
                return B ? T1 : y1; let e = A === "utf-16le" ? "uint8-le" : "uint8-be"; return B ? Q => l1(Q, e) : Q => QA(Q, e); } var M, S, $, T, p, gA, e2, q = class {
                constructor(B = "utf-8", e = {}) { L(this, gA); L(this, M); L(this, S); L(this, $); L(this, T); L(this, p); if (typeof e != "object")
                    throw new TypeError($1); let Q = A2(B); if (!Q || Q === "replacement")
                    throw new RangeError(t3); yA(this, "encoding", Q), yA(this, "fatal", !!e.fatal), yA(this, "ignoreBOM", !!e.ignoreBOM), v(this, S, Q === "utf-8" || Q === "utf-16le" || Q === "utf-16be"), v(this, $, !u(this, S) && g3(Q)), v(this, p, u(this, S) && !this.ignoreBOM); }
                get [Symbol.toStringTag]() { return "TextDecoder"; }
                decode(B, e = {}) { if (typeof e != "object")
                    throw new TypeError($1); let Q = !!e.stream, t = B === void 0 ? new Uint8Array : Z1(B), f = t.length === 0; if (f && Q)
                    return ""; if (u(this, S)) {
                    let n;
                    if (u(this, T)) {
                        let w = q1(t, u(this, T), this.encoding);
                        if (t.length < 3)
                            t = w;
                        else {
                            n = w;
                            let g = n.length - u(this, T).length;
                            g > 0 && (t = t.subarray(g));
                        }
                        v(this, T, null);
                    }
                    else if (f)
                        return v(this, p, !this.ignoreBOM), "";
                    let E = "";
                    if (Q || !this.fatal && this.encoding !== "utf-8") {
                        let w = kA(t, t.byteLength, this.encoding);
                        w > 0 && (Q ? v(this, T, Uint8Array.from(t.subarray(-w))) : E = E3, t = t.subarray(0, -w));
                    }
                    let _ = !1;
                    if (u(this, p)) {
                        let w = jA(this, gA, e2).call(this, n ?? t);
                        w && (_ = !0, n ? n = n.subarray(w) : t = t.subarray(w));
                    }
                    else
                        !Q && !this.ignoreBOM && v(this, p, !0);
                    u(this, M) || v(this, M, n3(this.encoding, !this.fatal));
                    try {
                        let w = (n ? u(this, M).call(this, n) : "") + u(this, M).call(this, t) + E;
                        return Q && (_ || w.length > 0) && v(this, p, !1), w;
                    }
                    catch (w) {
                        throw v(this, T, null), w;
                    }
                }
                else if (u(this, $)) {
                    if (!TA)
                        throw new Error(f3);
                    return u(this, M) || v(this, M, TA(this.encoding, !this.fatal)), u(this, M).call(this, t, Q);
                }
                else
                    return u(this, M) || v(this, M, W1(this.encoding, !this.fatal)), u(this, M).call(this, t); }
            }; M = new WeakMap, S = new WeakMap, $ = new WeakMap, T = new WeakMap, p = new WeakMap, gA = new WeakSet, e2 = function (B) { switch (this.encoding) {
                case "utf-8": return B.byteLength >= 3 && B[0] === 239 && B[1] === 187 && B[2] === 191 ? 3 : 0;
                case "utf-16le": return B.byteLength >= 2 && B[0] === 255 && B[1] === 254 ? 2 : 0;
                case "utf-16be": return B.byteLength >= 2 && B[0] === 254 && B[1] === 255 ? 2 : 0;
            } throw new Error("Unreachable"); }; B2(d1, FA); return s2(_3); })();
            ;
            return __rtProvider;
        }), { TextDecoder: typeof TextDecoder === 'undefined' ? undefined : TextDecoder }), http: typeof $httpClient === 'undefined' ? undefined : $httpClient, task: typeof $task === 'undefined' ? undefined : $task, store: typeof $persistentStore === 'undefined' ? undefined : $persistentStore, environment: typeof $environment === 'undefined' ? undefined : $environment, global: globalThis, argument: typeof $argument === 'undefined' ? undefined : $argument };
    const __rtContexts = { "request": { "surge": { "apiPlan": { "source": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" }, "target": { "responseStatus": "status", "responseTrailers": "trailers", "scriptStartTime": "epoch-seconds", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": false }, "http": { "responseTrailers": "trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "policy", "timeoutMs": 1000, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": false } }, "notification": { "root": "$notification.post", "open": "url", "media": "media-url", "action": "action", "openAction": "open-url", "stringLink": false, "delay": false }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "string" }, "qxHttp": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "methods": ["get", "post", "put", "delete", "head", "options", "patch"] }, "phase": "echo", "responseBody": false } }, "response": { "surge": { "apiPlan": { "source": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" }, "target": { "responseStatus": "status", "responseTrailers": "trailers", "scriptStartTime": "epoch-seconds", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": false }, "http": { "responseTrailers": "trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "policy", "timeoutMs": 1000, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": false } }, "notification": { "root": "$notification.post", "open": "url", "media": "media-url", "action": "action", "openAction": "open-url", "stringLink": false, "delay": false }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "string" }, "qxHttp": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "methods": ["get", "post", "put", "delete", "head", "options", "patch"] }, "phase": "response", "responseBody": true } } }, __rtConfig = __rtContexts[__rtHost.response === undefined ? 'request' : 'response']?.[__rtTarget];
    if (!__rtConfig)
        throw new Error('Unregistered HTTP source/target declaration');
    if ("surge" === 'surge' && typeof __rtHost.argument === 'string' && __rtHost.argument.startsWith("qx_header_v1=")) {
        const p = JSON.parse(decodeURIComponent(__rtHost.argument.slice(13)));
        if (!(function (p, r) {
            const re = new RegExp(p.pattern, p.flags), headers = Array.isArray(r.headers) ? r.headers : Object.keys(r.headers || {}).map(field => ({ field, value: r.headers[field] }));
            if (p.kind === 'method')
                return re.test(String(r.method || ''));
            if (p.kind === 'field')
                return headers.some(h => String(h.field).toLowerCase() === p.field.toLowerCase() && re.test(String(h.value)));
            const path = String(r.url || '').replace(/^[a-z]+:\/\/[^/]+/i, '').split('#')[0] || '/';
            return [String(r.method || ''), path, ...headers.flatMap(h => [String(h.field), String(h.value)])].some(value => re.test(value));
        })(p, __rtHost.request))
            return __rtHost.done({});
        __rtHost.argument = undefined;
    }
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($done, $request, $prefs, $task, $persistentStore, $httpClient, $loon, $environment, $response) {
            return (function () {
                const ddgksf2021_0x2f91c7 = ddgksf2021_0x2175;
                (function (_0x2d3979, _0x5298bc) { const _0x37e687 = ddgksf2021_0x2175, _0x361238 = _0x2d3979(); while (!![]) {
                    try {
                        const _0x3520e8 = -parseInt(_0x37e687(0x453)) / 0x1 + -parseInt(_0x37e687(0x263)) / 0x2 * (-parseInt(_0x37e687(0x4ad)) / 0x3) + -parseInt(_0x37e687(0x143)) / 0x4 * (-parseInt(_0x37e687(0x4b7)) / 0x5) + -parseInt(_0x37e687(0x1e9)) / 0x6 * (-parseInt(_0x37e687(0x234)) / 0x7) + -parseInt(_0x37e687(0x175)) / 0x8 * (parseInt(_0x37e687(0x1c6)) / 0x9) + -parseInt(_0x37e687(0x1f5)) / 0xa + parseInt(_0x37e687(0x39d)) / 0xb;
                        if (_0x3520e8 === _0x5298bc)
                            break;
                        else
                            _0x361238['push'](_0x361238['shift']());
                    }
                    catch (_0x1a6116) {
                        _0x361238['push'](_0x361238['shift']());
                    }
                } }(ddgksf2021_0x5756, 0x2ec71));
                const WeiboCore = (function () {
                    'use strict';
                    const _0x4d36b7 = ddgksf2021_0x2175, _0x128b40 = { 'qiUZY': function (_0x1813dd, _0x5d1d02) { return _0x1813dd(_0x5d1d02); }, 'mLZXv': function (_0x3bfb2d, _0x2296d5) { return _0x3bfb2d === _0x2296d5; }, 'UwtPJ': _0x4d36b7(0x22c), 'JMwlR': _0x4d36b7(0x464), 'dWJeM': _0x4d36b7(0x379), 'DFmgk': function (_0x531191, _0x29578) { return _0x531191 >= _0x29578; }, 'tWaXc': function (_0x34aa1e, _0x33568b) { return _0x34aa1e === _0x33568b; }, 'rvxTp': _0x4d36b7(0x10e), 'NPOXC': function (_0x3ff793, _0x21f1a4) { return _0x3ff793 === _0x21f1a4; }, 'YKfsU': function (_0x3f2147, _0x4b529d) { return _0x3f2147(_0x4b529d); }, 'AYGfT': function (_0x5614a, _0x315041) { return _0x5614a <= _0x315041; }, 'VAOGi': function (_0x373ba4, _0x28fb3c) { return _0x373ba4 + _0x28fb3c; }, 'gxHiA': _0x4d36b7(0x420), 'TnSZL': function (_0x4e30c3, _0x2c06e9) { return _0x4e30c3 !== _0x2c06e9; }, 'QEKVg': function (_0x2dd1b2, _0x295d4a) { return _0x2dd1b2 === _0x295d4a; }, 'CYPxF': function (_0xab0da1, _0x20380c) { return _0xab0da1 === _0x20380c; }, 'VZNqS': function (_0x1f873a, _0x45938e) { return _0x1f873a(_0x45938e); }, 'omKHV': _0x4d36b7(0x289), 'Upjci': _0x4d36b7(0x3af), 'XqkOb': function (_0x26d6ee, _0x9785e2) { return _0x26d6ee === _0x9785e2; }, 'KTCZU': function (_0x20bc16, _0x3e02b2) { return _0x20bc16 === _0x3e02b2; }, 'mtxJD': function (_0x475eee, _0x3657c6) { return _0x475eee === _0x3657c6; }, 'mUeAF': _0x4d36b7(0x14a), 'NHseg': _0x4d36b7(0x2bf), 'TldjY': 'feed', 'JcbLj': function (_0x35a58f, _0x4c0060, _0x31fa82, _0x11551f) { return _0x35a58f(_0x4c0060, _0x31fa82, _0x11551f); }, 'QpBzF': function (_0x12ac81, _0x1069bf, _0x1fe5b7) { return _0x12ac81(_0x1069bf, _0x1fe5b7); }, 'SWfJu': function (_0x20977, _0x5600d9) { return _0x20977(_0x5600d9); }, 'XifCh': function (_0x3c07ec, _0x491520, _0x1b09c3) { return _0x3c07ec(_0x491520, _0x1b09c3); }, 'BIkSN': function (_0xd5e938, _0xbc0a36, _0x558753, _0xd498d1) { return _0xd5e938(_0xbc0a36, _0x558753, _0xd498d1); }, 'azsLG': 'card', 'xmjnu': _0x4d36b7(0x2f7), 'LPmYC': function (_0x5b59d4, _0x2afd1a) { return _0x5b59d4(_0x2afd1a); }, 'hzuMo': function (_0x22cc85) { return _0x22cc85(); }, 'CMzfT': 'DwUEj', 'dJonO': _0x4d36b7(0x39b), 'Esdnk': function (_0x47e614, _0x24a495) { return _0x47e614 === _0x24a495; }, 'TeFZF': _0x4d36b7(0x3db), 'ePEeX': function (_0x4d7ca0, _0x35674c) { return _0x4d7ca0 === _0x35674c; }, 'MjfoU': _0x4d36b7(0x3da), 'Masaj': _0x4d36b7(0x261), 'IFWpa': function (_0xccf73a, _0xf03dae) { return _0xccf73a === _0xf03dae; }, 'iujgc': _0x4d36b7(0x3f7), 'NUXeg': function (_0x597462, _0x3bb817) { return _0x597462(_0x3bb817); }, 'DyHsO': 'comment_header_tip', 'quOVx': _0x4d36b7(0x3a9), 'glrmM': function (_0x44c955, _0x2c141f) { return _0x44c955 === _0x2c141f; }, 'fHPlS': 'title', 'XULlT': function (_0x388cbc, _0x12b16a) { return _0x388cbc === _0x12b16a; }, 'YaHEV': _0x4d36b7(0x446), 'Mekvg': _0x4d36b7(0x3cd), 'zwAiH': function (_0x2c466f, _0x57d4e2) { return _0x2c466f === _0x57d4e2; }, 'sLctx': function (_0x15d0e3, _0xacfdc8) { return _0x15d0e3 === _0xacfdc8; }, 'rCUku': function (_0x13757b, _0x118a93) { return _0x13757b === _0x118a93; }, 'sUQpZ': function (_0x5a88c7, _0x356b5d) { return _0x5a88c7 === _0x356b5d; }, 'QVSUH': function (_0x463e25, _0x27118e, _0x15b31c) { return _0x463e25(_0x27118e, _0x15b31c); }, 'IomEY': function (_0x395d3f, _0x54f32a) { return _0x395d3f(_0x54f32a); }, 'djRpV': function (_0x465583, _0x2725bb) { return _0x465583 === _0x2725bb; }, 'DGRSe': function (_0x5955e1, _0x3005a9) { return _0x5955e1(_0x3005a9); }, 'VKsOv': _0x4d36b7(0x2e8), 'fxOFE': function (_0x54af37, _0x35c386) { return _0x54af37 === _0x35c386; }, 'ROxlC': function (_0x38cbb7, _0x3522b2) { return _0x38cbb7 > _0x3522b2; }, 'VDiKm': function (_0x19833e, _0x2d7a95) { return _0x19833e(_0x2d7a95); }, 'foWpw': function (_0x4eba15, _0x52eb39) { return _0x4eba15 - _0x52eb39; }, 'TijsL': function (_0xc8b30a, _0x495fb3) { return _0xc8b30a !== _0x495fb3; }, 'fdyTJ': _0x4d36b7(0x4e0), 'hMpAn': function (_0x4ff131, _0x1443f2) { return _0x4ff131 !== _0x1443f2; }, 'fMuez': function (_0x13f2ba, _0x35b2f1) { return _0x13f2ba(_0x35b2f1); }, 'yOVBN': _0x4d36b7(0x386), 'xbcWB': function (_0x8e7e54, _0x3f19ed, _0x452f28) { return _0x8e7e54(_0x3f19ed, _0x452f28); }, 'sFPGc': _0x4d36b7(0x4ff), 'ayBjT': _0x4d36b7(0x1f4), 'qSulV': _0x4d36b7(0x3aa), 'IVMqi': _0x4d36b7(0x47a), 'GhQWt': function (_0x310d9f, _0x47378e) { return _0x310d9f === _0x47378e; }, 'IvHwH': _0x4d36b7(0x301), 'zuGSC': function (_0x37c492, _0x1b9ea7, _0x489af9) { return _0x37c492(_0x1b9ea7, _0x489af9); }, 'qXcKo': function (_0x574c24, _0x2533ed, _0x218773) { return _0x574c24(_0x2533ed, _0x218773); }, 'uiJGK': _0x4d36b7(0x51a), 'JqgjW': _0x4d36b7(0x324), 'OkSue': function (_0x561755, _0x5e8fd9) { return _0x561755 !== _0x5e8fd9; }, 'EdBZM': _0x4d36b7(0x46b), 'IxwZr': function (_0x4eef8a, _0x4acc31) { return _0x4eef8a === _0x4acc31; }, 'JDMzo': function (_0x4b4772, _0x3678fb) { return _0x4b4772 || _0x3678fb; }, 'TlTtF': _0x4d36b7(0x4ba), 'tdoxa': 'latest', 'BTFfy': _0x4d36b7(0x368), 'uaGLi': _0x4d36b7(0x233), 'mQSAG': function (_0x395f5d, _0x59ae9e) { return _0x395f5d(_0x59ae9e); }, 'UzHpX': function (_0x133ae4, _0x22999f) { return _0x133ae4(_0x22999f); }, 'ronRj': function (_0x42fade, _0x233d11) { return _0x42fade === _0x233d11; }, 'OuHOM': function (_0x220865, _0x4671cf) { return _0x220865 !== _0x4671cf; }, 'wpQZc': function (_0x371503, _0x18dceb, _0x72a480) { return _0x371503(_0x18dceb, _0x72a480); }, 'hocZW': _0x4d36b7(0x1b2), 'IJNDh': function (_0x251a4b, _0x4288af) { return _0x251a4b === _0x4288af; }, 'bfsbf': _0x4d36b7(0x20d), 'BqpBr': function (_0xde4baf, _0x361dad) { return _0xde4baf(_0x361dad); }, 'mVNrL': function (_0x3a50a2, _0x94ed9) { return _0x3a50a2 === _0x94ed9; }, 'xfpxz': _0x4d36b7(0x124), 'WBuYB': _0x4d36b7(0x1b6), 'WVloG': 'color', 'KKpKG': _0x4d36b7(0x4e4), 'aQKBT': function (_0x120772, _0x1ede92) { return _0x120772(_0x1ede92); }, 'gkVip': function (_0xd3a1d0, _0x57aeef) { return _0xd3a1d0 === _0x57aeef; }, 'IBdww': function (_0x431373, _0x36c669) { return _0x431373 === _0x36c669; }, 'ucvnl': 'text', 'VwHpt': _0x4d36b7(0x534), 'DyURN': _0x4d36b7(0x226), 'wwlcp': function (_0x54ec20, _0x5b7a79, _0x3d4513) { return _0x54ec20(_0x5b7a79, _0x3d4513); }, 'eizXc': 'unsupported-layout', 'wvjtO': function (_0x99e7f6, _0x4803e6) { return _0x99e7f6 === _0x4803e6; }, 'oUxyr': _0x4d36b7(0x2d3), 'GFoTT': function (_0x140273, _0x572924) { return _0x140273 === _0x572924; }, 'gJeAq': function (_0x1777d1, _0x39b1dc) { return _0x1777d1 || _0x39b1dc; }, 'Vcecf': function (_0x2e869f, _0x426d88) { return _0x2e869f === _0x426d88; }, 'HRouY': function (_0x240db0, _0x4e3575) { return _0x240db0 + _0x4e3575; }, 'cDLAC': function (_0x1dd7f8, _0x4b5b87) { return _0x1dd7f8 + _0x4b5b87; }, 'UyojN': _0x4d36b7(0x438), 'slLdh': function (_0x18c3e2, _0xbc8a4) { return _0x18c3e2 === _0xbc8a4; }, 'qhBYn': '相关推荐', 'fwmso': function (_0x2df4f4, _0x291d7e) { return _0x2df4f4 !== _0x291d7e; }, 'eLmdR': _0x4d36b7(0x3fb), 'reRGw': _0x4d36b7(0x113), 'aHNEq': function (_0x57d0fd, _0x152f4d) { return _0x57d0fd + _0x152f4d; }, 'DgOYA': _0x4d36b7(0x149), 'iPjjN': function (_0x45fdc9, _0x329022) { return _0x45fdc9 === _0x329022; }, 'EchmD': function (_0x3cb4b3, _0x3e4ff0) { return _0x3cb4b3 === _0x3e4ff0; }, 'gUJyM': function (_0x4aa8d1, _0x5ddec4) { return _0x4aa8d1 === _0x5ddec4; }, 'eFjjK': function (_0x4273a6, _0x4cec37) { return _0x4273a6 === _0x4cec37; }, 'zmWLL': _0x4d36b7(0x12d), 'onctJ': function (_0x12872b, _0x24d18f) { return _0x12872b >= _0x24d18f; }, 'Xowcn': function (_0x5be7e7, _0x39ce2c) { return _0x5be7e7(_0x39ce2c); }, 'rpcsw': function (_0x22d6ba, _0x2e4b5d) { return _0x22d6ba === _0x2e4b5d; }, 'iIiDB': function (_0x7faf0c, _0x200d83, _0x44d198) { return _0x7faf0c(_0x200d83, _0x44d198); }, 'JUuFZ': function (_0x2ee03a, _0x220195) { return _0x2ee03a === _0x220195; }, 'PQlul': function (_0x54604f, _0x3ff923) { return _0x54604f === _0x3ff923; }, 'uKwpa': 'feedStream', 'EDCCG': 'V+微博', 'jbSSG': function (_0x52594d, _0x339d5a) { return _0x52594d(_0x339d5a); }, 'RODdv': function (_0x45915c, _0x2f7b80) { return _0x45915c !== _0x2f7b80; }, 'MxqZc': _0x4d36b7(0x248), 'DRdvn': _0x4d36b7(0x45e), 'fklbk': _0x4d36b7(0x1bd), 'akKMP': _0x4d36b7(0x182), 'YOVkq': _0x4d36b7(0x10f), 'xSyGw': 'weibo_adblock_config_v3', 'YELAD': _0x4d36b7(0x148), 'pUJmw': _0x4d36b7(0x3d4), 'TEPkY': _0x4d36b7(0x286), 'fkjmM': '创作中心快捷入口', 'dRKic': '服务推荐卡片', 'cIvdg': _0x4d36b7(0x508), 'Vvaau': _0x4d36b7(0x369), 'eIvjZ': _0x4d36b7(0x132), 'eQort': _0x4d36b7(0x4bd), 'MGAER': _0x4d36b7(0x384), 'rNBIE': _0x4d36b7(0x266), 'QEasK': _0x4d36b7(0x13d), 'wNuwa': _0x4d36b7(0x344), 'iRyWB': _0x4d36b7(0x4c2), 'CYXxP': _0x4d36b7(0x357), 'kdMGj': _0x4d36b7(0x244), 'amqTf': _0x4d36b7(0x400), 'aHqGj': _0x4d36b7(0x467), 'NcpJZ': _0x4d36b7(0x44f), 'eKVYm': _0x4d36b7(0x31b), 'cGmdO': '调试日志', 'ktRym': 'removeDiscoveryAds', 'EAsdc': _0x4d36b7(0x14e), 'icWZf': _0x4d36b7(0x17d), 'PVFKH': _0x4d36b7(0x177), 'AvRyD': _0x4d36b7(0x3fa), 'MUFxR': _0x4d36b7(0x2ce), 'lCFwk': '隐藏可能感兴趣的微博', 'glTVr': '隐藏关注页顶部推荐动态', 'lftro': _0x4d36b7(0x352), 'neVwH': 'hideHomeTabAvatar', 'jlrZB': _0x4d36b7(0x46f), 'cslMT': _0x4d36b7(0x3ed), 'iQcOK': _0x4d36b7(0x3ee), 'GSbLc': _0x4d36b7(0x36c), 'Lstnw': 'bing', 'tYFcG': _0x4d36b7(0x4ea), 'eSLwb': '随机小姐姐竖图', 'iuTAR': _0x4d36b7(0x457), 'WrPBx': _0x4d36b7(0x151), 'cBcGW': _0x4d36b7(0x4f4), 'KRSuJ': _0x4d36b7(0x14c), 'rkpZU': _0x4d36b7(0x499), 'FZfIS': _0x4d36b7(0x140), 'KEqfH': _0x4d36b7(0x525), 'ESRxw': '隐藏首页通知授权引导', 'GxHey': _0x4d36b7(0x51e), 'dwzCa': '隐藏视频栏提醒', 'rqcOn': '隐藏首页右下角红包提示', 'KINyD': _0x4d36b7(0x41e), 'zefdW': 'homeAutoRefresh', 'lPLjz': 'enum', 'cgQCR': '保持原样', 'FVDnr': _0x4d36b7(0x1ea), 'hKewI': _0x4d36b7(0x530), 'dYEAx': '时间线（最新优先）', 'gPoyq': _0x4d36b7(0x4b1), 'LVEZx': _0x4d36b7(0x33d), 'FXarv': 'more', 'yFrSn': _0x4d36b7(0x52c), 'HBDTP': _0x4d36b7(0x1aa), 'NIMHZ': _0x4d36b7(0x2a9), 'yoZGh': _0x4d36b7(0x36a), 'cICcU': 'hideDiscoveryNotice', 'inEfs': _0x4d36b7(0x39f), 'xNiHA': '隐藏发现页频道', 'AyIJF': _0x4d36b7(0x1b5), 'bohOs': _0x4d36b7(0x251), 'jMOmC': _0x4d36b7(0x316), 'ExigW': '/2/statuses/container_positive', 'EcVqU': _0x4d36b7(0x4b8), 'qifbd': _0x4d36b7(0x188), 'wRftE': _0x4d36b7(0x19c), 'StMCM': _0x4d36b7(0x112), 'xaxPr': _0x4d36b7(0x4d9), 'CUhtL': _0x4d36b7(0x4ed), 'uZGIi': '/2/statuses/container_detail_forward', 'YeMev': _0x4d36b7(0x17e), 'YvKmS': _0x4d36b7(0x407), 'LedVB': 'discoveryHeader', 'qhUry': '/2/search/container_discover', 'dwHkq': _0x4d36b7(0x4d6), 'ifnWY': _0x4d36b7(0x391), 'yDOAJ': _0x4d36b7(0x517), 'sgvJp': _0x4d36b7(0x45a), 'BIvEX': _0x4d36b7(0x1a1), 'gXAaJ': _0x4d36b7(0x161), 'FdBKH': _0x4d36b7(0x423), 'xxcWu': _0x4d36b7(0x3c6), 'BhCfp': _0x4d36b7(0x426), 'cCDXW': _0x4d36b7(0x512), 'raZiF': _0x4d36b7(0x1c0), 'FPypi': _0x4d36b7(0x4cd), 'hqwSA': _0x4d36b7(0x425), 'QeykB': _0x4d36b7(0x41c) };
                    const _0x387f02 = _0x128b40['YOVkq'], _0x59f4f3 = _0x4d36b7(0x1ab), _0x3d912c = _0x128b40['xSyGw'], _0x2ddaee = _0x4d36b7(0x22d), _0x506f64 = _0x4d36b7(0x288), _0x4b8686 = _0x2ddaee + _0x506f64, _0x2d10a8 = { 'profileme_mine': _0x4d36b7(0x253), 'profile_vip_entry': _0x128b40[_0x4d36b7(0x35b)], '100505_-_top8': _0x128b40[_0x4d36b7(0x187)], '100505_-_album': _0x4d36b7(0x304), '100505_-_like': _0x128b40['TEPkY'], '100505_-_watchhistory': _0x4d36b7(0x18d), '100505_-_draft': _0x4d36b7(0x433), '100505_-_pay': _0x4d36b7(0x23e), '100505_-_ordercenter': _0x4d36b7(0x48b), '100505_-_productcenter': _0x128b40[_0x4d36b7(0x2a7)], '100505_-_promote': _0x4d36b7(0x1d9), 'profile_services': _0x128b40[_0x4d36b7(0x46c)], '100505_-_mypay_new': '整组钱包服务', 'myTabCard1': _0x4d36b7(0x135), 'myTabCard2': '钱包里的一元起租', 'myTabCard3': _0x128b40[_0x4d36b7(0x4e5)], 'myTabCard4': '钱包里的金融资产', '100505_-_diamond': _0x128b40['Vvaau'], '100505_-_renwu': _0x4d36b7(0x3a6), '100505_-_newusertask': _0x4d36b7(0x444), '100505_-_aibanliao': _0x4d36b7(0x1d8), '100505_-_zaolang': '造浪', '100505_-_worldcup': _0x4d36b7(0x2cd), '100505_-_chaoyouqu': _0x128b40[_0x4d36b7(0x1bb)], '100505_-_manage': _0x4d36b7(0x52b), 'profile_recommendations': _0x128b40[_0x4d36b7(0x3c8)] }, _0x2177a2 = { 'personal': { 'title': _0x4d36b7(0x212), 'modules': [_0x128b40[_0x4d36b7(0x38d)], _0x4d36b7(0x4bf)] }, 'shortcuts': { 'title': _0x4d36b7(0x239), 'modules': [_0x4d36b7(0x2b1), '100505_-_album', _0x4d36b7(0x152), _0x128b40['rNBIE'], '100505_-_draft', _0x128b40['QEasK'], _0x4d36b7(0x31e), _0x4d36b7(0x4cb), _0x4d36b7(0x4dc)] }, 'services': { 'title': _0x128b40['wNuwa'], 'modules': [_0x4d36b7(0x207)] }, 'wallet': { 'title': '钱包与金融服务', 'modules': [_0x4d36b7(0x25e), _0x128b40[_0x4d36b7(0x29f)], _0x128b40['CYXxP'], 'myTabCard3', _0x4d36b7(0x28c)] }, 'promotions': { 'title': _0x4d36b7(0x496), 'modules': ['100505_-_diamond', _0x4d36b7(0x4c6), _0x4d36b7(0x479)] }, 'ai': { 'title': 'AI\x20伴聊', 'modules': [_0x4d36b7(0x2b9)] }, 'interests': { 'title': _0x4d36b7(0x44c), 'modules': ['100505_-_zaolang', '100505_-_worldcup', _0x4d36b7(0x4de)] }, 'more': { 'title': _0x4d36b7(0x393), 'modules': [_0x128b40[_0x4d36b7(0x313)]] }, 'recommendations': { 'title': _0x128b40[_0x4d36b7(0x169)], 'modules': ['profile_recommendations'] } }, _0x56df61 = { 'discover_channel': '热点（频道及整页内容）', 'star_product_channel': '星品', 'hot_reposts_channel': '热转', 'v_channel': _0x128b40[_0x4d36b7(0x3c7)], 'index_channel': '指数' }, _0x298fe9 = { 'all': _0x128b40[_0x4d36b7(0x435)], 'special': _0x4d36b7(0x34e), 'friends': _0x4d36b7(0x46b), 'original': '原创', 'video': '视频', 'vplus': _0x128b40['EDCCG'], 'group': _0x4d36b7(0x469) }, _0x66657a = { 'isDebug': ![] }, _0x45f6ad = [{ 'key': 'enabled', 'title': _0x4d36b7(0x388), 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x128b40[_0x4d36b7(0x38b)], 'title': _0x128b40['cGmdO'], 'type': 'boolean', 'default': ![] }, { 'key': _0x4d36b7(0x28a), 'title': _0x4d36b7(0x515), 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': 'removeVideoAds', 'title': _0x4d36b7(0x406), 'type': _0x128b40[_0x4d36b7(0x1b1)], 'default': !![] }, { 'key': _0x128b40[_0x4d36b7(0x2ea)], 'title': _0x128b40[_0x4d36b7(0x134)], 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x4d36b7(0x17c), 'title': _0x128b40[_0x4d36b7(0x49c)], 'type': 'boolean', 'default': !![] }, { 'key': _0x4d36b7(0x18b), 'title': _0x4d36b7(0x26f), 'type': 'boolean', 'default': !![] }, { 'key': _0x4d36b7(0x22a), 'title': _0x4d36b7(0x240), 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x128b40[_0x4d36b7(0x4b3)], 'title': _0x4d36b7(0x4a2), 'type': _0x4d36b7(0x464), 'default': ![] }, { 'key': _0x4d36b7(0x283), 'title': _0x128b40[_0x4d36b7(0x48e)], 'type': 'boolean', 'default': !![] }, { 'key': 'hideDetailHotSearch', 'title': '隐藏详情页大家都在搜', 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x4d36b7(0x4c7), 'title': '隐藏详情页分享快捷栏', 'type': 'boolean', 'default': ![] }, { 'key': _0x4d36b7(0x360), 'title': _0x128b40['MUFxR'], 'type': 'boolean', 'default': ![] }, { 'key': _0x4d36b7(0x478), 'title': _0x4d36b7(0x19f), 'type': _0x4d36b7(0x464), 'default': ![] }, { 'key': _0x4d36b7(0x1a3), 'title': _0x4d36b7(0x229), 'type': _0x128b40['JMwlR'], 'default': !![] }, { 'key': 'hideHomeInterestPosts', 'title': _0x128b40[_0x4d36b7(0x480)], 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x4d36b7(0x53a), 'title': _0x128b40['glTVr'], 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x4d36b7(0x4e3), 'title': _0x4d36b7(0x37b), 'type': _0x4d36b7(0x464), 'default': ![] }, { 'key': _0x128b40[_0x4d36b7(0x3a1)], 'title': _0x4d36b7(0x2e5), 'type': _0x4d36b7(0x18c), 'default': [] }, { 'key': _0x128b40[_0x4d36b7(0x1b3)], 'title': _0x4d36b7(0x258), 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': 'hideHomeTabRedDot', 'title': _0x128b40['jlrZB'], 'type': _0x128b40[_0x4d36b7(0x1b1)], 'default': !![] }, { 'key': _0x4d36b7(0x49a), 'title': _0x4d36b7(0x3fd), 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x4d36b7(0x2db), 'title': _0x4d36b7(0x532), 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x4d36b7(0x2e6), 'title': '默认隐藏个人页新增活动卡片', 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x4d36b7(0x241), 'title': _0x128b40[_0x4d36b7(0x1b7)], 'type': _0x128b40[_0x4d36b7(0x1b1)], 'default': ![] }, { 'key': _0x4d36b7(0x25b), 'title': '关闭开屏广告展示', 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x128b40[_0x4d36b7(0x3f5)], 'title': _0x4d36b7(0x37f), 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x4d36b7(0x12b), 'title': _0x128b40[_0x4d36b7(0x238)], 'type': 'enum', 'default': _0x4d36b7(0x248), 'options': [{ 'value': _0x4d36b7(0x248), 'title': '关闭' }, { 'value': _0x128b40[_0x4d36b7(0x49d)], 'title': '必应每日竖图' }, { 'value': _0x128b40[_0x4d36b7(0x447)], 'title': _0x128b40[_0x4d36b7(0x306)] }, { 'value': _0x128b40['iuTAR'], 'title': _0x4d36b7(0x341) }] }, { 'key': _0x128b40[_0x4d36b7(0x1a8)], 'title': '展示时长（秒）', 'type': 'integer', 'min': 0x1, 'max': 0xa, 'default': 0x3 }, { 'key': _0x128b40[_0x4d36b7(0x3ae)], 'title': _0x4d36b7(0x2e7), 'type': _0x4d36b7(0x1ba), 'default': '' }, { 'key': _0x128b40[_0x4d36b7(0x474)], 'title': _0x128b40['rkpZU'], 'type': _0x128b40[_0x4d36b7(0x1b1)], 'default': !![] }, { 'key': _0x128b40['FZfIS'], 'title': _0x4d36b7(0x411), 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x4d36b7(0x12a), 'title': _0x4d36b7(0x29e), 'type': _0x128b40[_0x4d36b7(0x1b1)], 'default': !![] }, { 'key': 'disableDailyPopupAds', 'title': _0x128b40['KEqfH'], 'type': _0x128b40[_0x4d36b7(0x1b1)], 'default': !![] }, { 'key': 'hideFeedAiButton', 'title': _0x4d36b7(0x23b), 'type': 'boolean', 'default': !![] }, { 'key': _0x4d36b7(0x147), 'title': _0x4d36b7(0x335), 'type': 'boolean', 'default': !![] }, { 'key': _0x4d36b7(0x53c), 'title': _0x128b40[_0x4d36b7(0x293)], 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x128b40[_0x4d36b7(0x4f0)], 'title': _0x4d36b7(0x456), 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x4d36b7(0x2b6), 'title': _0x128b40[_0x4d36b7(0x1af)], 'type': _0x128b40[_0x4d36b7(0x1b1)], 'default': !![] }, { 'key': 'hideHomeRedPacket', 'title': _0x128b40[_0x4d36b7(0x488)], 'type': 'boolean', 'default': !![] }, { 'key': _0x4d36b7(0x47c), 'title': _0x128b40['KINyD'], 'type': _0x128b40['JMwlR'], 'default': !![] }, { 'key': _0x128b40['zefdW'], 'title': '打开首页自动刷新（试验）', 'type': _0x128b40[_0x4d36b7(0x11b)], 'default': !![], 'options': [{ 'value': null, 'title': _0x4d36b7(0x43d) }, { 'value': ![], 'title': '禁止' }, { 'value': !![], 'title': '开启' }] }, { 'key': 'homeStartupTab', 'title': _0x4d36b7(0x21f), 'type': 'enum', 'default': _0x128b40[_0x4d36b7(0x139)], 'options': [{ 'value': null, 'title': _0x128b40[_0x4d36b7(0x492)] }, { 'value': _0x4d36b7(0x150), 'title': '最新微博' }, { 'value': 'following', 'title': '关注' }] }, { 'key': _0x128b40[_0x4d36b7(0x53b)], 'title': '关注页排序（试验）', 'type': 'enum', 'default': 'time', 'options': [{ 'value': null, 'title': _0x4d36b7(0x43d) }, { 'value': _0x128b40[_0x4d36b7(0x2f3)], 'title': _0x128b40['dYEAx'] }] }, { 'key': 'blockedUserIds', 'title': '隐藏指定用户的列表帖子', 'type': _0x4d36b7(0x115), 'default': [] }, { 'key': 'hiddenProfileModules', 'title': _0x4d36b7(0x381), 'type': _0x128b40[_0x4d36b7(0x27b)], 'default': ['profile_vip_entry', _0x4d36b7(0x4cb), '100505_-_promote'] }, { 'key': _0x4d36b7(0x250), 'title': '我的页面大类别', 'type': _0x128b40[_0x4d36b7(0x494)], 'default': [_0x4d36b7(0x281), _0x4d36b7(0x4f8), _0x4d36b7(0x4a9), 'ai', _0x128b40[_0x4d36b7(0x2fb)], _0x128b40[_0x4d36b7(0x3e9)], _0x128b40[_0x4d36b7(0x1c9)]] }, { 'key': _0x128b40[_0x4d36b7(0x497)], 'title': _0x4d36b7(0x4d4), 'type': _0x128b40['JMwlR'], 'default': ![] }, { 'key': 'hotSearchOnly', 'title': _0x4d36b7(0x178), 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x4d36b7(0x22b), 'title': _0x4d36b7(0x242), 'type': 'enum', 'default': 0x1, 'options': [{ 'value': null, 'title': _0x4d36b7(0x43d) }, { 'value': 0x1, 'title': '单列' }, { 'value': 0x2, 'title': '双列' }] }, { 'key': _0x128b40[_0x4d36b7(0x2fc)], 'title': _0x4d36b7(0x15b), 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x4d36b7(0x2d7), 'title': _0x128b40[_0x4d36b7(0x23a)], 'type': _0x128b40[_0x4d36b7(0x1b1)], 'default': !![] }, { 'key': _0x128b40[_0x4d36b7(0x1a4)], 'title': _0x4d36b7(0x171), 'type': 'boolean', 'default': !![] }, { 'key': _0x4d36b7(0x442), 'title': _0x4d36b7(0x32b), 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x4d36b7(0x129), 'title': _0x4d36b7(0x455), 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x4d36b7(0x422), 'title': _0x4d36b7(0x141), 'type': _0x4d36b7(0x464), 'default': !![] }, { 'key': _0x128b40[_0x4d36b7(0x375)], 'title': _0x128b40[_0x4d36b7(0x37c)], 'type': _0x4d36b7(0x40c), 'default': ['discover_channel', _0x4d36b7(0x465), _0x128b40[_0x4d36b7(0x1c7)], 'v_channel', _0x4d36b7(0x1b9)] }, { 'key': _0x4d36b7(0x4cf), 'title': _0x4d36b7(0x186), 'type': _0x4d36b7(0x4c9), 'default': {} }, { 'key': _0x4d36b7(0x165), 'title': _0x128b40['bohOs'], 'type': _0x4d36b7(0x464), 'default': ![] }, { 'key': 'hideVideoDramaChannel', 'title': '隐藏视频短剧频道', 'type': _0x128b40[_0x4d36b7(0x1b1)], 'default': ![] }, { 'key': _0x4d36b7(0x262), 'title': _0x4d36b7(0x2a0), 'type': _0x4d36b7(0x464), 'default': ![] }, { 'key': _0x4d36b7(0x10d), 'title': _0x4d36b7(0x210), 'type': _0x128b40[_0x4d36b7(0x2f2)], 'default': null }, { 'key': 'videoChannelSelectedFontSize', 'title': '视频频道选中字号', 'type': _0x4d36b7(0x379), 'default': null }], _0x4abb7a = _0x2757d3 => _0x2757d3 !== null && typeof _0x2757d3 === _0x4d36b7(0x50d) && !Array[_0x4d36b7(0x439)](_0x2757d3), _0x390c80 = (_0x2aec99, _0x4cb689) => Object['prototype'][_0x4d36b7(0x3d1)][_0x4d36b7(0x405)](_0x2aec99, _0x4cb689), _0x3b7aa6 = _0x38dab5 => typeof _0x38dab5 === 'string' && _0x38dab5['length'] <= 0x800 && (_0x38dab5 === '' || /^https:\/\/(?:[a-z0-9-]+\.)+[a-z0-9-]+(?::\d{1,5})?(?:\/[^\s#]*)?$/i['test'](_0x38dab5)), _0x544bdc = {};
                    for (const _0x4d9724 of _0x45f6ad)
                        _0x544bdc[_0x4d9724[_0x4d36b7(0x328)]] = _0x4d9724[_0x4d36b7(0x4c0)];
                    function _0x2bd2c1() { const _0x31e948 = _0x4d36b7, _0x279788 = {}; for (const _0x1853b9 of _0x45f6ad) {
                        const _0x13177a = _0x1853b9['default'];
                        _0x279788[_0x1853b9[_0x31e948(0x328)]] = Array[_0x31e948(0x439)](_0x13177a) ? _0x13177a[_0x31e948(0x2dc)]() : _0x4abb7a(_0x13177a) ? Object[_0x31e948(0x1ad)]({}, _0x13177a) : _0x13177a;
                    } for (const _0x525120 of arguments) {
                        if (_0x128b40[_0x31e948(0x43b)](_0x128b40[_0x31e948(0x3dd)], 'zABWw'))
                            try {
                                _0x26930b = _0x128b40[_0x31e948(0x256)](_0x5154d3, _0x51c96e[_0x31e948(0x153)](_0x3523f7[_0x31e948(0x33f)](_0x582221)));
                            }
                            catch (_0x2db5e9) { }
                        else {
                            if (!_0x4abb7a(_0x525120))
                                continue;
                            for (const _0x5e915d of _0x45f6ad) {
                                const _0x5a2062 = _0x5e915d[_0x31e948(0x328)];
                                if (!_0x390c80(_0x525120, _0x5a2062))
                                    continue;
                                const _0x494a7c = _0x525120[_0x5a2062];
                                if (_0x5e915d[_0x31e948(0x1e0)] === _0x128b40[_0x31e948(0x1b1)] && typeof _0x494a7c === _0x31e948(0x464))
                                    _0x279788[_0x5a2062] = _0x494a7c;
                                else {
                                    if (_0x5e915d[_0x31e948(0x1e0)] === _0x31e948(0x44b) && _0x5e915d['options'][_0x31e948(0x2df)](_0x263fc3 => _0x263fc3[_0x31e948(0x4c5)] === _0x494a7c))
                                        _0x279788[_0x5a2062] = _0x494a7c;
                                    else {
                                        if (_0x5e915d[_0x31e948(0x1e0)] === _0x128b40['dWJeM'] && (_0x494a7c === null || Number[_0x31e948(0x190)](_0x494a7c) && _0x494a7c >= 0xa && _0x494a7c <= 0x1e))
                                            _0x279788[_0x5a2062] = _0x494a7c;
                                        else {
                                            if (_0x5e915d['type'] === _0x31e948(0x437) && Number[_0x31e948(0x190)](_0x494a7c) && _0x128b40['DFmgk'](_0x494a7c, _0x5e915d[_0x31e948(0x37e)]) && _0x494a7c <= _0x5e915d[_0x31e948(0x22f)])
                                                _0x279788[_0x5a2062] = _0x494a7c;
                                            else {
                                                if (_0x128b40[_0x31e948(0x43a)](_0x5e915d[_0x31e948(0x1e0)], _0x31e948(0x1ba)) && _0x3b7aa6(_0x494a7c))
                                                    _0x279788[_0x5a2062] = _0x494a7c;
                                                else {
                                                    if (_0x5e915d[_0x31e948(0x1e0)] === _0x31e948(0x115) && Array[_0x31e948(0x439)](_0x494a7c))
                                                        _0x279788[_0x5a2062] = _0x494a7c['filter'](_0x45e304 => typeof _0x45e304 === _0x31e948(0x3db) || Number[_0x31e948(0x1c3)](_0x45e304))[_0x31e948(0x459)](String);
                                                    else {
                                                        if (_0x5e915d[_0x31e948(0x1e0)] === _0x31e948(0x4b1) && Array[_0x31e948(0x439)](_0x494a7c))
                                                            _0x279788[_0x5a2062] = _0x494a7c['filter'](_0x5c5891 => typeof _0x5c5891 === _0x31e948(0x3db) && _0x390c80(_0x2d10a8, _0x5c5891));
                                                        else {
                                                            if (_0x5e915d[_0x31e948(0x1e0)] === _0x128b40[_0x31e948(0x494)] && Array[_0x31e948(0x439)](_0x494a7c))
                                                                _0x279788[_0x5a2062] = _0x494a7c['filter'](_0x31492b => typeof _0x31492b === _0x31e948(0x3db) && _0x390c80(_0x2177a2, _0x31492b));
                                                            else {
                                                                if (_0x128b40[_0x31e948(0x43b)](_0x5e915d['type'], _0x31e948(0x40c)) && Array[_0x31e948(0x439)](_0x494a7c))
                                                                    _0x279788[_0x5a2062] = _0x494a7c[_0x31e948(0x39c)](_0xf841bf => typeof _0xf841bf === 'string' && _0x390c80(_0x56df61, _0xf841bf));
                                                                else {
                                                                    if (_0x128b40[_0x31e948(0x27c)](_0x5e915d['type'], _0x31e948(0x18c)) && Array[_0x31e948(0x439)](_0x494a7c))
                                                                        _0x279788[_0x5a2062] = _0x494a7c['filter'](_0x575279 => typeof _0x575279 === _0x31e948(0x3db) && _0x390c80(_0x298fe9, _0x575279));
                                                                    else {
                                                                        if (_0x5e915d[_0x31e948(0x1e0)] === _0x31e948(0x4c9) && _0x128b40[_0x31e948(0x3cf)](_0x4abb7a, _0x494a7c)) {
                                                                            const _0x5cacf7 = {};
                                                                            for (const _0x541532 of Object[_0x31e948(0x3ba)](_0x494a7c))
                                                                                typeof _0x494a7c[_0x541532] === _0x31e948(0x3db) && _0x494a7c[_0x541532][_0x31e948(0x526)]() && _0x128b40[_0x31e948(0x4ce)](_0x494a7c[_0x541532][_0x31e948(0x247)], 0x1e) && Object[_0x31e948(0x47b)](_0x5cacf7, _0x541532, { 'value': _0x494a7c[_0x541532], 'enumerable': !![], 'configurable': !![], 'writable': !![] });
                                                                            _0x279788[_0x5a2062] = _0x5cacf7;
                                                                        }
                                                                    }
                                                                }
                                                            }
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    } return _0x279788; }
                    function _0x199df7(_0x3f0aef) { try {
                        return _0x3f0aef ? JSON['parse'](_0x3f0aef['valueForKey'](_0x3d912c) || '{}') : {};
                    }
                    catch (_0x24fc64) {
                        return {};
                    } }
                    function _0x4bf756(_0x5598f6, _0x402157) { const _0x5d6bbf = _0x4d36b7; if (!_0x5598f6 || typeof _0x5598f6[_0x5d6bbf(0x22e)] !== _0x5d6bbf(0x211) || !_0x4abb7a(_0x402157))
                        return ![]; try {
                        return _0x5598f6[_0x5d6bbf(0x22e)](JSON[_0x5d6bbf(0x163)](_0x2bd2c1(_0x66657a, _0x128b40[_0x5d6bbf(0x256)](_0x199df7, _0x5598f6), _0x402157)), _0x3d912c) === !![];
                    }
                    catch (_0x4c3fc2) {
                        return ![];
                    } }
                    function _0x16c18e(_0x57adf9) { const _0x5b10f8 = _0x4d36b7, _0x5129b8 = /"(?:\\[\s\S]|[^"\\])*"|-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/g, _0x30ba14 = []; _0x57adf9[_0x5b10f8(0x396)](_0x5129b8, _0x28ed33 => { const _0x3ac603 = _0x5b10f8; if (_0x28ed33[0x0] === '\x22')
                        _0x30ba14['push'](JSON[_0x3ac603(0x33f)](_0x28ed33)); return _0x28ed33; }); let _0x184081, _0xceeec8 = 0x0; do {
                        _0x184081 = _0x5b10f8(0x193) + _0xceeec8++ + '_';
                    } while (_0x30ba14['some'](_0x23b28c => _0x23b28c['includes'](_0x184081))); const _0x3d5660 = Object[_0x5b10f8(0x3e3)](null); let _0x3828c3 = 0x0; const _0x1deb64 = _0x57adf9['replace'](_0x5129b8, _0x5d55bc => { const _0x1451ef = _0x5b10f8; if (_0x5d55bc[0x0] === '\x22')
                        return _0x5d55bc; const _0x432120 = Number(_0x5d55bc); if (Number[_0x1451ef(0x3e8)](_0x432120) && (!Number['isInteger'](_0x432120) || Number[_0x1451ef(0x1c3)](_0x432120)))
                        return _0x5d55bc; const _0x36eb9a = _0x128b40['VAOGi'](_0x184081, _0x3828c3++) + '__'; return _0x3d5660[_0x36eb9a] = _0x5d55bc, JSON['stringify'](_0x36eb9a); }), _0x584923 = JSON[_0x5b10f8(0x33f)](_0x1deb64, (_0x36e084, _0x516129) => typeof _0x516129 === _0x5b10f8(0x3db) && _0x390c80(_0x3d5660, _0x516129) ? Object[_0x5b10f8(0x3b5)]({ 'toJSON': () => _0x516129, 'toString': () => _0x3d5660[_0x516129] }) : _0x516129), _0x372d33 = new RegExp('\x22(' + _0x184081 + _0x128b40[_0x5b10f8(0x47f)], 'g'); return { 'data': _0x584923, 'stringify': _0x117c2e => JSON[_0x5b10f8(0x163)](_0x117c2e)[_0x5b10f8(0x396)](_0x372d33, (_0x5cadca, _0x324e30) => _0x390c80(_0x3d5660, _0x324e30) ? _0x3d5660[_0x324e30] : _0x5cadca) }; }
                    const _0xdcea67 = [{ 'name': _0x4d36b7(0x44a), 'host': 'api.weibo.cn', 'path': _0x128b40[_0x4d36b7(0x3cc)] }, { 'name': _0x4d36b7(0x1ca), 'host': _0x4d36b7(0x19c), 'path': _0x128b40[_0x4d36b7(0x3e2)] }, { 'name': _0x4d36b7(0x1c4), 'host': _0x4d36b7(0x19c), 'path': _0x128b40[_0x4d36b7(0x431)] }, { 'name': _0x4d36b7(0x157), 'host': _0x4d36b7(0x19c), 'path': _0x4d36b7(0x27a) }, { 'name': 'latestFeed', 'host': 'api.weibo.cn', 'path': _0x128b40['qifbd'] }, { 'name': _0x4d36b7(0x1d0), 'host': _0x4d36b7(0x19c), 'path': '/2/flowlist' }, { 'name': 'homeTopMedia', 'host': _0x4d36b7(0x19c), 'path': _0x4d36b7(0x39e) }, { 'name': _0x4d36b7(0x424), 'host': _0x128b40['wRftE'], 'path': _0x4d36b7(0x454) }, { 'name': _0x128b40['StMCM'], 'host': _0x4d36b7(0x19c), 'path': _0x128b40[_0x4d36b7(0x142)] }, { 'name': _0x128b40[_0x4d36b7(0x299)], 'host': 'api.weibo.cn', 'path': _0x4d36b7(0x3f2) }, { 'name': 'detailComments', 'host': 'api.weibo.cn', 'path': _0x4d36b7(0x3fe) }, { 'name': _0x128b40[_0x4d36b7(0x4d5)], 'host': _0x4d36b7(0x19c), 'path': _0x128b40[_0x4d36b7(0x392)] }, { 'name': _0x128b40[_0x4d36b7(0x415)], 'host': _0x4d36b7(0x19c), 'path': _0x4d36b7(0x527) }, { 'name': _0x4d36b7(0x377), 'host': _0x4d36b7(0x19c), 'path': _0x128b40[_0x4d36b7(0x4a5)] }, { 'name': _0x4d36b7(0x219), 'host': _0x4d36b7(0x19c), 'path': '/2/search/finder' }, { 'name': _0x4d36b7(0x2ef), 'host': 'api.weibo.cn', 'path': _0x4d36b7(0x2da) }, { 'name': _0x128b40[_0x4d36b7(0x25d)], 'host': _0x128b40[_0x4d36b7(0x2ac)], 'path': _0x128b40[_0x4d36b7(0x198)] }, { 'name': _0x128b40[_0x4d36b7(0x427)], 'host': 'api.weibo.cn', 'path': _0x128b40[_0x4d36b7(0x498)] }, { 'name': _0x4d36b7(0x4b2), 'host': _0x4d36b7(0x19c), 'path': _0x4d36b7(0x4c3) }, { 'name': _0x128b40[_0x4d36b7(0x2f0)], 'host': 'api.weibo.cn', 'path': _0x4d36b7(0x1bc) }, { 'name': 'searchResults', 'host': _0x4d36b7(0x19c), 'path': _0x4d36b7(0x243) }, { 'name': 'profile', 'host': 'api.weibo.cn', 'path': _0x4d36b7(0x154) }, { 'name': _0x4d36b7(0x245), 'host': _0x4d36b7(0x19c), 'path': _0x4d36b7(0x3f8) }, { 'name': _0x4d36b7(0x42b), 'host': _0x4d36b7(0x19c), 'path': _0x128b40[_0x4d36b7(0x39a)] }, { 'name': 'videoCache', 'host': _0x128b40[_0x4d36b7(0x2ac)], 'path': _0x128b40[_0x4d36b7(0x428)] }, { 'name': _0x4d36b7(0x3ca), 'host': _0x4d36b7(0x19c), 'path': '/2/push/daily' }, { 'name': _0x4d36b7(0x12c), 'host': _0x128b40['wRftE'], 'path': _0x128b40[_0x4d36b7(0x3d0)] }, { 'name': _0x128b40[_0x4d36b7(0x2b4)], 'host': _0x128b40[_0x4d36b7(0x2ac)], 'path': _0x4d36b7(0x1ff) }, { 'name': _0x128b40[_0x4d36b7(0x476)], 'host': _0x128b40['wRftE'], 'path': '/2/guest/push_active' }, { 'name': _0x4d36b7(0x4f9), 'host': _0x128b40[_0x4d36b7(0x2ac)], 'path': _0x128b40[_0x4d36b7(0x52f)] }, { 'name': 'featureFlags', 'host': _0x4d36b7(0x19c), 'path': _0x4d36b7(0x216) }, { 'name': _0x4d36b7(0x21b), 'host': 'api.weibo.cn', 'path': _0x4d36b7(0x308) }, { 'name': _0x128b40[_0x4d36b7(0x4a4)], 'host': _0x4d36b7(0x19c), 'path': _0x4d36b7(0x3c9) }, { 'name': _0x128b40['raZiF'], 'host': _0x4d36b7(0x19c), 'path': _0x4d36b7(0x404) }, { 'name': _0x128b40[_0x4d36b7(0x2aa)], 'host': _0x4d36b7(0x192), 'path': '/v2/ad/preload' }, { 'name': _0x128b40['hqwSA'], 'host': _0x128b40['QeykB'], 'path': _0x4d36b7(0x21d) }, { 'name': _0x4d36b7(0x385), 'host': _0x4d36b7(0x1ed), 'path': '/wbapplua/wbpullad.lua' }];
                    function _0xa1db3e(_0xbce635) { const _0x24cb29 = _0x4d36b7; if (_0x128b40['TnSZL'](typeof _0xbce635, _0x24cb29(0x3db)))
                        return null; const _0x2d790c = /^https?:\/\/([^/?#]+)(\/[^?#]*)?(?:\?[^#]*)?(?:#.*)?$/i['exec'](_0xbce635); if (!_0x2d790c || /[@:]/['test'](_0x2d790c[0x1]))
                        return null; const _0x52da81 = _0x2d790c[0x1][_0x24cb29(0x197)](), _0x29e4d5 = _0x2d790c[0x2] || '/', _0x31bedd = _0xdcea67[_0x24cb29(0x472)](_0x28e6f6 => _0x28e6f6['host'] === _0x52da81 && _0x28e6f6[_0x24cb29(0x50c)] === _0x29e4d5); return _0x31bedd ? _0x31bedd[_0x24cb29(0x32f)] : null; }
                    function _0x16201d(_0x5173aa, _0x6ecfbe) { const _0x45e60a = _0x4d36b7; if (!_0x128b40[_0x45e60a(0x256)](_0x4abb7a, _0x5173aa))
                        return; for (const _0x8599d1 of Object[_0x45e60a(0x3ba)](_0x6ecfbe))
                        if (_0x390c80(_0x5173aa, _0x8599d1) && typeof _0x5173aa[_0x8599d1] === typeof _0x6ecfbe[_0x8599d1])
                            _0x5173aa[_0x8599d1] = _0x6ecfbe[_0x8599d1]; }
                    function _0x4f5c6f(_0x5b0ba9, _0x41e48d) { if (!_0x4abb7a(_0x5b0ba9) || !_0x390c80(_0x5b0ba9, _0x41e48d))
                        return; if (_0x5b0ba9[_0x41e48d] === '1')
                        _0x5b0ba9[_0x41e48d] = '0';
                    else {
                        if (_0x5b0ba9[_0x41e48d] === 0x1)
                            _0x5b0ba9[_0x41e48d] = 0x0;
                        else {
                            if (_0x128b40['QEKVg'](_0x5b0ba9[_0x41e48d], !![]))
                                _0x5b0ba9[_0x41e48d] = ![];
                        }
                    } }
                    function _0x359e97(_0x489486) { const _0xa16625 = _0x4d36b7; if (!_0x128b40[_0xa16625(0x256)](_0x4abb7a, _0x489486))
                        return ![]; return _0x489486[_0xa16625(0x25a)] === !![] || _0x128b40['tWaXc'](_0x489486[_0xa16625(0x362)], 0x1) || _0x489486['promotion']?.[_0xa16625(0x1e0)] === 'ad' || ['广告', '热推'][_0xa16625(0x41b)](_0x489486[_0xa16625(0x180)]) || _0x128b40['CYPxF'](_0x489486[_0xa16625(0x355)]?.[_0xa16625(0x418)]?.[_0xa16625(0x1d3)], 'ad') || _0x128b40['CYPxF'](_0x489486['actionlog']?.[_0xa16625(0x1d3)], 'ad') || _0x489486[_0xa16625(0x42e)]?.[_0xa16625(0x390)] === '广告' || _0x489486[_0xa16625(0x2d9)]?.[_0xa16625(0x390)] === '广告'; }
                    function _0x487f5c(_0x4938ce, _0x27d23e) { const _0x11262b = _0x4d36b7; if (!_0x27d23e || !_0x4abb7a(_0x4938ce))
                        return; if (Array[_0x11262b(0x439)](_0x4938ce['common_struct']))
                        _0x4938ce[_0x11262b(0x1fa)] = _0x4938ce['common_struct']['filter'](_0x36f302 => !_0x359e97(_0x36f302)); const _0x35c672 = _0x4938ce[_0x11262b(0x348)]; if (!_0x4abb7a(_0x35c672) || _0x128b40['TnSZL'](_0x35c672[_0x11262b(0x1e1)], '广告') || !_0x128b40[_0x11262b(0x51d)](_0x1a4ea3, _0x35c672[_0x11262b(0x4fc)]) || typeof _0x35c672[_0x11262b(0x52d)] !== _0x11262b(0x3db) || !_0x35c672[_0x11262b(0x52d)])
                        return; delete _0x4938ce[_0x11262b(0x348)]; if (_0x4938ce[_0x11262b(0x309)]?.[_0x11262b(0x348)]?.[_0x11262b(0x52d)] === _0x35c672[_0x11262b(0x52d)])
                        delete _0x4938ce[_0x11262b(0x309)]['ad_commercial']; const _0x5359fb = _0x4938ce[_0x11262b(0x355)]; _0x128b40[_0x11262b(0x3cf)](_0x1e7a2d, _0x5359fb?.[_0x11262b(0x1ec)]); if (Array[_0x11262b(0x439)](_0x5359fb?.[_0x11262b(0x310)])) {
                        for (const _0x197f94 of _0x5359fb[_0x11262b(0x310)])
                            _0x128b40[_0x11262b(0x51d)](_0x1e7a2d, _0x197f94?.['media_info']);
                    } }
                    function _0x1a4ea3(_0x2a67f7) { const _0x39c3e9 = _0x4d36b7; return typeof _0x2a67f7 === _0x39c3e9(0x3db) && /^sinaweibo:\/\/openadscheme\?[^#]+$/[_0x39c3e9(0x1de)](_0x2a67f7); }
                    function _0x1e7a2d(_0x2ba077) { const _0x4e2041 = _0x4d36b7, _0x460a9f = _0x2ba077?.[_0x4e2041(0x196)]; if (!_0x4abb7a(_0x460a9f?.['smartd_ad_ext']?.[_0x4e2041(0x48c)]))
                        return; if (Object[_0x4e2041(0x3ba)](_0x460a9f)[_0x4e2041(0x247)] === 0x1)
                        delete _0x2ba077['ad_video_param'];
                    else
                        delete _0x460a9f[_0x4e2041(0x46a)]; }
                    function _0x3ddcc7(_0x498be9, _0x36f117, _0x1a9882 = ![]) { const _0x29d55c = _0x4d36b7; if (!_0x4abb7a(_0x498be9))
                        return; _0x487f5c(_0x498be9, _0x1a9882); if (_0x36f117[_0x29d55c(0x42f)] && _0x4abb7a(_0x498be9['bottom_bar_dyna']?.[_0x29d55c(0x528)]?.[_0x29d55c(0x1b4)]))
                        delete _0x498be9[_0x29d55c(0x2bb)][_0x29d55c(0x528)][_0x29d55c(0x1b4)]; if (_0x36f117[_0x29d55c(0x147)] && Array['isArray'](_0x498be9[_0x29d55c(0x355)]?.['media_info']?.[_0x29d55c(0x524)]))
                        _0x498be9[_0x29d55c(0x355)][_0x29d55c(0x1ec)]['play_completion_actions'] = []; }
                    function _0x2d7e02(_0x3dd3b4) { const _0xcdab4d = _0x4d36b7; if (_0x128b40[_0xcdab4d(0x265)](_0x3dd3b4?.[_0xcdab4d(0x468)], _0x128b40[_0xcdab4d(0x3ac)]) || !Array['isArray'](_0x3dd3b4[_0xcdab4d(0x4b0)]?.['modules']))
                        return ![]; return _0x3dd3b4['click'][_0xcdab4d(0x3a8)][_0xcdab4d(0x2df)](_0x5d531b => typeof _0x5d531b?.[_0xcdab4d(0x4e4)] === 'string' && /^sinaweibo:\/\/notifyguidev2(?:[/?#]|$)/[_0xcdab4d(0x1de)](_0x5d531b[_0xcdab4d(0x4e4)])); }
                    function _0x377fe7(_0x32099c, _0x5f285e, _0x862426) { const _0x325ab8 = _0x4d36b7, _0x10ad0d = _0x32099c?.[_0x325ab8(0x1ef)]?.['type'] === 'ad' && (_0x32099c?.[_0x325ab8(0x42e)]?.['content_auth_title'] === '荐读' || _0x32099c?.['content_auth_info_dark']?.[_0x325ab8(0x390)] === '荐读'); return _0x10ad0d ? !_0x5f285e[_0x325ab8(0x241)] : _0x862426 && _0x359e97(_0x32099c); }
                    function _0x487cb2(_0xb0bf88) { const _0x3d8228 = _0x4d36b7; return _0xb0bf88?.['category'] === _0x128b40[_0x3d8228(0x448)] && _0xb0bf88[_0x3d8228(0x1e0)] === _0x3d8228(0x3cd) && _0xb0bf88['header']?.['category'] === _0x128b40[_0x3d8228(0x3ac)] && _0x128b40[_0x3d8228(0x126)](_0xb0bf88[_0x3d8228(0x533)][_0x3d8228(0x1e0)], _0x3d8228(0x523)) && _0x128b40[_0x3d8228(0x14b)](_0xb0bf88[_0x3d8228(0x533)][_0x3d8228(0x523)]?.[_0x3d8228(0x350)], '你可能感兴趣') && Array[_0x3d8228(0x439)](_0xb0bf88[_0x3d8228(0x1a2)]) && _0xb0bf88[_0x3d8228(0x1a2)][_0x3d8228(0x2df)](_0x11b726 => _0x11b726?.['category'] === 'feed' && _0x4abb7a(_0x11b726[_0x3d8228(0x44e)]?.['user'])) && _0xb0bf88[_0x3d8228(0x1a2)][_0x3d8228(0x4d8)](_0x430786 => _0x430786?.[_0x3d8228(0x468)] === _0x3d8228(0x44a) && _0x4abb7a(_0x430786[_0x3d8228(0x44e)]?.[_0x3d8228(0x269)]) || _0x430786?.[_0x3d8228(0x468)] === _0x3d8228(0x289) && _0x430786[_0x3d8228(0x1e0)] === 'span'); }
                    function _0x521f1d(_0xfe0584) { const _0x5d14b9 = _0x4d36b7; return _0x5d14b9(0x514) !== _0x5d14b9(0x514) ? 'unparsed' : _0xfe0584?.['category'] === _0x128b40[_0x5d14b9(0x448)] && _0x128b40[_0x5d14b9(0x26c)](_0xfe0584[_0x5d14b9(0x1e0)], _0x128b40[_0x5d14b9(0x15e)]) && _0xfe0584[_0x5d14b9(0x264)] === _0x128b40[_0x5d14b9(0x51b)] && _0x128b40[_0x5d14b9(0x126)](_0xfe0584[_0x5d14b9(0x3b0)], _0x5d14b9(0x312)) && Array['isArray'](_0xfe0584['items']) && _0xfe0584[_0x5d14b9(0x1a2)]['length'] > 0x0 && _0xfe0584[_0x5d14b9(0x1a2)]['every'](_0x7ab2d8 => _0x7ab2d8?.['category'] === _0x5d14b9(0x4da) && _0x7ab2d8['data']?.['card_type'] === 0x3d && _0x4abb7a(_0x7ab2d8[_0x5d14b9(0x44e)]['user'])); }
                    function _0xc29894(_0x52205a, _0x138e8b, _0x45b936, _0x109553 = ![]) { const _0x15de76 = _0x4d36b7; if (!Array[_0x15de76(0x439)](_0x52205a))
                        return _0x52205a; return _0x52205a[_0x15de76(0x39c)](_0x5607b3 => { const _0x456c95 = _0x15de76; if ('XkLZH' !== _0x456c95(0x33c))
                        try {
                            _0x5208fc?.[_0x456c95(0x22e)](_0x4bbd1e[_0x456c95(0x163)](_0x368ea1), _0x69b674);
                        }
                        catch (_0x234b31) { }
                    else {
                        if (_0x109553 && _0x138e8b[_0x456c95(0x1f8)] && (_0x487cb2(_0x5607b3) || _0x5607b3?.[_0x456c95(0x468)] === _0x128b40['TldjY'] && _0x5607b3[_0x456c95(0x44e)]?.['title']?.[_0x456c95(0x2f8)] === _0x456c95(0x2f7) && _0x4abb7a(_0x5607b3['data']['user'])))
                            return ![];
                        if (_0x109553 && _0x138e8b[_0x456c95(0x1a3)] && _0x521f1d(_0x5607b3))
                            return ![];
                        if (![_0x456c95(0x44a), 'card'][_0x456c95(0x41b)](_0x5607b3?.[_0x456c95(0x468)]) || !_0x128b40[_0x456c95(0x3cf)](_0x4abb7a, _0x5607b3[_0x456c95(0x44e)]))
                            return !![];
                        return !_0x377fe7(_0x5607b3[_0x456c95(0x44e)], _0x138e8b, _0x45b936) && !(_0x128b40[_0x456c95(0x51d)](_0x4abb7a, _0x5607b3['data'][_0x456c95(0x51f)]) && _0x128b40[_0x456c95(0x11e)](_0x377fe7, _0x5607b3[_0x456c95(0x44e)][_0x456c95(0x51f)], _0x138e8b, _0x45b936));
                    } })[_0x15de76(0x459)](_0x53e900 => { const _0x1340d8 = _0x15de76; if (_0x128b40[_0x1340d8(0x43a)](_0x53e900?.[_0x1340d8(0x468)], _0x1340d8(0x3af)) && Array['isArray'](_0x53e900['items']))
                        _0x53e900['items'] = _0xc29894(_0x53e900[_0x1340d8(0x1a2)], _0x138e8b, _0x45b936, _0x109553); return [_0x1340d8(0x44a), _0x1340d8(0x4da)]['includes'](_0x53e900?.['category']) && (_0x487f5c(_0x53e900[_0x1340d8(0x44e)], _0x45b936), _0x128b40[_0x1340d8(0x1e7)](_0x487f5c, _0x53e900['data']?.[_0x1340d8(0x51f)], _0x45b936)), _0x53e900; }); }
                    function _0x53243(_0x586a48, _0x2d9c0e, _0x5e4cd1) { const _0x45b805 = _0x4d36b7, _0x381e8e = { 'znvjv': function (_0x9786de, _0x303f76, _0x454570) { return _0x128b40['XifCh'](_0x9786de, _0x303f76, _0x454570); } }; if (Array[_0x45b805(0x439)](_0x586a48['statuses']))
                        _0x586a48[_0x45b805(0x272)] = _0x586a48[_0x45b805(0x272)][_0x45b805(0x39c)](_0x12e812 => !_0x377fe7(_0x12e812, _0x2d9c0e, _0x5e4cd1))['map'](_0x32e5df => { const _0x52689f = _0x45b805; return _0x381e8e[_0x52689f(0x483)](_0x487f5c, _0x32e5df, _0x5e4cd1), _0x32e5df; }); const _0x3b2db1 = _0x385b26 => _0x385b26['filter'](_0x58174e => !_0x377fe7(_0x58174e, _0x2d9c0e, _0x5e4cd1) && !(_0x4abb7a(_0x58174e?.[_0x45b805(0x51f)]) && _0x377fe7(_0x58174e[_0x45b805(0x51f)], _0x2d9c0e, _0x5e4cd1)))[_0x45b805(0x459)](_0x2d156a => { const _0x59caa7 = _0x45b805; if (_0x128b40[_0x59caa7(0x486)](_0x4abb7a, _0x2d156a) && Array['isArray'](_0x2d156a['card_group']))
                        _0x2d156a['card_group'] = _0x3b2db1(_0x2d156a[_0x59caa7(0x2e3)]); return _0x487f5c(_0x2d156a?.[_0x59caa7(0x51f)], _0x5e4cd1), _0x2d156a; }); if (Array[_0x45b805(0x439)](_0x586a48['cards']))
                        _0x586a48[_0x45b805(0x310)] = _0x3b2db1(_0x586a48[_0x45b805(0x310)]); }
                    function _0x3d9ee5(_0x1c4ffd, _0x41d894, _0xa9277c, _0x55fe76 = ![]) { const _0x184570 = _0x4d36b7; if (!Array['isArray'](_0x1c4ffd))
                        return _0x1c4ffd; const _0x4de7df = []; for (const _0x192f02 of _0x1c4ffd) {
                        if (!_0x128b40[_0x184570(0x486)](_0x4abb7a, _0x192f02)) {
                            _0x4de7df['push'](_0x192f02);
                            continue;
                        }
                        if (_0x55fe76 && _0x41d894['hideHomeFollowRecommendations'] && _0x128b40[_0x184570(0x256)](_0x521f1d, _0x192f02))
                            continue;
                        if (_0x55fe76 && _0x41d894[_0x184570(0x1f8)] && _0x487cb2(_0x192f02))
                            continue;
                        const _0x2a943f = _0x4abb7a(_0x192f02['data']) ? _0x192f02[_0x184570(0x44e)] : null;
                        if (_0x128b40[_0x184570(0x461)](_0x377fe7, _0x2a943f, _0x41d894, _0xa9277c))
                            continue;
                        if (_0x128b40['mLZXv'](_0x192f02['category'], _0x128b40['azsLG']) && _0x4abb7a(_0x2a943f?.[_0x184570(0x51f)]) && _0x377fe7(_0x2a943f[_0x184570(0x51f)], _0x41d894, _0xa9277c))
                            continue;
                        if (_0x55fe76 && _0x41d894['hideHomeInterestPosts'] && _0x192f02[_0x184570(0x468)] === _0x128b40[_0x184570(0x332)] && _0x2a943f?.['title']?.[_0x184570(0x2f8)] === _0x128b40[_0x184570(0x387)] && _0x128b40[_0x184570(0x4bb)](_0x4abb7a, _0x2a943f[_0x184570(0x269)]))
                            continue;
                        const _0x3075f4 = _0x2a943f?.[_0x184570(0x269)]?.[_0x184570(0x1dd)] ?? _0x2a943f?.[_0x184570(0x269)]?.['id'];
                        if (_0x128b40[_0x184570(0x265)](_0x3075f4, undefined) && _0x41d894[_0x184570(0x513)][_0x184570(0x3c3)](String(_0x3075f4)) !== -0x1)
                            continue;
                        if (_0x41d894[_0x184570(0x53c)] && _0x2d7e02(_0x192f02))
                            continue;
                        _0x3ddcc7(_0x2a943f, _0x41d894, _0xa9277c);
                        if (_0x192f02[_0x184570(0x468)] === _0x184570(0x4da))
                            _0x128b40[_0x184570(0x4e6)](_0x487f5c, _0x2a943f?.['mblog'], _0xa9277c);
                        if (Array['isArray'](_0x192f02[_0x184570(0x1a2)]))
                            _0x192f02['items'] = _0x3d9ee5(_0x192f02['items'], _0x41d894, _0xa9277c, _0x55fe76);
                        _0x4de7df[_0x184570(0x3dc)](_0x192f02);
                    } return _0x4de7df; }
                    function _0x485065(_0x4fa08b, _0x38c5d9, _0x50525e, _0x52ce9e = ![]) { const _0x3de019 = _0x4d36b7; if (Array[_0x3de019(0x439)](_0x4fa08b['items']))
                        _0x4fa08b['items'] = _0x3d9ee5(_0x4fa08b[_0x3de019(0x1a2)], _0x38c5d9, _0x50525e, _0x52ce9e); _0x53243(_0x4fa08b, _0x38c5d9, _0x50525e); }
                    function _0x3acac3(_0x4c30fa) { const _0x210327 = _0x4d36b7, _0x2c8c03 = { 'enWfC': function (_0x3a9673) { return _0x128b40['hzuMo'](_0x3a9673); } }; if (_0x359e97(_0x4c30fa))
                        return !![]; const _0x563cd1 = _0x4c30fa?.['scheme']; if (typeof _0x563cd1 !== 'string' || !/^sinaweibo:\/\/browser\?[^#]+$/['test'](_0x563cd1))
                        return ![]; const _0x19150a = _0x563cd1['slice'](_0x563cd1[_0x210327(0x3c3)]('?') + 0x1)['split']('&')[_0x210327(0x39c)](_0x261f36 => _0x261f36[_0x210327(0x1f9)](_0x210327(0x3c4))); if (_0x19150a[_0x210327(0x247)] !== 0x1)
                        return ![]; try {
                        if (_0x210327(0x205) !== _0x128b40[_0x210327(0x4df)]) {
                            const _0x59d78f = _0xd58b6c(_0x8b190b?.[_0x210327(0x395)]);
                            return !(_0x59d78f && _0x59d78f === _0x2439a9(_0x399599?.['action_log']?.[_0x210327(0x203)]) && _0x128b40[_0x210327(0x26c)](_0x3fbceb[_0x210327(0x49f)][_0x210327(0x45c)], 0x2b7) && _0xad1c36['action_log'][_0x210327(0x419)] === 0x1 && typeof _0xd953da['pic'] === 'string' && _0xee438d[_0x210327(0x2c5)]['length'] > 0x0 && typeof _0x4eb813['scheme'] === _0x210327(0x3db) && _0x5d8a43[_0x210327(0x4e4)][_0x210327(0x247)] > 0x0);
                        }
                        else
                            return /^https:\/\/pages\.tmall\.com\/wow\/[^?#\s\\]+(?:[?#]|$)/i[_0x210327(0x1de)](decodeURIComponent(_0x19150a[0x0][_0x210327(0x2dc)](0x4)));
                    }
                    catch (_0xf1b43) {
                        if (_0x210327(0x1b8) === 'WwKVz')
                            return ![];
                        else {
                            _0x2c8c03[_0x210327(0x26e)](_0x2a4e19);
                            return;
                        }
                    } }
                    function _0x201872(_0x1c5fc8) { const _0x4febd4 = _0x4d36b7; for (const _0x4a8838 of _0x1c5fc8) {
                        if ('HvQbl' === _0x4febd4(0x302)) {
                            _0x128b40['YKfsU'](_0x52ecf8, _0x36120a);
                            return;
                        }
                        else {
                            if (_0x4a8838?.[_0x4febd4(0x468)] === _0x4febd4(0x3af) && Array[_0x4febd4(0x439)](_0x4a8838[_0x4febd4(0x1a2)]))
                                _0x201872(_0x4a8838[_0x4febd4(0x1a2)]);
                            if (_0x4a8838?.[_0x4febd4(0x468)] !== _0x128b40[_0x4febd4(0x4e2)] || _0x4a8838[_0x4febd4(0x44e)]?.[_0x4febd4(0x199)] !== 0xc4)
                                continue;
                            for (const _0x4ec0c8 of [_0x128b40[_0x4febd4(0x19d)], _0x4febd4(0x46e)]) {
                                if (Array[_0x4febd4(0x439)](_0x4a8838['data'][_0x4ec0c8]))
                                    _0x4a8838[_0x4febd4(0x44e)][_0x4ec0c8] = _0x4a8838[_0x4febd4(0x44e)][_0x4ec0c8][_0x4febd4(0x39c)](_0x255345 => !_0x3acac3(_0x255345));
                            }
                        }
                    } }
                    function _0x3032ee(_0x3c03ed, _0xc12be6) { const _0x4ab26e = _0x4d36b7, _0x50b00b = _0x3c03ed['pageData']; if (_0x50b00b?.[_0x4ab26e(0x3aa)] !== _0x4ab26e(0x137) || _0x128b40[_0x4ab26e(0x265)](typeof _0x50b00b[_0x4ab26e(0x13c)], _0x4ab26e(0x3db)) || !/^102803_[\w-]+$/[_0x4ab26e(0x1de)](_0x50b00b[_0x4ab26e(0x13c)]) || !Array['isArray'](_0x3c03ed[_0x4ab26e(0x1a2)]))
                        return; _0x3c03ed[_0x4ab26e(0x1a2)] = _0xc29894(_0x3c03ed[_0x4ab26e(0x1a2)], _0xc12be6, _0xc12be6['removeFeedAds']); if (_0xc12be6[_0x4ab26e(0x28a)])
                        _0x201872(_0x3c03ed[_0x4ab26e(0x1a2)]); }
                    function _0x3ce8c9(_0x16c1b4) { const _0x2e8116 = _0x4d36b7, _0x1aa9e5 = _0x16c1b4?.[_0x2e8116(0x44e)], _0x4fb747 = _0x1aa9e5?.['wboxParam']?.[_0x2e8116(0x1a7)]; return _0x128b40['KTCZU'](_0x16c1b4?.[_0x2e8116(0x468)], 'wboxcard') && _0x1aa9e5?.['card_type'] === 0xec && _0x128b40[_0x2e8116(0x43a)](_0x1aa9e5['is_detail'], !![]) && _0x1aa9e5['is_ad_card'] === 0x1 && _0x4abb7a(_0x4fb747) && Number[_0x2e8116(0x1c3)](_0x4fb747[_0x2e8116(0x199)]) && _0x4fb747[_0x2e8116(0x199)] > 0x0 && _0x128b40[_0x2e8116(0x27c)](_0x4fb747[_0x2e8116(0x521)], 0x1); }
                    function _0x44aebf(_0x2edb11) { const _0xca6bbb = _0x4d36b7, _0x2a0879 = _0x2edb11?.['data']; return _0x128b40[_0xca6bbb(0x43b)](_0x2edb11?.['category'], _0xca6bbb(0x4da)) && _0x2a0879?.[_0xca6bbb(0x199)] === 0x16 && _0x2a0879[_0xca6bbb(0x128)] === !![] && _0x128b40[_0xca6bbb(0x19e)](_0x2a0879[_0xca6bbb(0x15c)], 0x1) && Array[_0xca6bbb(0x439)](_0x2a0879[_0xca6bbb(0x1ee)]) && _0x2a0879[_0xca6bbb(0x1ee)][_0xca6bbb(0x247)] > 0x0 && _0x2a0879[_0xca6bbb(0x1ee)][_0xca6bbb(0x4d8)](_0x27ab40 => _0x4abb7a(_0x27ab40) && typeof _0x27ab40[_0xca6bbb(0x2c5)] === _0xca6bbb(0x3db) && typeof _0x27ab40[_0xca6bbb(0x4e4)] === _0xca6bbb(0x3db)) && typeof _0x2a0879[_0xca6bbb(0x4e4)] === _0x128b40[_0xca6bbb(0x16d)]; }
                    function _0x3b8474(_0x142a10) { const _0x2fcf65 = _0x4d36b7, _0xcb3070 = _0x142a10?.[_0x2fcf65(0x44e)], _0x232032 = _0xcb3070?.['promotion']; return _0x142a10?.[_0x2fcf65(0x468)] === _0x2fcf65(0x4da) && _0xcb3070?.['card_type'] === 0xe6 && _0x232032?.['direct_send'] === 0x1 && typeof _0x232032[_0x2fcf65(0x44d)]?.['adid'] === _0x128b40[_0x2fcf65(0x16d)] && _0x232032[_0x2fcf65(0x44d)][_0x2fcf65(0x52d)][_0x2fcf65(0x247)] > 0x0 && typeof _0xcb3070['pic_info']?.[_0x2fcf65(0x275)] === _0x2fcf65(0x3db) && /^https:\/\//['test'](_0xcb3070[_0x2fcf65(0x1f6)][_0x2fcf65(0x275)]) && _0x1a4ea3(_0xcb3070[_0x2fcf65(0x1f6)]['scheme']); }
                    function _0x2b93fa(_0x42538d) { const _0x4670cf = _0x4d36b7, _0x12bfb6 = _0x42538d?.['data']; return _0x42538d?.[_0x4670cf(0x468)] === _0x4670cf(0x4da) && _0x12bfb6?.[_0x4670cf(0x128)] === !![] && _0x12bfb6[_0x4670cf(0x521)] === 0x1 && Number['isSafeInteger'](_0x12bfb6[_0x4670cf(0x199)]) && _0x12bfb6[_0x4670cf(0x199)] > 0x0 && Array[_0x4670cf(0x439)](_0x12bfb6[_0x4670cf(0x1ef)]?.[_0x4670cf(0x38e)]) && _0x12bfb6[_0x4670cf(0x1ef)]['monitor_url'][_0x4670cf(0x2df)](_0x25fd1b => _0x4abb7a(_0x25fd1b) && typeof _0x25fd1b['wb_real_expo'] === _0x4670cf(0x3db) && _0x25fd1b['wb_real_expo'][_0x4670cf(0x247)] > 0x0); }
                    function _0x33ff93(_0x387ea5) { const _0x5dd678 = _0x4d36b7; return _0x4abb7a(_0x387ea5) && _0x387ea5[_0x5dd678(0x264)] === _0x5dd678(0x3f7) && _0x128b40['ePEeX'](_0x387ea5[_0x5dd678(0x511)], _0x128b40[_0x5dd678(0x4aa)]) && Number['isSafeInteger'](_0x387ea5['commercial_id']) && _0x387ea5[_0x5dd678(0x2c3)] > 0x0 && Array[_0x5dd678(0x439)](_0x387ea5[_0x5dd678(0x366)]) && _0x387ea5[_0x5dd678(0x366)]['some'](_0x523b29 => _0x4abb7a(_0x523b29) && _0x523b29['actionlog']?.[_0x5dd678(0x1d3)] === 'ad'); }
                    function _0x283c35(_0x1aad6f) { const _0xfc1406 = _0x4d36b7; if (!_0x4abb7a(_0x1aad6f) || !Array[_0xfc1406(0x439)](_0x1aad6f[_0xfc1406(0x195)]))
                        return; _0x1aad6f[_0xfc1406(0x195)] = _0x1aad6f['comments'][_0xfc1406(0x39c)](_0x2efe3c => !_0x33ff93(_0x2efe3c)); for (const _0x1ce34f of _0x1aad6f[_0xfc1406(0x195)])
                        _0x283c35(_0x1ce34f); }
                    function _0x1f8e60(_0x343746, _0x2f3458) { const _0x2c1069 = _0x4d36b7; if (!Array[_0x2c1069(0x439)](_0x343746))
                        return _0x343746; return _0x343746['filter'](_0x3ab6bc => { const _0x2c5399 = _0x2c1069; if (!_0x4abb7a(_0x3ab6bc))
                        return !![]; if (_0x3ab6bc[_0x2c5399(0x468)] === _0x128b40['Masaj'] && _0x128b40[_0x2c5399(0x4ae)](_0x3ab6bc[_0x2c5399(0x1e0)], _0x128b40[_0x2c5399(0x1f7)]) && _0x128b40[_0x2c5399(0x116)](_0x33ff93, _0x3ab6bc[_0x2c5399(0x44e)]))
                        return ![]; if (_0x2f3458[_0x2c5399(0x478)] && _0x128b40[_0x2c5399(0x27c)](_0x3ab6bc['category'], _0x2c5399(0x4da)) && _0x128b40[_0x2c5399(0x126)](_0x3ab6bc[_0x2c5399(0x44e)]?.[_0x2c5399(0x199)], 0xec) && _0x3ab6bc[_0x2c5399(0x44e)]['readtimetype'] === 'ai_summary_entrance' && _0x128b40['VZNqS'](_0x4abb7a, _0x3ab6bc[_0x2c5399(0x44e)]['wboxParam']) && Array['isArray'](_0x3ab6bc[_0x2c5399(0x44e)]['wboxParam'][_0x2c5399(0x23c)]))
                        return ![]; if (_0x3ce8c9(_0x3ab6bc) || _0x2b93fa(_0x3ab6bc))
                        return ![]; if (_0x44aebf(_0x3ab6bc))
                        return ![]; if (_0x2f3458['hideDetailFanGuide'] && _0x3ab6bc[_0x2c5399(0x468)] === _0x2c5399(0x261) && _0x3ab6bc[_0x2c5399(0x1e0)] === _0x128b40['DyHsO'] && _0x128b40[_0x2c5399(0x43b)](_0x3ab6bc['data']?.[_0x2c5399(0x136)], 0x3) && _0x128b40[_0x2c5399(0x14b)](_0x3ab6bc[_0x2c5399(0x44e)][_0x2c5399(0x2d4)], 0x0) && typeof _0x3ab6bc[_0x2c5399(0x44e)][_0x2c5399(0x430)] === _0x2c5399(0x3db) && _0x3ab6bc['data'][_0x2c5399(0x430)][_0x2c5399(0x41b)](_0x128b40['quOVx']) && Array['isArray'](_0x3ab6bc[_0x2c5399(0x44e)][_0x2c5399(0x3a0)]) && _0x128b40[_0x2c5399(0x257)](typeof _0x3ab6bc[_0x2c5399(0x44e)][_0x2c5399(0x11c)], _0x128b40[_0x2c5399(0x16d)]) && /^sinaweibo:\/\/cardlist\?/[_0x2c5399(0x1de)](_0x3ab6bc[_0x2c5399(0x44e)][_0x2c5399(0x11c)]))
                        return ![]; if (_0x3ab6bc[_0x2c5399(0x468)] === _0x128b40[_0x2c5399(0x448)] && _0x3ab6bc[_0x2c5399(0x1e0)] === _0x2c5399(0x3cd) && _0x3ab6bc['header']?.[_0x2c5399(0x468)] === _0x2c5399(0x289) && _0x3ab6bc[_0x2c5399(0x533)][_0x2c5399(0x1e0)] === _0x128b40[_0x2c5399(0x1d4)] && _0x128b40[_0x2c5399(0x43b)](_0x3ab6bc[_0x2c5399(0x533)][_0x2c5399(0x523)]?.[_0x2c5399(0x350)], _0x2c5399(0x481)) && Array[_0x2c5399(0x439)](_0x3ab6bc[_0x2c5399(0x1a2)]) && _0x3ab6bc[_0x2c5399(0x1a2)][_0x2c5399(0x2df)](_0x44aebf) && _0x3ab6bc[_0x2c5399(0x1a2)][_0x2c5399(0x4d8)](_0x546859 => _0x44aebf(_0x546859) || _0x546859?.[_0x2c5399(0x468)] === _0x2c5399(0x4da) && _0x546859[_0x2c5399(0x44e)]?.['card_type'] === 0x8f && _0x546859['data'][_0x2c5399(0x128)] === !![]))
                        return ![]; if (_0x2f3458[_0x2c5399(0x4c7)] && _0x3ab6bc[_0x2c5399(0x468)] === _0x128b40[_0x2c5399(0x299)] && _0x128b40[_0x2c5399(0x159)](_0x3ab6bc[_0x2c5399(0x1e0)], _0x128b40['YaHEV']))
                        return ![]; if (_0x2f3458[_0x2c5399(0x360)] && _0x3ab6bc[_0x2c5399(0x468)] === _0x128b40[_0x2c5399(0x4e2)] && _0x3ab6bc['data']?.[_0x2c5399(0x199)] === 0xe3 && _0x128b40[_0x2c5399(0x126)](_0x3ab6bc['data'][_0x2c5399(0x128)], !![]) && _0x3ab6bc['data'][_0x2c5399(0x30a)] === 0x1 && _0x128b40[_0x2c5399(0x43b)](typeof _0x3ab6bc[_0x2c5399(0x44e)][_0x2c5399(0x4f6)], _0x2c5399(0x3db)) && /^此条微博有\d+个铁粉参与互动$/[_0x2c5399(0x1de)](_0x3ab6bc[_0x2c5399(0x44e)][_0x2c5399(0x4f6)]) && _0x3ab6bc[_0x2c5399(0x44e)][_0x2c5399(0x183)]?.[_0x2c5399(0x1e0)] === _0x2c5399(0x167) && _0x3ab6bc[_0x2c5399(0x44e)][_0x2c5399(0x183)][_0x2c5399(0x32f)] === '评论')
                        return ![]; if (_0x2f3458['hideDetailHotSearch'] && _0x3ab6bc[_0x2c5399(0x468)] === _0x2c5399(0x4da) && _0x3ab6bc['data']?.['card_type'] === 0xf8 && _0x3ab6bc[_0x2c5399(0x44e)]['is_detail'] === !![] && _0x3ab6bc[_0x2c5399(0x44e)]['itemid'] === _0x2c5399(0x3fc) && _0x3ab6bc[_0x2c5399(0x44e)][_0x2c5399(0x500)] === _0x2c5399(0x506) && Array[_0x2c5399(0x439)](_0x3ab6bc['data'][_0x2c5399(0x218)]))
                        return ![]; if (_0x2f3458['hideDetailFollowRecommendations'] && _0x3ab6bc[_0x2c5399(0x468)] === _0x128b40[_0x2c5399(0x448)] && _0x3ab6bc[_0x2c5399(0x1e0)] === _0x128b40[_0x2c5399(0x21c)] && Array[_0x2c5399(0x439)](_0x3ab6bc['items']) && _0x128b40[_0x2c5399(0x452)](_0x3ab6bc[_0x2c5399(0x1a2)][_0x2c5399(0x247)], 0x2) && _0x3ab6bc[_0x2c5399(0x1a2)][0x0]?.['category'] === 'card' && _0x128b40[_0x2c5399(0x43a)](_0x3ab6bc['items'][0x0][_0x2c5399(0x44e)]?.[_0x2c5399(0x199)], 0x4) && _0x3ab6bc[_0x2c5399(0x1a2)][0x0][_0x2c5399(0x44e)][_0x2c5399(0x128)] === !![] && _0x3ab6bc['items'][0x0][_0x2c5399(0x44e)][_0x2c5399(0x4f6)] === _0x2c5399(0x315) && _0x3ab6bc['items'][0x1]?.[_0x2c5399(0x468)] === _0x2c5399(0x4da) && _0x3ab6bc[_0x2c5399(0x1a2)][0x1]['data']?.[_0x2c5399(0x199)] === 0x56 && _0x3ab6bc['items'][0x1]['data'][_0x2c5399(0x128)] === !![] && Array[_0x2c5399(0x439)](_0x3ab6bc[_0x2c5399(0x1a2)][0x1][_0x2c5399(0x44e)][_0x2c5399(0x416)]) && _0x3ab6bc[_0x2c5399(0x1a2)][0x1][_0x2c5399(0x44e)]['sub_cards'][_0x2c5399(0x247)] > 0x0 && _0x3ab6bc[_0x2c5399(0x1a2)][0x1][_0x2c5399(0x44e)][_0x2c5399(0x416)][_0x2c5399(0x4d8)](_0x4922ff => _0x4922ff?.[_0x2c5399(0x199)] === 0x3d && _0x4abb7a(_0x4922ff[_0x2c5399(0x269)])))
                        return ![]; const _0x5deaf2 = _0x128b40[_0x2c5399(0x126)](_0x3ab6bc['category'], 'detail') && _0x128b40[_0x2c5399(0x236)](_0x3ab6bc[_0x2c5399(0x1e0)], _0x128b40['NHseg']) ? _0x3ab6bc[_0x2c5399(0x44e)]?.[_0x2c5399(0x3ea)] : _0x3ab6bc['category'] === _0x2c5399(0x44a) ? _0x3ab6bc['data'] : null; if (_0x128b40['XqkOb'](_0x3ab6bc[_0x2c5399(0x468)], _0x128b40[_0x2c5399(0x299)]) && _0x3ab6bc['type'] === _0x128b40[_0x2c5399(0x51b)] && _0x4abb7a(_0x5deaf2) && ['广告', '廣告', '热推', '熱推'][_0x2c5399(0x41b)](_0x3ab6bc[_0x2c5399(0x44e)]?.[_0x2c5399(0x260)]))
                        return ![]; if (_0x4abb7a(_0x5deaf2) && _0x128b40[_0x2c5399(0x461)](_0x377fe7, _0x5deaf2, _0x2f3458, _0x2f3458[_0x2c5399(0x22a)]))
                        return ![]; if (!_0x2f3458[_0x2c5399(0x177)]) {
                        if (_0x128b40[_0x2c5399(0x267)](_0x3ab6bc[_0x2c5399(0x468)], _0x128b40[_0x2c5399(0x299)]) && _0x3ab6bc[_0x2c5399(0x1e0)] === _0x128b40['NHseg'] && _0x3ab6bc[_0x2c5399(0x44e)]?.['adType'] === '推荐' && _0x128b40['sLctx'](_0x3ab6bc[_0x2c5399(0x44e)][_0x2c5399(0x34c)], !![]) && _0x4abb7a(_0x3ab6bc[_0x2c5399(0x44e)]['blog']))
                            return ![];
                        if (_0x3ab6bc['category'] === _0x2c5399(0x3af) && _0x3ab6bc[_0x2c5399(0x1e0)] === 'vertical' && _0x128b40['sUQpZ'](_0x3ab6bc[_0x2c5399(0x533)]?.[_0x2c5399(0x468)], 'cell') && _0x3ab6bc[_0x2c5399(0x533)][_0x2c5399(0x1e0)] === _0x2c5399(0x523) && _0x3ab6bc['header'][_0x2c5399(0x523)]?.[_0x2c5399(0x350)] === _0x2c5399(0x481) && Array[_0x2c5399(0x439)](_0x3ab6bc['items']) && _0x3ab6bc[_0x2c5399(0x1a2)][_0x2c5399(0x2df)](_0x20976e => _0x20976e?.[_0x2c5399(0x468)] === 'card' && _0x20976e[_0x2c5399(0x44e)]?.[_0x2c5399(0x199)] === 0xa && _0x20976e['data']['is_detail'] === !![] && _0x4abb7a(_0x20976e['data']['user'])) && _0x3ab6bc[_0x2c5399(0x1a2)][_0x2c5399(0x4d8)](_0x23eec5 => _0x23eec5?.[_0x2c5399(0x468)] === 'card' && [0xa, 0x8f][_0x2c5399(0x41b)](_0x23eec5[_0x2c5399(0x44e)]?.[_0x2c5399(0x199)]) && _0x23eec5[_0x2c5399(0x44e)][_0x2c5399(0x128)] === !![]))
                            return ![];
                    } return !![]; })[_0x2c1069(0x459)](_0x1e6186 => { const _0x4b203e = _0x2c1069; if (_0x128b40[_0x4b203e(0x256)](_0x4abb7a, _0x1e6186) && Array[_0x4b203e(0x439)](_0x1e6186[_0x4b203e(0x1a2)]))
                        _0x1e6186['items'] = _0x128b40['QVSUH'](_0x1f8e60, _0x1e6186[_0x4b203e(0x1a2)], _0x2f3458); if (_0x1e6186?.[_0x4b203e(0x468)] === _0x128b40[_0x4b203e(0x299)] && _0x1e6186[_0x4b203e(0x1e0)] === _0x4b203e(0x3f7))
                        _0x128b40[_0x4b203e(0x1fb)](_0x283c35, _0x1e6186[_0x4b203e(0x44e)]); if (_0x128b40['djRpV'](_0x1e6186?.[_0x4b203e(0x468)], _0x4b203e(0x261)) && _0x1e6186[_0x4b203e(0x1e0)] === _0x128b40[_0x4b203e(0x51b)])
                        _0x3ddcc7(_0x1e6186[_0x4b203e(0x44e)]?.[_0x4b203e(0x3ea)], _0x2f3458, _0x2f3458[_0x4b203e(0x22a)]);
                    else {
                        if (_0x1e6186?.[_0x4b203e(0x468)] === 'feed')
                            _0x3ddcc7(_0x1e6186[_0x4b203e(0x44e)], _0x2f3458, _0x2f3458['removeDetailAds']);
                    } return _0x1e6186; }); }
                    function _0x2a5295(_0x388438, _0x5395e8) { const _0x70fd30 = _0x4d36b7; if (_0x5395e8[_0x70fd30(0x129)] && Array[_0x70fd30(0x439)](_0x388438[_0x70fd30(0x164)]?.['searchBarContent']))
                        _0x388438[_0x70fd30(0x164)][_0x70fd30(0x489)] = []; }
                    function _0x18fff6(_0x15e9bd, _0x39d328, _0x10200c) { const _0x451533 = _0x4d36b7, _0xad84e5 = { 'TdAnZ': function (_0x489db6, _0x4c0e84) { return _0x489db6 === _0x4c0e84; }, 'GXzrG': _0x451533(0x3db), 'dPMaf': 'profileme_mine', 'NtLGj': function (_0x18f2b7, _0x2d3d2d) { const _0x5c9d23 = _0x451533; return _0x128b40[_0x5c9d23(0x3e4)](_0x18f2b7, _0x2d3d2d); }, 'xUspd': _0x451533(0x3de), 'SZLEO': _0x128b40[_0x451533(0x1dc)], 'JOOvU': function (_0x509009, _0xc39008) { return _0x128b40['fxOFE'](_0x509009, _0xc39008); }, 'oksZq': function (_0x12d062, _0x3afe86) { return _0x12d062 === _0x3afe86; }, 'XfViX': function (_0x139668, _0x4f7fb7) { return _0x139668 === _0x4f7fb7; }, 'QFABD': function (_0x18b90e, _0x316ebd) { return _0x18b90e === _0x316ebd; } }; if (_0x451533(0x3bf) === _0x451533(0x2ae))
                        _0x23a8a7[_0x451533(0x1a2)] = [], _0x128b40[_0x451533(0x1e7)](_0x5ace62, _0x312654[_0x451533(0x40f)], { 'noMore': !![] });
                    else {
                        const _0x2f9e82 = (_0x56ff1c, _0x580a22) => { const _0xe33dd3 = _0x451533; if (!Array[_0xe33dd3(0x439)](_0x56ff1c))
                            return _0x56ff1c; let _0x198f60 = ![]; const _0x2a819f = []; for (const _0x382673 of _0x56ff1c) {
                            const _0x17afb0 = _0x382673?.[_0xe33dd3(0x468)] === _0xe33dd3(0x4da) && _0x4abb7a(_0x382673[_0xe33dd3(0x44e)]) ? _0x382673[_0xe33dd3(0x44e)] : null;
                            if (_0x580a22 && _0x39d328['removeDiscoveryAds'] && _0x17afb0?.[_0xe33dd3(0x199)] === 0x13 && _0xad84e5[_0xe33dd3(0x170)](_0x17afb0[_0xe33dd3(0x395)], _0xad84e5[_0xe33dd3(0x42c)]) && _0xad84e5[_0xe33dd3(0x170)](_0x17afb0['posid'], _0xe33dd3(0x4d7)) && Array[_0xe33dd3(0x439)](_0x17afb0[_0xe33dd3(0x3af)])) {
                                if (_0xad84e5['TdAnZ'](_0xad84e5[_0xe33dd3(0x24c)], 'jrjRD')) {
                                    const _0xc62c2f = _0x37198c => typeof _0x37198c === _0xe33dd3(0x3db) ? _0x37198c[_0xe33dd3(0x2a8)](/(?:^|[&|])adid=([^&|]+)/)?.[0x1] : undefined, _0x54bcf1 = _0x17afb0[_0xe33dd3(0x3af)]['length'];
                                    _0x17afb0[_0xe33dd3(0x3af)] = _0x17afb0[_0xe33dd3(0x3af)][_0xe33dd3(0x39c)](_0x3991df => { const _0x2db6eb = _0xe33dd3, _0x37bd0a = _0xc62c2f(_0x3991df?.[_0x2db6eb(0x395)]); return !(_0x37bd0a && _0x37bd0a === _0xc62c2f(_0x3991df?.['action_log']?.[_0x2db6eb(0x203)]) && _0x3991df[_0x2db6eb(0x49f)][_0x2db6eb(0x45c)] === 0x2b7 && _0x3991df['action_log'][_0x2db6eb(0x419)] === 0x1 && _0xad84e5['TdAnZ'](typeof _0x3991df[_0x2db6eb(0x2c5)], 'string') && _0x3991df[_0x2db6eb(0x2c5)][_0x2db6eb(0x247)] > 0x0 && typeof _0x3991df[_0x2db6eb(0x4e4)] === _0xad84e5['GXzrG'] && _0x3991df[_0x2db6eb(0x4e4)]['length'] > 0x0); });
                                    if (_0x17afb0[_0xe33dd3(0x3af)][_0xe33dd3(0x247)] !== _0x54bcf1 && !_0x17afb0[_0xe33dd3(0x3af)]['length']) {
                                        _0x198f60 = !![];
                                        continue;
                                    }
                                }
                                else {
                                    if (_0x403d0e(_0x186364) && _0x241827[_0xe33dd3(0x439)](_0x477e67[_0xe33dd3(0x1a2)]))
                                        _0x598732[_0xe33dd3(0x1a2)] = _0x5cd4ab(_0x548b4c[_0xe33dd3(0x1a2)]);
                                    if (_0x61a77a?.[_0xe33dd3(0x2b5)] === _0xad84e5[_0xe33dd3(0x470)] && _0xad84e5[_0xe33dd3(0x2f4)](_0x4448ea, _0xe33dd3(0x4bf)) && _0x4b4faa(_0x5b8a75[_0xe33dd3(0x533)]))
                                        delete _0x18c82a[_0xe33dd3(0x533)]['vipView'];
                                    return _0x514207;
                                }
                            }
                            if (_0x39d328[_0xe33dd3(0x29d)] && _0x17afb0?.[_0xe33dd3(0x199)] === 0xce && _0xad84e5[_0xe33dd3(0x3c2)](_0x17afb0['promotion']?.['ad'], 'ad') && _0xad84e5[_0xe33dd3(0x223)](typeof _0x17afb0[_0xe33dd3(0x52d)], _0xe33dd3(0x3db)) && _0x17afb0[_0xe33dd3(0x52d)]['length'] > 0x0 && _0xad84e5[_0xe33dd3(0x170)](_0x17afb0[_0xe33dd3(0x1ef)]['id'], _0x17afb0['adid']) && Array[_0xe33dd3(0x439)](_0x17afb0['items'])) {
                                if (_0xad84e5['TdAnZ'](_0xe33dd3(0x4dd), _0xe33dd3(0x38a))) {
                                    const _0x96c6d2 = {};
                                    for (const _0x2d8237 of _0x36fbe7[_0xe33dd3(0x3ba)](_0x202784))
                                        typeof _0x130d2d[_0x2d8237] === _0xe33dd3(0x3db) && _0x4f22b5[_0x2d8237]['trim']() && _0x4e28e0[_0x2d8237][_0xe33dd3(0x247)] <= 0x1e && _0x192bcf[_0xe33dd3(0x47b)](_0x96c6d2, _0x2d8237, { 'value': _0x3db77d[_0x2d8237], 'enumerable': !![], 'configurable': !![], 'writable': !![] });
                                    _0x74727b[_0x16967a] = _0x96c6d2;
                                }
                                else {
                                    _0x198f60 = !![];
                                    continue;
                                }
                            }
                            if (_0x17afb0 && (_0x580a22 && (_0x39d328[_0xe33dd3(0x1aa)] && _0x17afb0[_0xe33dd3(0x199)] === 0x11 && typeof _0x17afb0['itemid'] === _0xad84e5['GXzrG'] && /(?:^|\|)cate_type:hotword(?:\||$)/[_0xe33dd3(0x1de)](_0x17afb0[_0xe33dd3(0x395)]) && Array[_0xe33dd3(0x439)](_0x17afb0[_0xe33dd3(0x3af)]) || _0x39d328[_0xe33dd3(0x2a9)] && _0x17afb0[_0xe33dd3(0x199)] === 0x76 && _0x17afb0[_0xe33dd3(0x395)] === _0xe33dd3(0x399) && Array['isArray'](_0x17afb0[_0xe33dd3(0x1a2)]) || _0x39d328[_0xe33dd3(0x2d7)] && _0x17afb0[_0xe33dd3(0x199)] === 0x65 && _0x17afb0[_0xe33dd3(0x50a)] === _0xe33dd3(0x1cc) || _0x39d328[_0xe33dd3(0x297)] && _0x17afb0[_0xe33dd3(0x199)] === 0xd9 && _0x17afb0[_0xe33dd3(0x50a)] === '1073' && _0x4abb7a(_0x17afb0['text'])) || !_0x580a22 && _0x39d328['hideDiscoveryFeedTopicLinks'] && _0xad84e5[_0xe33dd3(0x466)](_0x17afb0[_0xe33dd3(0x199)], 0x65) && _0xad84e5[_0xe33dd3(0x223)](_0x17afb0['cate_id'], _0xe33dd3(0x48a)))) {
                                _0x198f60 = !![];
                                continue;
                            }
                            if (_0x580a22 && _0x17afb0?.[_0xe33dd3(0x199)] === 0x11 && typeof _0x17afb0[_0xe33dd3(0x395)] === _0xe33dd3(0x3db) && /(?:^|\|)cate_type:hotword(?:\||$)/[_0xe33dd3(0x1de)](_0x17afb0[_0xe33dd3(0x395)]) && Array['isArray'](_0x17afb0['group']) && [0x1, 0x2][_0xe33dd3(0x41b)](_0x17afb0[_0xe33dd3(0x1b0)]) && [0x1, 0x2][_0xe33dd3(0x41b)](_0x39d328[_0xe33dd3(0x22b)]))
                                _0x17afb0[_0xe33dd3(0x1b0)] = _0x39d328[_0xe33dd3(0x22b)];
                            if (_0x382673?.[_0xe33dd3(0x468)] === _0xe33dd3(0x3af) && _0xad84e5[_0xe33dd3(0x34d)](_0x382673[_0xe33dd3(0x1e0)], _0xe33dd3(0x3cd)) && Array[_0xe33dd3(0x439)](_0x382673[_0xe33dd3(0x1a2)])) {
                                const _0x90ddd3 = _0x382673[_0xe33dd3(0x1a2)][_0xe33dd3(0x247)] > 0x0;
                                _0x382673[_0xe33dd3(0x1a2)] = _0x2f9e82(_0x382673[_0xe33dd3(0x1a2)], _0x580a22);
                                if (_0x90ddd3 && !_0x382673['items']['length']) {
                                    _0x198f60 = !![];
                                    continue;
                                }
                            }
                            _0x2a819f[_0xe33dd3(0x3dc)](_0x382673);
                        } return _0x198f60 && _0x2a819f['every'](_0x58593b => _0x58593b?.[_0xe33dd3(0x468)] === _0xe33dd3(0x289) && _0x58593b[_0xe33dd3(0x1e0)] === 'span') ? [] : _0x2a819f; };
                        return _0x128b40[_0x451533(0x1e7)](_0x2f9e82, _0x15e9bd, _0x10200c);
                    } }
                    function _0x2777d5(_0x13eedc, _0x4c435e) { const _0x2c3498 = _0x4d36b7, _0x4cceb8 = { 'UbPRx': function (_0x295b78, _0x4eb43d) { return _0x295b78 === _0x4eb43d; } }; if (_0x128b40[_0x2c3498(0x3cb)](_0x13eedc[_0x2c3498(0x146)]?.[_0x2c3498(0x44e)]?.[_0x2c3498(0x523)], _0x128b40[_0x2c3498(0x280)]) || _0x128b40['TnSZL'](_0x13eedc['pageData']?.[_0x2c3498(0x3d6)], _0x2c3498(0x412)) || !['feedStream', _0x2c3498(0x2c8)][_0x2c3498(0x41b)](_0x13eedc[_0x2c3498(0x2f6)][_0x2c3498(0x3aa)]) || _0x128b40[_0x2c3498(0x48f)](typeof _0x13eedc['pageData'][_0x2c3498(0x13c)], _0x128b40[_0x2c3498(0x16d)]) || !/^106003(?:_-_type:25_-_filter_type:|type=25&)/[_0x2c3498(0x1de)](_0x13eedc[_0x2c3498(0x2f6)][_0x2c3498(0x13c)]))
                        return; const _0x3da0ba = _0x1ebf90 => Array['isArray'](_0x1ebf90) ? _0x1ebf90['filter'](_0x50e7fb => { const _0x2a4471 = _0x2c3498, _0x32572f = _0x50e7fb?.[_0x2a4471(0x468)] === _0x128b40[_0x2a4471(0x4e2)] ? _0x50e7fb[_0x2a4471(0x44e)] : null; if (_0x32572f?.[_0x2a4471(0x199)] === 0x4 && typeof _0x32572f['pic'] === _0x128b40['TeFZF'] && /^https:\/\/simg\.s\.weibo\.com\/20180205110043_img_search_stick(?:%40|@)3x\.png(?:[?#]|$)/[_0x2a4471(0x1de)](_0x32572f['pic']) && typeof _0x32572f['scheme'] === 'string' && /^sinaweibo:\/\/searchall(?:[?#]|$)/[_0x2a4471(0x1de)](_0x32572f[_0x2a4471(0x4e4)]))
                        return ![]; return !(_0x4c435e[_0x2a4471(0x29d)] && _0x32572f?.['card_type'] === 0x4 && typeof _0x32572f[_0x2a4471(0x395)] === _0x2a4471(0x3db) && /(?:^|[|&])is_ad_pos[:=]1(?:[|&]|$)/[_0x2a4471(0x1de)](_0x32572f[_0x2a4471(0x395)]) && /(?:^|[|&])adid[:=][^|&]+/[_0x2a4471(0x1de)](_0x32572f['itemid']) && Array['isArray'](_0x32572f[_0x2a4471(0x1ef)]?.[_0x2a4471(0x38e)]) && _0x32572f['promotion'][_0x2a4471(0x38e)][_0x2a4471(0x2df)](_0x154666 => _0x4abb7a(_0x154666) && _0x154666[_0x2a4471(0x1e0)] === _0x2a4471(0x12f) && typeof _0x154666[_0x2a4471(0x10b)] === 'string' && _0x154666[_0x2a4471(0x10b)][_0x2a4471(0x247)] > 0x0 && typeof _0x154666[_0x2a4471(0x361)] === _0x2a4471(0x3db) && _0x154666[_0x2a4471(0x361)][_0x2a4471(0x247)] > 0x0)); })[_0x2c3498(0x459)](_0x4ab5b5 => { const _0x21123f = _0x2c3498; if (_0x4ab5b5?.['category'] === _0x21123f(0x3af) && _0x4ab5b5[_0x21123f(0x1e0)] === 'vertical' && Array[_0x21123f(0x439)](_0x4ab5b5[_0x21123f(0x1a2)]))
                        _0x4ab5b5[_0x21123f(0x1a2)] = _0x3da0ba(_0x4ab5b5[_0x21123f(0x1a2)]); return _0x4ab5b5; }) : _0x1ebf90; Array[_0x2c3498(0x439)](_0x13eedc[_0x2c3498(0x1a2)]) && (_0x13eedc['items'] = _0x13eedc['items'][_0x2c3498(0x39c)]((_0x6ac31c, _0x28165f, _0x261745) => { const _0x424903 = _0x2c3498, _0x4c3e7c = _0x42da18 => { const _0x4feba8 = ddgksf2021_0x2175, _0x1ba3ef = _0x261745[_0x42da18], _0x480d0c = _0x261745[_0x42da18 + 0x1], _0x1fdd8f = _0x480d0c?.[_0x4feba8(0x1a2)]?.[_0x480d0c[_0x4feba8(0x1a2)][_0x4feba8(0x247)] - 0x1]?.[_0x4feba8(0x44e)]; return _0x1ba3ef?.[_0x4feba8(0x468)] === _0x4feba8(0x289) && _0x1ba3ef['type'] === _0x4feba8(0x2f8) && _0x1ba3ef[_0x4feba8(0x2f8)]?.[_0x4feba8(0x350)] === _0x4feba8(0x2a6) && _0x480d0c?.[_0x4feba8(0x468)] === 'group' && _0x4cceb8['UbPRx'](_0x480d0c[_0x4feba8(0x1e0)], 'vertical') && Array[_0x4feba8(0x439)](_0x480d0c['items']) && (_0x480d0c[_0x4feba8(0x1a2)]['length'] > 0x0 && _0x480d0c['items'][_0x4feba8(0x4d8)](_0x3e7dca => _0x3e7dca?.[_0x4feba8(0x468)] === _0x4feba8(0x4da) && _0x3e7dca[_0x4feba8(0x44e)]?.[_0x4feba8(0x199)] === 0x4 && _0x3e7dca[_0x4feba8(0x44e)][_0x4feba8(0x2c5)] === _0x4feba8(0x2c6)) || _0x1fdd8f?.['card_type'] === 0x6 && _0x4cceb8[_0x4feba8(0x4c1)](_0x1fdd8f[_0x4feba8(0x4f6)], '查看更多实时上升热点') && typeof _0x1fdd8f[_0x4feba8(0x4e4)] === 'string' && /^sinaweibo:\/\/pageinfo\?/[_0x4feba8(0x1de)](_0x1fdd8f[_0x4feba8(0x4e4)]) && /(?:[?&])containerid=(?:106003_-_type(?::|%3[Aa])25_-_filter_type(?::|%3[Aa])(?:minespot|realtimespot|funspot)|100103)(?:&|$)/['test'](_0x1fdd8f[_0x4feba8(0x4e4)])); }; return !_0x128b40['YKfsU'](_0x4c3e7c, _0x28165f) && !(_0x128b40[_0x424903(0x1cb)](_0x28165f, 0x0) && _0x128b40['VDiKm'](_0x4c3e7c, _0x128b40[_0x424903(0x2a1)](_0x28165f, 0x1))); }), _0x13eedc[_0x2c3498(0x1a2)] = _0x3da0ba(_0x13eedc[_0x2c3498(0x1a2)])); const _0x1a8870 = _0x13eedc[_0x2c3498(0x436)]; if (!_0x4c435e[_0x2c3498(0x4e1)] || !Array['isArray'](_0x1a8870?.['channels']))
                        return; const _0x425423 = _0x1a8870[_0x2c3498(0x1c0)]['find'](_0x2cc279 => _0x2cc279?.['title'] === '热搜' && _0x2cc279['pageDataType'] === _0x2c3498(0x2c8) && _0x2cc279[_0x2c3498(0x3d6)] === 'flowpage' && _0x2cc279[_0x2c3498(0x13c)] === _0x2c3498(0x505) && _0x2cc279[_0x2c3498(0x36e)] === _0x2cc279['flowId']); if (!_0x425423 || !_0x128b40[_0x2c3498(0x41d)](_0x4abb7a, _0x1a8870[_0x2c3498(0x25f)]?.[_0x2c3498(0x1f4)]))
                        return; const _0x4c22ef = _0x1a8870[_0x2c3498(0x25f)][_0x2c3498(0x1f4)]; if (_0x4c22ef[_0x2c3498(0x268)] !== _0x128b40[_0x2c3498(0x364)] || _0x128b40[_0x2c3498(0x265)](_0x4c22ef[_0x2c3498(0x3aa)], _0x2c3498(0x2c8)) || typeof _0x4c22ef[_0x2c3498(0x13c)] !== _0x2c3498(0x3db) || Object[_0x2c3498(0x3ba)](_0x4c22ef)[_0x2c3498(0x2df)](_0x5e0599 => !['tabKey', _0x2c3498(0x13c), _0x2c3498(0x3aa)]['includes'](_0x5e0599)))
                        return; _0x1a8870[_0x2c3498(0x1c0)] = [_0x425423], _0x4c22ef[_0x2c3498(0x13c)] = _0x425423[_0x2c3498(0x13c)]; }
                    function _0x16bc7b(_0x337bdd, _0x274140) { const _0x4f9386 = _0x4d36b7; if (Array[_0x4f9386(0x439)](_0x337bdd['header']?.['data']?.[_0x4f9386(0x1a2)]))
                        _0x337bdd[_0x4f9386(0x533)]['data'][_0x4f9386(0x1a2)] = _0x128b40['BIkSN'](_0x18fff6, _0x337bdd['header']['data']['items'], _0x274140, !![]); const _0x6db334 = _0x337bdd[_0x4f9386(0x436)]; if (!Array[_0x4f9386(0x439)](_0x6db334?.[_0x4f9386(0x1c0)]))
                        return; for (const _0x2f0f9a of _0x6db334[_0x4f9386(0x1c0)]) {
                        if (_0x4abb7a(_0x2f0f9a?.['payload'])) {
                            _0x485065(_0x2f0f9a[_0x4f9386(0x224)], _0x274140, _0x274140[_0x4f9386(0x29d)]), _0x2a5295(_0x2f0f9a[_0x4f9386(0x224)], _0x274140);
                            if (_0x274140[_0x4f9386(0x129)])
                                _0x128b40[_0x4f9386(0x4ee)](_0x16201d, _0x2f0f9a[_0x4f9386(0x495)]?.['searchBarContent'], { 'isDisable': 0x1 });
                            if (Array[_0x4f9386(0x439)](_0x2f0f9a[_0x4f9386(0x224)][_0x4f9386(0x1a2)]))
                                _0x2f0f9a[_0x4f9386(0x224)][_0x4f9386(0x1a2)] = _0x18fff6(_0x2f0f9a['payload'][_0x4f9386(0x1a2)], _0x274140, ![]);
                        }
                    } const _0x476761 = _0x3dbc1e => _0x3dbc1e?.[_0x4f9386(0x328)] === _0x4f9386(0x445) ? 'hot_reposts_channel' : _0x3dbc1e?.['key'], _0x4b86be = _0x2b520a => _0x274140[_0x4f9386(0x39f)]['includes'](_0x476761(_0x2b520a)); let _0x3188cf = [_0x6db334['channelConfig']?.[_0x4f9386(0x1f4)], _0x6db334[_0x4f9386(0x25f)]?.[_0x4f9386(0x4ff)]][_0x4f9386(0x39c)](_0x4abb7a); const _0x31f35d = _0xd4c19a => _0x3188cf['some'](_0x260986 => [_0x4f9386(0x36e), _0x4f9386(0x37a), _0x4f9386(0x13c)][_0x4f9386(0x2df)](_0x21c041 => typeof _0x260986[_0x21c041] === _0x4f9386(0x3db) && _0x260986[_0x21c041] && _0x260986[_0x21c041] === _0xd4c19a[_0x21c041])), _0x4e48fb = _0x6db334[_0x4f9386(0x1c0)][_0x4f9386(0x472)](_0x1e3517 => _0x1e3517?.[_0x4f9386(0x328)] === 'discover_channel'), _0x8c82e1 = _0x4abb7a(_0x6db334['channelConfig']) && [_0x4f9386(0x1f4), _0x4f9386(0x4ff)][_0x4f9386(0x2df)](_0x267356 => _0x390c80(_0x6db334['channelConfig'], _0x267356) && (!_0x4abb7a(_0x6db334[_0x4f9386(0x25f)][_0x267356]) || ![_0x4f9386(0x36e), _0x4f9386(0x37a), _0x4f9386(0x13c)][_0x4f9386(0x2df)](_0x4729e3 => typeof _0x6db334[_0x4f9386(0x25f)][_0x267356][_0x4729e3] === _0x4f9386(0x3db) && _0x6db334[_0x4f9386(0x25f)][_0x267356][_0x4729e3]) || Object[_0x4f9386(0x3ba)](_0x6db334[_0x4f9386(0x25f)][_0x267356])[_0x4f9386(0x2df)](_0x57e253 => !['containerid', 'pageId', _0x4f9386(0x13c), 'pageDataType', _0x4f9386(0x2cb)][_0x4f9386(0x41b)](_0x57e253)))); if (_0x4e48fb && _0x274140['hiddenDiscoveryChannels'][_0x4f9386(0x41b)]('discover_channel') && !_0x8c82e1) {
                        const _0x49ff27 = _0x3188cf[_0x4f9386(0x39c)](_0x489bd6 => [_0x4f9386(0x36e), _0x4f9386(0x37a), _0x4f9386(0x13c)]['some'](_0x99c970 => typeof _0x489bd6[_0x99c970] === _0x4f9386(0x3db) && _0x489bd6[_0x99c970] && _0x489bd6[_0x99c970] === _0x4e48fb[_0x99c970])), _0x2402b7 = _0x6db334[_0x4f9386(0x1c0)][_0x4f9386(0x472)](_0x57e3e3 => _0x4abb7a(_0x57e3e3) && _0x57e3e3[_0x4f9386(0x328)] !== _0x4f9386(0x20c) && !_0x4b86be(_0x57e3e3) && _0x49ff27[_0x4f9386(0x4d8)](_0x47d297 => [_0x4f9386(0x36e), _0x4f9386(0x37a), 'flowId', 'pageDataType'][_0x4f9386(0x4d8)](_0x45e167 => !_0x390c80(_0x47d297, _0x45e167) || typeof _0x47d297[_0x45e167] === _0x4f9386(0x3db) && typeof _0x57e3e3[_0x45e167] === _0x4f9386(0x3db)) && (!_0x390c80(_0x47d297, _0x4f9386(0x2cb)) || _0x4abb7a(_0x47d297[_0x4f9386(0x2cb)]) && Object[_0x4f9386(0x3ba)](_0x47d297[_0x4f9386(0x2cb)])[_0x4f9386(0x4d8)](_0x4a360d => ['containerid', 'fid']['includes'](_0x4a360d) && typeof _0x4e48fb['containerid'] === _0x4f9386(0x3db) && _0x47d297[_0x4f9386(0x2cb)][_0x4a360d] === _0x4e48fb[_0x4f9386(0x36e)] && typeof _0x57e3e3[_0x4f9386(0x36e)] === _0x4f9386(0x3db)))));
                        if (_0x2402b7)
                            for (const _0x4c75d4 of _0x49ff27) {
                                for (const _0x33dc70 of [_0x4f9386(0x36e), _0x4f9386(0x37a), _0x4f9386(0x13c), _0x4f9386(0x3aa)])
                                    if (_0x390c80(_0x4c75d4, _0x33dc70))
                                        _0x4c75d4[_0x33dc70] = _0x2402b7[_0x33dc70];
                                if (_0x4abb7a(_0x4c75d4['payload_param'])) {
                                    for (const _0x12b58e of Object[_0x4f9386(0x3ba)](_0x4c75d4[_0x4f9386(0x2cb)]))
                                        _0x4c75d4[_0x4f9386(0x2cb)][_0x12b58e] = _0x2402b7[_0x4f9386(0x36e)];
                                }
                            }
                        else {
                            if (_0x49ff27[_0x4f9386(0x4d8)](_0x3ecf4f => Object['keys'](_0x3ecf4f)[_0x4f9386(0x4d8)](_0x33aad3 => [_0x4f9386(0x36e), _0x4f9386(0x37a), _0x4f9386(0x13c), _0x4f9386(0x3aa), _0x4f9386(0x2cb)][_0x4f9386(0x41b)](_0x33aad3)) && [_0x4f9386(0x36e), _0x4f9386(0x37a), _0x4f9386(0x13c), 'pageDataType'][_0x4f9386(0x4d8)](_0x32d38f => !_0x390c80(_0x3ecf4f, _0x32d38f) || typeof _0x3ecf4f[_0x32d38f] === 'string' && _0x3ecf4f[_0x32d38f] === _0x4e48fb[_0x32d38f]) && (!_0x390c80(_0x3ecf4f, _0x4f9386(0x2cb)) || _0x4abb7a(_0x3ecf4f[_0x4f9386(0x2cb)]) && Object['keys'](_0x3ecf4f[_0x4f9386(0x2cb)])[_0x4f9386(0x4d8)](_0xd329b1 => [_0x4f9386(0x36e), _0x4f9386(0x410)][_0x4f9386(0x41b)](_0xd329b1) && typeof _0x4e48fb['containerid'] === 'string' && _0x3ecf4f[_0x4f9386(0x2cb)][_0xd329b1] === _0x4e48fb['containerid'])))) {
                                for (const _0x4b835e of ['selectInfo', _0x128b40[_0x4f9386(0x331)]])
                                    if (_0x49ff27[_0x4f9386(0x41b)](_0x6db334[_0x4f9386(0x25f)]?.[_0x4b835e]))
                                        delete _0x6db334[_0x4f9386(0x25f)][_0x4b835e];
                                _0x3188cf = _0x3188cf[_0x4f9386(0x39c)](_0x2bd019 => !_0x49ff27[_0x4f9386(0x41b)](_0x2bd019));
                            }
                        }
                    } const _0x29e96b = _0x6db334[_0x4f9386(0x1c0)]; _0x6db334['channels'] = _0x6db334['channels'][_0x4f9386(0x39c)](_0x557644 => !_0x4b86be(_0x557644) || _0x31f35d(_0x557644) || _0x557644 === _0x4e48fb && _0x8c82e1); if (!_0x6db334[_0x4f9386(0x1c0)][_0x4f9386(0x247)] && _0x29e96b['length'] && !_0x274140['hiddenDiscoveryChannels']['includes'](_0x4f9386(0x20c)))
                        _0x6db334['channels'] = [_0x29e96b[_0x4f9386(0x472)](_0x4abb7a) || _0x29e96b[0x0]]; const _0xc8ad5f = _0x45a38f => _0x4abb7a(_0x45a38f) && typeof _0x45a38f[_0x4f9386(0x328)] === _0x4f9386(0x3db) && _0x45a38f[_0x4f9386(0x328)] && (_0x45a38f[_0x4f9386(0x328)] === _0x4f9386(0x445) && _0x4b86be(_0x45a38f) || _0x274140['hideNewDiscoveryChannels'] && !_0x390c80(_0x56df61, _0x476761(_0x45a38f))), _0x11d2fc = _0x33df20 => _0x4abb7a(_0x33df20) && Object[_0x4f9386(0x3ba)](_0x33df20)[_0x4f9386(0x4d8)](_0x1d2915 => [_0x4f9386(0x36e), 'pageId', _0x4f9386(0x13c), _0x4f9386(0x3aa), _0x4f9386(0x2cb)][_0x4f9386(0x41b)](_0x1d2915)) && [_0x4f9386(0x36e), _0x4f9386(0x37a), _0x4f9386(0x13c)][_0x4f9386(0x2df)](_0x1310c5 => typeof _0x33df20[_0x1310c5] === _0x4f9386(0x3db) && _0x33df20[_0x1310c5]), _0x498655 = [_0x128b40[_0x4f9386(0x158)], _0x4f9386(0x4ff)][_0x4f9386(0x2df)](_0x45049a => _0x390c80(_0x6db334['channelConfig'] || {}, _0x45049a) && !_0x11d2fc(_0x6db334['channelConfig'][_0x45049a])), _0x406667 = (_0x15bb4f, _0xee2cd) => [_0x4f9386(0x36e), _0x4f9386(0x37a), _0x4f9386(0x13c)]['some'](_0x41d17b => typeof _0x15bb4f[_0x41d17b] === _0x4f9386(0x3db) && _0x15bb4f[_0x41d17b] && _0x15bb4f[_0x41d17b] === _0xee2cd[_0x41d17b]); for (const _0x3d8cae of _0x6db334[_0x4f9386(0x1c0)][_0x4f9386(0x2dc)]()) {
                        if (!_0xc8ad5f(_0x3d8cae))
                            continue;
                        const _0x39de19 = _0x3188cf[_0x4f9386(0x39c)](_0x3b72ad => _0x406667(_0x3b72ad, _0x3d8cae));
                        if (_0x498655)
                            continue;
                        const _0x15433e = (_0x5b90b9, _0x1b44c8) => _0x11d2fc(_0x5b90b9) && ['containerid', 'pageId', _0x4f9386(0x13c), _0x4f9386(0x3aa)][_0x4f9386(0x4d8)](_0x2a6954 => !_0x390c80(_0x5b90b9, _0x2a6954) || typeof _0x5b90b9[_0x2a6954] === _0x4f9386(0x3db) && typeof _0x1b44c8[_0x2a6954] === 'string') && (!_0x390c80(_0x5b90b9, _0x4f9386(0x2cb)) || _0x4abb7a(_0x5b90b9['payload_param']) && Object[_0x4f9386(0x3ba)](_0x5b90b9[_0x4f9386(0x2cb)])[_0x4f9386(0x4d8)](_0x4ddaf5 => [_0x4f9386(0x36e), 'fid'][_0x4f9386(0x41b)](_0x4ddaf5) && _0x5b90b9[_0x4f9386(0x2cb)][_0x4ddaf5] === _0x3d8cae[_0x4f9386(0x36e)] && typeof _0x1b44c8[_0x4f9386(0x36e)] === _0x4f9386(0x3db))), _0x3a9d38 = _0x6db334[_0x4f9386(0x1c0)][_0x4f9386(0x472)](_0xa43a35 => _0x4abb7a(_0xa43a35) && _0xa43a35 !== _0x3d8cae && !_0xc8ad5f(_0xa43a35) && !_0x4b86be(_0xa43a35) && _0x39de19[_0x4f9386(0x4d8)](_0x5c9641 => _0x15433e(_0x5c9641, _0xa43a35)));
                        if (_0x3a9d38)
                            for (const _0x50ccdb of _0x39de19) {
                                for (const _0x384db9 of [_0x4f9386(0x36e), _0x4f9386(0x37a), 'flowId', _0x128b40[_0x4f9386(0x189)]])
                                    if (_0x128b40[_0x4f9386(0x138)](_0x390c80, _0x50ccdb, _0x384db9))
                                        _0x50ccdb[_0x384db9] = _0x3a9d38[_0x384db9];
                                if (_0x4abb7a(_0x50ccdb['payload_param'])) {
                                    for (const _0x48382b of Object[_0x4f9386(0x3ba)](_0x50ccdb[_0x4f9386(0x2cb)]))
                                        _0x50ccdb[_0x4f9386(0x2cb)][_0x48382b] = _0x3a9d38['containerid'];
                                }
                            }
                        else {
                            if (_0x39de19['every'](_0x142385 => _0x15433e(_0x142385, _0x3d8cae) && ['containerid', 'pageId', _0x4f9386(0x13c), _0x4f9386(0x3aa)][_0x4f9386(0x4d8)](_0x44e9f5 => !_0x390c80(_0x142385, _0x44e9f5) || _0x142385[_0x44e9f5] === _0x3d8cae[_0x44e9f5]))) {
                                for (const _0x30c421 of [_0x4f9386(0x1f4), _0x128b40[_0x4f9386(0x331)]])
                                    if (_0x39de19[_0x4f9386(0x41b)](_0x6db334['channelConfig']?.[_0x30c421]))
                                        delete _0x6db334[_0x4f9386(0x25f)][_0x30c421];
                                _0x3188cf = _0x3188cf[_0x4f9386(0x39c)](_0x1cce15 => !_0x39de19[_0x4f9386(0x41b)](_0x1cce15));
                            }
                            else
                                continue;
                        }
                        _0x6db334[_0x4f9386(0x1c0)] = _0x6db334[_0x4f9386(0x1c0)]['filter'](_0x9e9138 => _0x9e9138 !== _0x3d8cae);
                    } }
                    function _0x1fc6d2(_0x2dda5c, _0xd721e) { const _0x2bc3ed = _0x4d36b7, _0x3a4ceb = _0x2dda5c[_0x2bc3ed(0x1da)]; if (!_0x4abb7a(_0x3a4ceb))
                        return; if (_0xd721e[_0x2bc3ed(0x14c)])
                        _0x4f5c6f(_0x3a4ceb[_0x2bc3ed(0x327)], _0x128b40['IVMqi']); if (_0xd721e['disableDailyFeedAds']) {
                        if (_0x128b40[_0x2bc3ed(0x321)](_0x128b40[_0x2bc3ed(0x4ec)], 'YvEcM')) {
                            _0x128b40[_0x2bc3ed(0x2be)](_0x4f5c6f, _0x3a4ceb[_0x2bc3ed(0x215)], _0x128b40[_0x2bc3ed(0x398)]);
                            if (Array['isArray'](_0x3a4ceb['feed_ad_arr'])) {
                                for (const _0x3b501a of _0x3a4ceb[_0x2bc3ed(0x4ac)])
                                    _0x4f5c6f(_0x3b501a, _0x2bc3ed(0x47a));
                            }
                        }
                        else {
                            if (_0x35e60f[_0x2bc3ed(0x3f6)] && _0x287aff[_0x2bc3ed(0x127)] === 0x0 && _0x128b40[_0x2bc3ed(0x27c)](_0x192108[_0x2bc3ed(0x3c0)], 0x0) && _0x52a0c6[_0x2bc3ed(0x330)] === 0x1 && typeof _0x56d273[_0x2bc3ed(0x2f8)] === _0x2bc3ed(0x3db) && typeof _0x34e8ac['extparams'] === _0x128b40['TeFZF'] && typeof _0x5d88cd['image'] === _0x2bc3ed(0x3db) && /^https:\/\/tvax[1-9]\d*\.sinaimg\.cn\//[_0x2bc3ed(0x1de)](_0x32e4b8[_0x2bc3ed(0x305)]))
                                _0x483c66[_0x2bc3ed(0x305)] = '';
                        }
                    } if (_0xd721e[_0x2bc3ed(0x12a)] && Array['isArray'](_0x3a4ceb[_0x2bc3ed(0x27e)]?.[_0x2bc3ed(0x327)])) {
                        for (const _0x23633e of _0x3a4ceb[_0x2bc3ed(0x27e)]['screen_ad'])
                            _0x128b40['qXcKo'](_0x4f5c6f, _0x23633e, _0x128b40['IVMqi']);
                    } if (_0xd721e[_0x2bc3ed(0x255)])
                        _0x4f5c6f(_0x3a4ceb[_0x2bc3ed(0x2d5)], _0x128b40['uiJGK']); }
                    function _0x5bdc63(_0x4ed181, _0x40b2a8) { const _0x19f408 = _0x4d36b7; if (_0x128b40[_0x19f408(0x353)] === _0x19f408(0x172)) {
                        if (_0x135e3b?.[_0x19f408(0x468)] !== 'cell' || !_0x4eec80[_0x19f408(0x439)](_0x9e3dd1[_0x19f408(0x4b0)]?.[_0x19f408(0x3a8)]))
                            return ![];
                        return _0x1284a1[_0x19f408(0x4b0)][_0x19f408(0x3a8)][_0x19f408(0x2df)](_0x41a7f3 => typeof _0x41a7f3?.[_0x19f408(0x4e4)] === _0x19f408(0x3db) && /^sinaweibo:\/\/notifyguidev2(?:[/?#]|$)/['test'](_0x41a7f3[_0x19f408(0x4e4)]));
                    }
                    else {
                        if (_0x40b2a8[_0x19f408(0x202)])
                            _0x16201d(_0x4ed181[_0x19f408(0x111)], { 'show_max_num': 0x0 });
                    } }
                    function _0x181161(_0x4c2111, _0x5abeb5) { const _0x373d1e = _0x4d36b7, _0x1a6d20 = { 'bwKFW': _0x128b40['NHseg'], 'DqfUu': _0x373d1e(0x326), 'VnmBi': function (_0x4ae5e4, _0x296f9e) { return _0x4ae5e4(_0x296f9e); }, 'HaZJi': function (_0x4f480b, _0x2f2dff) { return _0x4f480b === _0x2f2dff; }, 'GwIeu': 'gtZPv', 'hgTGn': function (_0x4e7efd, _0x473555) { const _0x11cd94 = _0x373d1e; return _0x128b40[_0x11cd94(0x120)](_0x4e7efd, _0x473555); }, 'eSaGq': '最新微博', 'VicJR': _0x373d1e(0x44f), 'DNqkX': _0x373d1e(0x121), 'Wdlir': _0x128b40[_0x373d1e(0x502)], 'atbry': _0x373d1e(0x475), 'jirxH': function (_0x130090, _0x5ad674) { return _0x130090 === _0x5ad674; }, 'SzVDR': _0x373d1e(0x2cf), 'NGSYN': function (_0x26c8a8, _0x2faa47) { const _0xcb0997 = _0x373d1e; return _0x128b40[_0xcb0997(0x1a0)](_0x26c8a8, _0x2faa47); }, 'OCaYp': 'vplus' }; if (Array[_0x373d1e(0x439)](_0x4c2111[_0x373d1e(0x1db)])) {
                        const _0x115259 = _0x588485 => _0x588485?.[_0x373d1e(0x3aa)] === 'homeExtend' && _0x588485[_0x373d1e(0x37a)] === _0x373d1e(0x28e) && Array[_0x373d1e(0x439)](_0x588485['categories']) && _0x588485[_0x373d1e(0x346)][_0x373d1e(0x247)] > 0x0 && _0x588485[_0x373d1e(0x346)]['every'](_0x2b6d60 => _0x2b6d60?.[_0x373d1e(0x330)] === 0x5 && Array[_0x373d1e(0x439)](_0x2b6d60[_0x373d1e(0x1db)]) && _0x2b6d60['pageDatas'][_0x373d1e(0x247)] > 0x0 && _0x2b6d60['pageDatas'][_0x373d1e(0x4d8)](_0x1098b7 => _0x1098b7?.['pageDataType'] === _0x373d1e(0x137) && _0x1098b7[_0x373d1e(0x1e0)] === 0x28 && _0x1098b7[_0x373d1e(0x4e7)] === 0x0 && _0x1098b7['ad_scene'] === 0x6 && typeof _0x1098b7[_0x373d1e(0x370)]?.[_0x373d1e(0x52d)] === _0x373d1e(0x3db) && _0x1098b7[_0x373d1e(0x370)]['adid']['trim']()[_0x373d1e(0x247)] > 0x0)), _0x1c5673 = _0x4c2111[_0x373d1e(0x1db)][_0x373d1e(0x2df)](_0x3a5c5d => _0x115259(_0x3a5c5d) && _0x3a5c5d['pageId'] === _0x4c2111['defaultPageId']), _0xc10231 = _0x4c2111['pageDatas'][_0x373d1e(0x472)](_0x5debeb => _0x5debeb?.['pageId'] === _0x373d1e(0x4ba) && _0x5debeb[_0x373d1e(0x3aa)] === _0x373d1e(0x4ba));
                        if (_0x128b40[_0x373d1e(0x110)](!_0x1c5673, _0xc10231)) {
                            _0x4c2111['pageDatas'] = _0x4c2111[_0x373d1e(0x1db)][_0x373d1e(0x39c)](_0x1e27dd => !_0x115259(_0x1e27dd));
                            if (_0x1c5673) {
                                _0x4c2111['defaultPageId'] = _0xc10231[_0x373d1e(0x37a)];
                                if ([0x0, 0x1]['includes'](_0x4c2111[_0x373d1e(0x194)]))
                                    _0x4c2111[_0x373d1e(0x194)] = 0x0;
                            }
                        }
                    } if (_0x5abeb5['hiddenFollowingGroups']['length'] && Array[_0x373d1e(0x439)](_0x4c2111[_0x373d1e(0x1db)]) && ['homeHot', _0x373d1e(0x21a)]['includes'](_0x4c2111[_0x373d1e(0x451)]) && [0x0, 0x1]['includes'](_0x4c2111[_0x373d1e(0x194)])) {
                        const _0x397400 = _0x4c2111['pageDatas']['find'](_0x4fb749 => _0x4fb749?.['pageDataType'] === _0x373d1e(0x21a) && _0x4fb749['pageId'] === 'homeFeed'), _0x2f3eaa = _0x397400?.[_0x373d1e(0x346)]?.[0x0];
                        if (_0x2f3eaa?.[_0x373d1e(0x330)] === 0x0 && Array['isArray'](_0x2f3eaa[_0x373d1e(0x1db)])) {
                            const _0x2e7208 = _0x4457aa => { const _0x37d679 = _0x373d1e, _0x5a5bd2 = { 'PTDqL': function (_0x148a27, _0x4192ea) { const _0x3b1b5f = ddgksf2021_0x2175; return _0x1a6d20[_0x3b1b5f(0x1ac)](_0x148a27, _0x4192ea); }, 'BaxUy': _0x37d679(0x4ba) }; if (_0x1a6d20['GwIeu'] !== 'gtZPv') {
                                const _0x547df6 = { 'dHqUp': _0x37d679(0x14a), 'vfxXX': _0x1a6d20['bwKFW'] }, _0x23caaf = _0x2211fa[_0x37d679(0x33f)](_0x12b798);
                                if (!_0x3be645[_0x37d679(0x439)](_0x23caaf?.[_0x37d679(0x1a2)]))
                                    return _0x1a6d20[_0x37d679(0x3be)];
                                let _0x5b4ce9 = 0x0;
                                const _0x490a56 = _0x3d262b => { const _0x241dbb = _0x37d679; for (const _0x7b11a4 of _0x3d262b) {
                                    if (_0x7b11a4?.['category'] === _0x241dbb(0x3af) && _0x7b11a4[_0x241dbb(0x1e0)] === _0x547df6[_0x241dbb(0x2af)] && _0x7b11a4['item_category'] === _0x547df6[_0x241dbb(0x516)] && _0x7b11a4[_0x241dbb(0x3b0)] === _0x241dbb(0x312) && _0x30772f[_0x241dbb(0x439)](_0x7b11a4[_0x241dbb(0x1a2)]) && _0x7b11a4[_0x241dbb(0x1a2)][_0x241dbb(0x247)] > 0x0 && _0x7b11a4[_0x241dbb(0x1a2)]['every'](_0x4ad538 => _0x4ad538?.['category'] === _0x241dbb(0x4da) && _0x4ad538[_0x241dbb(0x44e)]?.[_0x241dbb(0x199)] === 0x3d && _0x4ad538[_0x241dbb(0x44e)][_0x241dbb(0x269)] !== null && typeof _0x4ad538[_0x241dbb(0x44e)]['user'] === _0x241dbb(0x50d) && !_0x546b4e['isArray'](_0x4ad538[_0x241dbb(0x44e)][_0x241dbb(0x269)])))
                                        _0x5b4ce9++;
                                    if (_0x5593e6[_0x241dbb(0x439)](_0x7b11a4?.[_0x241dbb(0x1a2)]))
                                        _0x490a56(_0x7b11a4[_0x241dbb(0x1a2)]);
                                } };
                                return _0x1a6d20[_0x37d679(0x311)](_0x490a56, _0x23caaf['items']), _0x5b4ce9;
                            }
                            else {
                                if (_0x4457aa?.[_0x37d679(0x3aa)] !== _0x37d679(0x137) || _0x1a6d20[_0x37d679(0x2c4)](typeof _0x4457aa[_0x37d679(0x2fa)], _0x37d679(0x3db)) || !_0x4457aa['gid'] || _0x4457aa['title'] === _0x1a6d20[_0x37d679(0x2a3)])
                                    return '';
                                if (_0x4457aa[_0x37d679(0x4e7)] === 0x1 && _0x4457aa['type'] === 0x0 && _0x4457aa[_0x37d679(0x523)] === _0x37d679(0x34e))
                                    return _0x37d679(0x4db);
                                if (_0x4457aa[_0x37d679(0x4e7)] !== 0x2)
                                    return '';
                                if (_0x4457aa[_0x37d679(0x1e0)] === 0x1 && _0x4457aa[_0x37d679(0x523)] === _0x1a6d20[_0x37d679(0x538)])
                                    return _0x1a6d20['DNqkX'];
                                if (_0x4457aa['type'] === 0x9 && _0x4457aa[_0x37d679(0x523)] === _0x1a6d20['Wdlir'])
                                    return _0x1a6d20[_0x37d679(0x119)];
                                if (_0x4457aa[_0x37d679(0x1e0)] === 0xa && _0x4457aa[_0x37d679(0x523)] === _0x37d679(0x469))
                                    return _0x37d679(0x3af);
                                if (_0x4457aa[_0x37d679(0x1e0)] === 0x14 && _0x4457aa['apipath'] === _0x37d679(0x35e)) {
                                    if (_0x1a6d20[_0x37d679(0x4c4)](_0x37d679(0x378), _0x37d679(0x378))) {
                                        if (_0x4457aa[_0x37d679(0x523)] === '原创')
                                            return _0x1a6d20['SzVDR'];
                                        if (_0x4457aa[_0x37d679(0x523)] === '视频')
                                            return _0x37d679(0x42b);
                                    }
                                    else {
                                        const _0x1f706b = _0x44a002 => _0x44a002?.[_0x37d679(0x3aa)] === _0x37d679(0x4ba) && _0x44a002[_0x37d679(0x37a)] === _0x37d679(0x4ba), _0x199ff7 = _0x4f57ac['pageDatas'][_0x37d679(0x472)](_0x427047 => _0x427047?.['pageDataType'] === _0x37d679(0x21a) && _0x427047['pageId'] === 'homeFeed' && _0x32179c[_0x37d679(0x439)](_0x427047[_0x37d679(0x346)]) && _0x427047['categories'][_0x37d679(0x2df)](_0x4a2ece => _0x299c2d[_0x37d679(0x439)](_0x4a2ece?.[_0x37d679(0x1db)]) && _0x4a2ece[_0x37d679(0x1db)][_0x37d679(0x2df)](_0x14cf4f => _0x14cf4f?.[_0x37d679(0x3aa)] === _0x37d679(0x137) && _0x14cf4f['sysgroup'] === 0x2 && [0x1, 0x14][_0x37d679(0x41b)](_0x14cf4f[_0x37d679(0x1e0)]) && typeof _0x14cf4f['gid'] === _0x37d679(0x3db) && _0x14cf4f['gid'][_0x37d679(0x247)] > 0x0)));
                                        _0x199ff7 && _0x14e272[_0x37d679(0x1db)][_0x37d679(0x2df)](_0x1f706b) && (_0x44a9a1[_0x37d679(0x1db)] = _0x35d663[_0x37d679(0x1db)][_0x37d679(0x39c)](_0xd29d6f => !_0x1f706b(_0xd29d6f)), _0x5a5bd2[_0x37d679(0x33b)](_0x2e6821[_0x37d679(0x451)], _0x5a5bd2[_0x37d679(0x40d)]) && (_0x37e4bb[_0x37d679(0x451)] = _0x199ff7[_0x37d679(0x37a)], _0x77bfa7['feed_default'] = 0x1));
                                    }
                                }
                                if (_0x1a6d20[_0x37d679(0x323)](_0x4457aa[_0x37d679(0x1e0)], 0x14) && _0x4457aa['title'] === 'V+微博' && _0x4457aa['apipath'] === undefined)
                                    return _0x1a6d20['OCaYp'];
                                return '';
                            } }, _0x28d04a = _0x2f3eaa['pageDatas']['filter'](_0x5f447e => !_0x5abeb5['hiddenFollowingGroups'][_0x373d1e(0x41b)](_0x2e7208(_0x5f447e)));
                            if (_0x28d04a[_0x373d1e(0x247)])
                                _0x2f3eaa[_0x373d1e(0x1db)] = _0x28d04a;
                        }
                    } if (_0x5abeb5[_0x373d1e(0x4e3)] && Array[_0x373d1e(0x439)](_0x4c2111[_0x373d1e(0x1db)]) && [_0x373d1e(0x4ba), _0x373d1e(0x21a)][_0x373d1e(0x41b)](_0x4c2111[_0x373d1e(0x451)]) && [0x0, 0x1][_0x373d1e(0x41b)](_0x4c2111[_0x373d1e(0x194)])) {
                        const _0x219923 = _0x3bd7e8 => _0x3bd7e8?.['pageDataType'] === _0x373d1e(0x4ba) && _0x3bd7e8[_0x373d1e(0x37a)] === _0x373d1e(0x4ba), _0x1fb96b = _0x4c2111[_0x373d1e(0x1db)]['find'](_0x17fdcf => _0x17fdcf?.[_0x373d1e(0x3aa)] === _0x373d1e(0x21a) && _0x17fdcf['pageId'] === _0x373d1e(0x21a) && Array[_0x373d1e(0x439)](_0x17fdcf[_0x373d1e(0x346)]) && _0x17fdcf[_0x373d1e(0x346)][_0x373d1e(0x2df)](_0x1748e9 => Array[_0x373d1e(0x439)](_0x1748e9?.[_0x373d1e(0x1db)]) && _0x1748e9['pageDatas']['some'](_0x1265be => _0x1265be?.[_0x373d1e(0x3aa)] === _0x373d1e(0x137) && _0x1265be[_0x373d1e(0x4e7)] === 0x2 && [0x1, 0x14][_0x373d1e(0x41b)](_0x1265be[_0x373d1e(0x1e0)]) && typeof _0x1265be[_0x373d1e(0x2fa)] === _0x373d1e(0x3db) && _0x1265be[_0x373d1e(0x2fa)][_0x373d1e(0x247)] > 0x0)));
                        _0x1fb96b && _0x4c2111[_0x373d1e(0x1db)][_0x373d1e(0x2df)](_0x219923) && (_0x4c2111[_0x373d1e(0x1db)] = _0x4c2111[_0x373d1e(0x1db)][_0x373d1e(0x39c)](_0x15bccb => !_0x219923(_0x15bccb)), _0x4c2111[_0x373d1e(0x451)] === _0x128b40[_0x373d1e(0x4e9)] && (_0x4c2111[_0x373d1e(0x451)] = _0x1fb96b[_0x373d1e(0x37a)], _0x4c2111['feed_default'] = 0x1));
                    } const _0x110e32 = _0x5abeb5[_0x373d1e(0x1ea)] === _0x373d1e(0x530), _0x4df761 = [_0x128b40[_0x373d1e(0x139)], _0x373d1e(0x485)][_0x373d1e(0x41b)](_0x5abeb5[_0x373d1e(0x213)]); if (!_0x110e32 && !_0x4df761 || !Array[_0x373d1e(0x439)](_0x4c2111[_0x373d1e(0x1db)]) || ![_0x128b40['TlTtF'], _0x373d1e(0x21a)][_0x373d1e(0x41b)](_0x4c2111['defaultPageId']) || ![0x0, 0x1][_0x373d1e(0x41b)](_0x4c2111[_0x373d1e(0x194)]))
                        return; const _0x766ad0 = _0x4c2111[_0x373d1e(0x1db)][_0x373d1e(0x472)](_0x9f8b81 => _0x9f8b81?.[_0x373d1e(0x3aa)] === _0x373d1e(0x21a) && _0x9f8b81[_0x373d1e(0x37a)] === _0x373d1e(0x21a) && Array[_0x373d1e(0x439)](_0x9f8b81[_0x373d1e(0x346)])); if (!_0x766ad0)
                        return; const _0x2e1038 = _0x245213 => _0x245213?.[_0x373d1e(0x3aa)] === _0x373d1e(0x137) && _0x245213[_0x373d1e(0x4e7)] === 0x2 && typeof _0x245213[_0x373d1e(0x2fa)] === _0x373d1e(0x3db) && _0x245213[_0x373d1e(0x2fa)] && (_0x110e32 || _0x5abeb5[_0x373d1e(0x213)] === _0x373d1e(0x150) || _0x5abeb5[_0x373d1e(0x352)][_0x373d1e(0x41b)](_0x373d1e(0x121)) ? _0x245213['type'] === 0x14 && _0x245213[_0x373d1e(0x523)] === _0x373d1e(0x209) && _0x245213[_0x373d1e(0x35c)] === _0x373d1e(0x35e) : _0x245213[_0x373d1e(0x1e0)] === 0x1 && _0x245213[_0x373d1e(0x523)] === _0x373d1e(0x44f) && _0x245213[_0x373d1e(0x279)] === '关注'), _0x138ed0 = _0x766ad0['categories'][0x0]; if (!Array[_0x373d1e(0x439)](_0x138ed0?.[_0x373d1e(0x1db)]))
                        return; const _0x1a58c4 = _0x138ed0['pageDatas']['findIndex'](_0x2e1038); if (_0x1a58c4 < 0x0)
                        return; _0x4df761 && (_0x4c2111[_0x373d1e(0x451)] = _0x766ad0[_0x373d1e(0x37a)], _0x4c2111[_0x373d1e(0x194)] = 0x1); if (_0x1a58c4 > 0x0)
                        _0x138ed0['pageDatas']['unshift'](_0x138ed0[_0x373d1e(0x1db)][_0x373d1e(0x2e9)](_0x1a58c4, 0x1)[0x0]); }
                    function _0x83d133(_0x964da1, _0x46197f) { const _0x299206 = _0x4d36b7; if (_0x128b40[_0x299206(0x27c)](_0x46197f[_0x299206(0x155)], null) || !_0x4abb7a(_0x964da1['value']))
                        return; const _0x55ff8f = _0x128b40[_0x299206(0x52e)], _0x2b9652 = _0x964da1[_0x299206(0x4c5)][_0x55ff8f]; if (_0x2b9652 === _0x299206(0x282) || _0x128b40[_0x299206(0x267)](_0x2b9652, _0x128b40[_0x299206(0x254)]))
                        _0x964da1[_0x299206(0x4c5)][_0x55ff8f] = String(_0x46197f[_0x299206(0x155)]);
                    else {
                        if (typeof _0x2b9652 === _0x299206(0x464))
                            _0x964da1[_0x299206(0x4c5)][_0x55ff8f] = _0x46197f['homeAutoRefresh'];
                    } }
                    function _0x1eb380(_0x33b84a) { const _0x5ee14e = _0x4d36b7, _0x479786 = { 'cWLJY': function (_0x3a9dfa, _0x33863c) { return _0x3a9dfa(_0x33863c); } }, _0x49bad3 = _0x22e6e3 => { const _0x380caa = ddgksf2021_0x2175, _0x3ff50e = Object['create'](null), _0x45665e = _0x22e6e3['indexOf']('?'); if (_0x45665e < 0x0)
                        return _0x3ff50e; for (const _0x2b7490 of _0x22e6e3[_0x380caa(0x2dc)](_0x45665e + 0x1)[_0x380caa(0x11f)]('#')[0x0][_0x380caa(0x11f)]('&')) {
                        const _0x5d4714 = _0x2b7490[_0x380caa(0x3c3)]('=');
                        if (_0x5d4714 < 0x0)
                            continue;
                        const _0x52c6c4 = decodeURIComponent(_0x2b7490[_0x380caa(0x2dc)](0x0, _0x5d4714)['replace'](/\+/g, '\x20'));
                        if (_0x390c80(_0x3ff50e, _0x52c6c4))
                            throw new Error(_0x380caa(0x4fa));
                        _0x3ff50e[_0x52c6c4] = _0x479786[_0x380caa(0x35f)](decodeURIComponent, _0x2b7490[_0x380caa(0x2dc)](_0x5d4714 + 0x1)['replace'](/\+/g, '\x20'));
                    } return _0x3ff50e; }; try {
                        if (typeof _0x33b84a !== 'string' || !/^sinaweibo:\/\/mpdialog\?/[_0x5ee14e(0x1de)](_0x33b84a))
                            return ![];
                        const _0x163a2c = _0x128b40[_0x5ee14e(0x27f)](_0x49bad3, _0x33b84a), _0x1e691f = _0x163a2c['scheme'];
                        if (_0x163a2c[_0x5ee14e(0x156)] !== '1' || typeof _0x1e691f !== _0x5ee14e(0x3db) || !/^sinaweibo:\/\/wbox\?/[_0x5ee14e(0x1de)](_0x1e691f))
                            return ![];
                        const _0x124a9d = _0x128b40[_0x5ee14e(0x2a5)](_0x49bad3, _0x1e691f);
                        return _0x128b40['ronRj'](_0x124a9d['component'], _0x5ee14e(0x17b)) && _0x124a9d[_0x5ee14e(0x276)] === _0x5ee14e(0x38c) && typeof _0x124a9d[_0x5ee14e(0x259)] === _0x128b40[_0x5ee14e(0x16d)] && /^https:\/\/m\.weibo\.cn\/c\/checkin(?:[?#]|$)/[_0x5ee14e(0x1de)](_0x124a9d[_0x5ee14e(0x259)]);
                    }
                    catch (_0x49cf4b) {
                        return ![];
                    } }
                    function _0x4a5de4(_0x214776, _0x343eef) { const _0x1ef2e0 = _0x4d36b7, _0x4721e3 = _0x214776[_0x1ef2e0(0x3a5)]; if (!_0x343eef[_0x1ef2e0(0x255)] || _0x214776[_0x1ef2e0(0x2b8)] !== 0x1 || !_0x4abb7a(_0x4721e3) || _0x128b40[_0x1ef2e0(0x48f)](_0x4721e3['type'], 0x1) || _0x4721e3[_0x1ef2e0(0x30a)] !== 0x0 || typeof _0x4721e3['id'] !== _0x1ef2e0(0x3db) || !_0x4721e3['id'] || typeof _0x4721e3['title']?.[_0x1ef2e0(0x2f8)] !== 'string' || typeof _0x4721e3[_0x1ef2e0(0x350)]?.[_0x1ef2e0(0x2f8)] !== _0x1ef2e0(0x3db) || typeof _0x4721e3[_0x1ef2e0(0x4e4)] !== _0x1ef2e0(0x3db) || _0x4721e3['button']?.[_0x1ef2e0(0x4e4)] !== _0x4721e3[_0x1ef2e0(0x4e4)] || typeof _0x4721e3[_0x1ef2e0(0x183)]['title'] !== _0x1ef2e0(0x3db) || !Number[_0x1ef2e0(0x3e8)](_0x4721e3[_0x1ef2e0(0x2ba)]) || _0x4721e3['show_duration'] < 0x0 || _0x4721e3[_0x1ef2e0(0x418)]?.[_0x1ef2e0(0x45c)] !== 0x1234 || _0x4721e3[_0x1ef2e0(0x531)]?.['act_code'] !== 0x1235 || _0x128b40[_0x1ef2e0(0x12e)](_0x4721e3['closelog']?.[_0x1ef2e0(0x45c)], 0x1233) || _0x4721e3[_0x1ef2e0(0x183)][_0x1ef2e0(0x418)]?.[_0x1ef2e0(0x45c)] !== 0x1234)
                        return; if (!/^(?:sinaweibo:\/\/wbox|https:\/\/m\.weibo\.cn\/c\/wbox)\?[^#]+$/['test'](_0x4721e3[_0x1ef2e0(0x4e4)]))
                        return; try {
                        const _0x291706 = Object[_0x1ef2e0(0x3e3)](null);
                        for (const _0x39ddfc of _0x4721e3['scheme']['slice'](_0x4721e3['scheme'][_0x1ef2e0(0x3c3)]('?') + 0x1)['split']('&')) {
                            const _0x3ba74e = _0x39ddfc[_0x1ef2e0(0x3c3)]('=');
                            if (_0x3ba74e < 0x0)
                                continue;
                            const _0x5eb442 = decodeURIComponent(_0x39ddfc[_0x1ef2e0(0x2dc)](0x0, _0x3ba74e)['replace'](/\+/g, '\x20'));
                            if (_0x128b40[_0x1ef2e0(0x4e8)](_0x390c80, _0x291706, _0x5eb442))
                                return;
                            _0x291706[_0x5eb442] = decodeURIComponent(_0x39ddfc[_0x1ef2e0(0x2dc)](_0x3ba74e + 0x1)[_0x1ef2e0(0x396)](/\+/g, '\x20'));
                        }
                        if (!_0x291706['id'] || !_0x291706[_0x1ef2e0(0x276)] || !(_0x291706['activity_id'] || _0x291706[_0x1ef2e0(0x4a3)]))
                            return;
                    }
                    catch (_0xb0e5a6) {
                        return;
                    } _0x214776[_0x1ef2e0(0x2b8)] = 0x0, _0x214776[_0x1ef2e0(0x3a5)] = { 'id': '', 'type': 0x0, 'show_type': 0x0, 'uicode_whitelist': '', 'uicode_blacklist': '', 'title': { 'text': '', 'text_color': '', 'text_color_dark': '' }, 'scheme': '', 'button': { 'title': '', 'title_color': '', 'title_color_dark': '', 'scheme': '', 'actionlog': { 'act_code': 0x0, 'ext': '' } }, 'content': { 'text': '' }, 'order_time': 0x0, 'left_icon': '', 'show_duration': 0x0, 'expire_time': 0x0, 'actionlog': { 'act_code': 0x0, 'ext': '' }, 'showlog': { 'act_code': 0x0, 'ext': '' }, 'closelog': { 'act_code': 0x0, 'ext': '' } }; }
                    function _0x4e6a07(_0x1d343d, _0x4ea0cc) { const _0x2c04fc = _0x4d36b7; if (_0x4ea0cc[_0x2c04fc(0x51e)]) {
                        for (const _0x1e2c1f of [_0x128b40['hocZW'], _0x2c04fc(0x518), _0x2c04fc(0x30c)])
                            if (_0x1eb380(_0x1d343d[_0x1e2c1f]))
                                delete _0x1d343d[_0x1e2c1f];
                    } const _0x5c311b = _0x1d343d[_0x2c04fc(0x487)], _0x597075 = typeof _0x5c311b?.[_0x2c04fc(0x226)] === _0x2c04fc(0x3db) && /\/(?:hongbao|redpocket_white)\.png(?:[?#]|$)/[_0x2c04fc(0x1de)](_0x5c311b[_0x2c04fc(0x226)]), _0x384319 = _0x128b40[_0x2c04fc(0x24f)](typeof _0x5c311b?.[_0x2c04fc(0x4e4)], 'string') && /^https:\/\/m\.weibo\.cn\/c\/checkin(?:[?#]|$)/[_0x2c04fc(0x1de)](_0x5c311b[_0x2c04fc(0x4e4)]), _0x20de17 = _0x597075 && typeof _0x5c311b?.[_0x2c04fc(0x4e4)] === 'string' && /^sinaweibo:\/\/login\?/[_0x2c04fc(0x1de)](_0x5c311b[_0x2c04fc(0x4e4)]) && /(?:[?&])ug_guest=1(?:&|$)/[_0x2c04fc(0x1de)](_0x5c311b[_0x2c04fc(0x4e4)]); if (_0x4ea0cc[_0x2c04fc(0x47c)] && _0x4abb7a(_0x5c311b) && ['0', '1'][_0x2c04fc(0x41b)](_0x5c311b['type']) && typeof _0x5c311b['icon'] === _0x2c04fc(0x3db) && (_0x384319 || _0x20de17)) {
                        _0x5c311b[_0x2c04fc(0x1e0)] = '0';
                        for (const _0x3cbe6b of [_0x2c04fc(0x226), 'icon_reverse', _0x2c04fc(0x51c), 'pre_icon_reverse', _0x128b40[_0x2c04fc(0x174)], 'guide'])
                            if (_0x128b40[_0x2c04fc(0x43b)](typeof _0x5c311b[_0x3cbe6b], _0x2c04fc(0x3db)))
                                _0x5c311b[_0x3cbe6b] = '';
                    } if (_0x4ea0cc[_0x2c04fc(0x202)] && Array['isArray'](_0x1d343d[_0x2c04fc(0x18a)]))
                        _0x1d343d[_0x2c04fc(0x18a)] = _0x1d343d['floating_windows']['filter'](_0x529cbc => !(_0x529cbc?.[_0x2c04fc(0x1e0)] === 'native' && _0x529cbc[_0x2c04fc(0x185)] === _0x2c04fc(0x3b2) && Array[_0x2c04fc(0x439)](_0x529cbc['scene']) && _0x529cbc['scene']['includes']('home'))); }
                    function _0x47fa8f(_0x3b132c, _0x4184a4) { const _0x154f76 = _0x4d36b7, _0x39978b = { 'CQJrX': function (_0x3353bf, _0x35da54) { const _0x45a3ba = ddgksf2021_0x2175; return _0x128b40[_0x45a3ba(0x1cd)](_0x3353bf, _0x35da54); } }; if (!Array[_0x154f76(0x439)](_0x3b132c[_0x154f76(0x436)]?.['channels']))
                        return; const _0x389ca7 = _0x3b132c[_0x154f76(0x436)], _0x48f32d = _0x389ca7[_0x154f76(0x1c0)], _0x3bd0e6 = _0x3d01c1 => _0x4abb7a(_0x3d01c1) && (_0x3d01c1[_0x154f76(0x3d6)] === _0x154f76(0x3c1) && _0x3d01c1[_0x154f76(0x3aa)] === _0x154f76(0x42b) && (_0x3d01c1['flowId'] === _0x154f76(0x2e4) && _0x4184a4[_0x154f76(0x165)] || _0x3d01c1[_0x154f76(0x13c)] === _0x154f76(0x2c9) && _0x4184a4[_0x154f76(0x365)]) || _0x3d01c1[_0x154f76(0x3d6)] === _0x154f76(0x317) && _0x3d01c1[_0x154f76(0x3aa)] === _0x154f76(0x376) && _0x3d01c1['flowId'] === _0x154f76(0x2d1) && _0x4184a4[_0x154f76(0x262)]); if (_0x4184a4[_0x154f76(0x165)] && _0x4184a4[_0x154f76(0x365)] && _0x4184a4[_0x154f76(0x262)]) {
                        if (_0x154f76(0x15a) === _0x154f76(0x15a))
                            _0x389ca7[_0x154f76(0x1c0)] = [], _0x4abb7a(_0x389ca7[_0x154f76(0x25f)]) && (delete _0x389ca7['channelConfig'][_0x154f76(0x1f4)], delete _0x389ca7['channelConfig'][_0x154f76(0x4ff)]);
                        else {
                            if (!_0x4c6542(_0x3ecf3b) || !_0x5693cd['isArray'](_0x534c33[_0x154f76(0x195)]))
                                return;
                            _0x4937ff['comments'] = _0x3a7e68[_0x154f76(0x195)][_0x154f76(0x39c)](_0xa1e6dd => !_0x5f2b61(_0xa1e6dd));
                            for (const _0x1430cf of _0x672969['comments'])
                                _0x39978b[_0x154f76(0x4fd)](_0x4ca94a, _0x1430cf);
                        }
                    }
                    else {
                        if (_0x48f32d[_0x154f76(0x2df)](_0x3bd0e6)) {
                            const _0x2873b5 = _0x389ca7[_0x154f76(0x25f)]?.[_0x154f76(0x1f4)], _0x176546 = _0x544529 => _0x4abb7a(_0x544529) && _0x544529[_0x154f76(0x13c)] === _0x2873b5?.['flowId'] && _0x544529[_0x154f76(0x3aa)] === _0x2873b5?.[_0x154f76(0x3aa)], _0x592d47 = _0x128b40[_0x154f76(0x2c1)](_0x2873b5, undefined) || _0x4abb7a(_0x2873b5) && typeof _0x2873b5[_0x154f76(0x13c)] === _0x128b40['TeFZF'] && typeof _0x2873b5[_0x154f76(0x3aa)] === 'string' && Object[_0x154f76(0x3ba)](_0x2873b5)[_0x154f76(0x4d8)](_0x127432 => [_0x154f76(0x13c), _0x154f76(0x3aa)][_0x154f76(0x41b)](_0x127432)) && _0x48f32d[_0x154f76(0x2df)](_0x176546);
                            if (_0x592d47 && !_0x390c80(_0x389ca7[_0x154f76(0x25f)] || {}, _0x128b40[_0x154f76(0x331)])) {
                                let _0x41e6d0 = _0x48f32d[_0x154f76(0x39c)](_0x2f572f => !_0x3bd0e6(_0x2f572f));
                                if (!_0x41e6d0[_0x154f76(0x247)]) {
                                    if (_0x2873b5)
                                        delete _0x389ca7[_0x154f76(0x25f)][_0x154f76(0x1f4)];
                                }
                                else {
                                    if (_0x2873b5 && !_0x41e6d0['some'](_0x176546)) {
                                        const _0x18c523 = _0x41e6d0[_0x154f76(0x472)](_0x49f8a5 => _0x4abb7a(_0x49f8a5) && typeof _0x49f8a5[_0x154f76(0x13c)] === _0x154f76(0x3db) && typeof _0x49f8a5['pageDataType'] === _0x154f76(0x3db));
                                        if (_0x18c523)
                                            _0x2873b5[_0x154f76(0x13c)] = _0x18c523[_0x154f76(0x13c)], _0x2873b5[_0x154f76(0x3aa)] = _0x18c523[_0x154f76(0x3aa)];
                                        else
                                            _0x41e6d0 = _0x48f32d;
                                    }
                                }
                                _0x389ca7[_0x154f76(0x1c0)] = _0x41e6d0;
                            }
                        }
                    } for (const _0x590b21 of _0x3b132c[_0x154f76(0x436)][_0x154f76(0x1c0)]) {
                        if (!_0x4abb7a(_0x590b21))
                            continue;
                        if (typeof _0x590b21[_0x154f76(0x523)] === _0x154f76(0x3db) && _0x128b40[_0x154f76(0x34b)](_0x390c80, _0x4184a4['videoChannelTitleOverrides'], _0x590b21[_0x154f76(0x523)]))
                            _0x590b21[_0x154f76(0x523)] = _0x4184a4[_0x154f76(0x4cf)][_0x590b21['title']];
                        const _0x5db6d8 = _0x590b21[_0x154f76(0x520)]?.[_0x154f76(0x2d8)];
                        if (_0x4184a4[_0x154f76(0x10d)] !== null)
                            _0x128b40[_0x154f76(0x4e6)](_0x16201d, _0x5db6d8, { 'fontSize': _0x4184a4['videoChannelFontSize'] });
                        if (_0x128b40[_0x154f76(0x3cb)](_0x4184a4[_0x154f76(0x3df)], null))
                            _0x16201d(_0x5db6d8, { 'selectFontSize': _0x4184a4[_0x154f76(0x3df)] });
                    } }
                    function _0x409b7e(_0x360577) { const _0x34ddaf = _0x4d36b7; if (!Array['isArray'](_0x360577['items']) || !_0x360577['items']['some'](_0x42ad34 => _0x42ad34?.[_0x34ddaf(0x2b5)] === _0x34ddaf(0x384)))
                        return null; let _0x566602 = _0x360577[_0x34ddaf(0x1a2)][_0x34ddaf(0x472)](_0x842779 => _0x842779?.[_0x34ddaf(0x533)]?.[_0x34ddaf(0x2b5)] === _0x34ddaf(0x413))?.[_0x34ddaf(0x533)]; const _0x2e4843 = _0x1702ce => _0x1702ce?.[_0x34ddaf(0x468)] === _0x34ddaf(0x289) && _0x1702ce[_0x34ddaf(0x1e0)] === _0x34ddaf(0x523) && _0x1702ce['title']?.[_0x34ddaf(0x1e0)] === _0x34ddaf(0x2f8) && _0x1702ce['content']?.[_0x34ddaf(0x1e0)] === _0x34ddaf(0x2f8) && _0x4abb7a(_0x1702ce['style']) && _0x4abb7a(_0x1702ce['title'][_0x34ddaf(0x2d8)]) && _0x4abb7a(_0x1702ce[_0x34ddaf(0x350)][_0x34ddaf(0x2d8)]); if (!_0x2e4843(_0x566602)) {
                        const _0x3aca1e = _0x360577['items'][_0x34ddaf(0x472)](_0x3ab709 => _0x3ab709?.[_0x34ddaf(0x2b5)] === _0x34ddaf(0x384));
                        if (_0x3aca1e?.[_0x34ddaf(0x468)] !== _0x128b40[_0x34ddaf(0x448)] || _0x3aca1e[_0x34ddaf(0x1e0)] !== _0x34ddaf(0x46e) || _0x3aca1e[_0x34ddaf(0x533)]?.['category'] !== _0x34ddaf(0x1e2) || _0x3aca1e[_0x34ddaf(0x533)]['type'] !== _0x34ddaf(0x533) || _0x3aca1e[_0x34ddaf(0x533)]['itemId'] !== _0x128b40[_0x34ddaf(0x450)])
                            return null;
                        _0x566602 = { 'style': { 'height': 0x28, 'margin': [0xc, 0x0, 0x0, 0x0] }, 'title': { 'style': { 'bold': !![], 'ellipsize': _0x34ddaf(0x4d1), 'maxLines': 0x1, 'textColor': _0x34ddaf(0x509), 'textColorKey': _0x34ddaf(0x144), 'textSize': 0xe } }, 'content': { 'style': { 'ellipsize': _0x34ddaf(0x4d1), 'maxLines': 0x1, 'textColor': _0x34ddaf(0x20e), 'textColorKey': _0x34ddaf(0x2f5), 'textSize': 0xc } } };
                    } return { 'category': _0x128b40[_0x34ddaf(0x3ac)], 'type': _0x128b40['fHPlS'], 'itemId': _0x128b40[_0x34ddaf(0x3b3)], 'title': { 'type': _0x34ddaf(0x2f8), 'content': _0x59f4f3, 'style': Object[_0x34ddaf(0x1ad)]({}, JSON[_0x34ddaf(0x33f)](JSON['stringify'](_0x566602['title'][_0x34ddaf(0x2d8)])), { 'margin': [0xc, 0x0, 0x0, 0x0] }) }, 'content': { 'type': 'text', 'content': _0x34ddaf(0x354), 'style': Object[_0x34ddaf(0x1ad)]({}, JSON[_0x34ddaf(0x33f)](JSON['stringify'](_0x566602[_0x34ddaf(0x350)][_0x34ddaf(0x2d8)])), { 'margin': [0x0, 0x0, 0xc, 0x0] }) }, 'style': Object[_0x34ddaf(0x1ad)]({}, JSON['parse'](JSON[_0x34ddaf(0x163)](_0x566602[_0x34ddaf(0x2d8)])), { 'height': 0x34, 'margin': [0xc, 0x8, 0xc, 0x8], 'background': { 'color': '#FFFFFF', 'colorKey': _0x34ddaf(0x221), 'corners': [0x7, 0x7, 0x7, 0x7], 'type': _0x128b40[_0x34ddaf(0x4fb)] } }), 'click': { 'executeType': 'depend', 'type': _0x34ddaf(0x3af), 'modules': [{ 'type': _0x128b40[_0x34ddaf(0x3f4)], 'scheme': _0x34ddaf(0x2b7) + _0x128b40['aQKBT'](encodeURIComponent, _0x4b8686) }] } }; }
                    function _0x2a6225(_0x3c5aa3) { const _0x349335 = _0x4d36b7; return _0x3c5aa3?.[_0x349335(0x468)] === _0x349335(0x1e2) && _0x128b40[_0x349335(0x25c)](_0x3c5aa3[_0x349335(0x1e0)], 'card5') && _0x128b40[_0x349335(0x441)](typeof _0x3c5aa3[_0x349335(0x2b5)], _0x128b40['TeFZF']) && _0x3c5aa3[_0x349335(0x2b5)]['length'] > 0x0 && _0x3c5aa3[_0x349335(0x533)]?.[_0x349335(0x1e0)] === 'pageComponent1' && _0x3c5aa3['header'][_0x349335(0x523)]?.['type'] === _0x128b40['ucvnl'] && typeof _0x3c5aa3[_0x349335(0x533)]['title'][_0x349335(0x350)] === 'string' && _0x3c5aa3['header']['title'][_0x349335(0x350)]['trim']()[_0x349335(0x247)] > 0x0 && _0x3c5aa3['body']?.[_0x349335(0x1e0)] === _0x128b40['VwHpt'] && _0x3c5aa3['body']['image']?.[_0x349335(0x1e0)] === _0x128b40['DyURN'] && typeof _0x3c5aa3[_0x349335(0x160)][_0x349335(0x305)]['iconUrl'] === _0x128b40['TeFZF'] && /^https?:\/\//['test'](_0x3c5aa3['body'][_0x349335(0x305)][_0x349335(0x2ad)]) && _0x3c5aa3[_0x349335(0x45b)]?.[_0x349335(0x1e0)] === 'pageComponent4' && Array[_0x349335(0x439)](_0x3c5aa3[_0x349335(0x45b)][_0x349335(0x1a2)]) && Array[_0x349335(0x439)](_0x3c5aa3[_0x349335(0x160)][_0x349335(0x4b0)]?.[_0x349335(0x3a8)]) && _0x3c5aa3[_0x349335(0x160)][_0x349335(0x4b0)][_0x349335(0x3a8)][_0x349335(0x2df)](_0x46cf3d => _0x46cf3d?.[_0x349335(0x1e0)] === _0x349335(0x4e4) && typeof _0x46cf3d['scheme'] === _0x349335(0x3db) && /^sinaweibo:\/\/(?:wbox|browser)\?[^#\s]+/[_0x349335(0x1de)](_0x46cf3d[_0x349335(0x4e4)])); }
                    function _0x45ca81(_0x24608d, _0xeb2ca0) { const _0x102cb9 = _0x4d36b7, _0x47b983 = { 'vMhaj': function (_0x2fc184, _0x565fb5, _0x57bde0) { const _0x4512bd = ddgksf2021_0x2175; return _0x128b40[_0x4512bd(0x491)](_0x2fc184, _0x565fb5, _0x57bde0); }, 'RJfXS': function (_0x43c65c, _0x195c14) { return _0x43c65c(_0x195c14); }, 'IpNWx': function (_0x38f38c, _0x55df5b) { const _0x3e4a4f = ddgksf2021_0x2175; return _0x128b40[_0x3e4a4f(0x14b)](_0x38f38c, _0x55df5b); }, 'BQFdt': 'card', 'mXvRM': _0x128b40[_0x102cb9(0x16d)], 'sYVCZ': _0x102cb9(0x384) }; if (!Array[_0x102cb9(0x439)](_0x24608d[_0x102cb9(0x1a2)]))
                        return _0x102cb9(0x490); const _0x2bbdaa = _0x409b7e(_0x24608d); if (_0xeb2ca0[_0x102cb9(0x3a3)]) {
                        const _0x404e60 = new Set(_0xeb2ca0['hiddenProfileModules']);
                        for (const _0x5d8aed of _0xeb2ca0['hiddenProfileGroups'])
                            for (const _0x205c1b of _0x2177a2[_0x5d8aed]['modules'])
                                _0x404e60[_0x102cb9(0x356)](_0x205c1b);
                        const _0x505161 = _0x1f36b3 => _0x404e60['has'](_0x1f36b3 === _0x102cb9(0x35d) ? _0x102cb9(0x244) : _0x1f36b3), _0x60e5c6 = _0x529c9c => _0x529c9c?.[_0x102cb9(0x468)] === _0x102cb9(0x1e2) && _0x529c9c['type'] === _0x102cb9(0x2e1) && _0x529c9c[_0x102cb9(0x533)]?.[_0x102cb9(0x1e0)] === _0x102cb9(0x2d0) && _0x529c9c[_0x102cb9(0x533)][_0x102cb9(0x2b5)] === 'card5_i_tmallcard' && _0x529c9c['body']?.[_0x102cb9(0x1e0)] === 'pageComponent6' && _0x529c9c['footer']?.[_0x102cb9(0x1e0)] === 'pageComponent4' && Array['isArray'](_0x529c9c['footer']['items']) && Array[_0x102cb9(0x439)](_0x529c9c[_0x102cb9(0x160)][_0x102cb9(0x4b0)]?.['modules']) && _0x529c9c['body'][_0x102cb9(0x4b0)][_0x102cb9(0x3a8)][_0x102cb9(0x2df)](_0x2c0ea1 => _0x2c0ea1?.[_0x102cb9(0x1e0)] === 'scheme' && typeof _0x2c0ea1[_0x102cb9(0x4e4)] === 'string' && /^sinaweibo:\/\/wbox\?/[_0x102cb9(0x1de)](_0x2c0ea1[_0x102cb9(0x4e4)])), _0x19cb5c = _0x17a78b => _0x17a78b?.[_0x102cb9(0x2b5)] === _0x102cb9(0x4ef) || _0x17a78b?.[_0x102cb9(0x1e0)] === _0x102cb9(0x463) && typeof _0x17a78b['itemId'] === _0x102cb9(0x3db) && _0x17a78b[_0x102cb9(0x2b5)][_0x102cb9(0x1f9)](_0x102cb9(0x1a5)), _0x11cf83 = _0x24608d[_0x102cb9(0x1a2)][_0x102cb9(0x2df)](_0x19cb5c), _0x2ffead = _0x3a556a => _0x3a556a[_0x102cb9(0x39c)](_0x341af6 => { const _0x2ac451 = _0x102cb9; if (!_0x4abb7a(_0x341af6))
                            return !![]; if (_0x505161(_0x341af6[_0x2ac451(0x2b5)]))
                            return ![]; if ((_0xeb2ca0[_0x2ac451(0x18b)] || _0x505161(_0x2ac451(0x41a))) && _0x60e5c6(_0x341af6))
                            return ![]; if (_0xeb2ca0[_0x2ac451(0x2e6)] && !_0x47b983[_0x2ac451(0x303)](_0x390c80, _0x2d10a8, _0x341af6['itemId']) && !_0x60e5c6(_0x341af6) && _0x2a6225(_0x341af6))
                            return ![]; if (_0x47b983[_0x2ac451(0x222)](_0x505161, _0x2ac451(0x504)) && _0x19cb5c(_0x341af6))
                            return ![]; if (_0x505161('profile_services') && _0x47b983['IpNWx'](_0x341af6[_0x2ac451(0x468)], _0x47b983['BQFdt']) && _0x341af6[_0x2ac451(0x44e)]?.[_0x2ac451(0x199)] === 0xec && _0x47b983['IpNWx'](typeof _0x341af6['data']['wboxScheme'], _0x47b983[_0x2ac451(0x29c)]))
                            return ![]; if (['feed', _0x47b983[_0x2ac451(0x30f)]][_0x2ac451(0x41b)](_0x341af6['category']) && _0x4abb7a(_0x341af6[_0x2ac451(0x44e)]) && _0x377fe7(_0x341af6[_0x2ac451(0x44e)], _0xeb2ca0, _0xeb2ca0[_0x2ac451(0x18b)]))
                            return ![]; return !(_0xeb2ca0['removeProfileAds'] && Array['isArray'](_0x341af6['adData']?.[_0x2ac451(0x1ef)]?.[_0x2ac451(0x38e)]) && _0x341af6['adData'][_0x2ac451(0x1ef)][_0x2ac451(0x38e)][_0x2ac451(0x247)] > 0x0); })[_0x102cb9(0x459)](_0x5e0981 => { const _0x280491 = _0x102cb9; if (_0x47b983[_0x280491(0x222)](_0x4abb7a, _0x5e0981) && Array[_0x280491(0x439)](_0x5e0981['items']))
                            _0x5e0981[_0x280491(0x1a2)] = _0x2ffead(_0x5e0981['items']); if (_0x5e0981?.[_0x280491(0x2b5)] === _0x47b983[_0x280491(0x33e)] && _0x505161(_0x280491(0x4bf)) && _0x4abb7a(_0x5e0981['header']))
                            delete _0x5e0981[_0x280491(0x533)][_0x280491(0x23d)]; return _0x5e0981; })[_0x102cb9(0x39c)](_0x5e1162 => !(_0x404e60[_0x102cb9(0x3b4)] > 0x0 && _0x5e1162?.[_0x102cb9(0x2b5)] === _0x102cb9(0x2b1) && Array['isArray'](_0x5e1162['items']) && !_0x5e1162[_0x102cb9(0x1a2)][_0x102cb9(0x247)]));
                        _0x24608d['items'] = _0x128b40[_0x102cb9(0x256)](_0x2ffead, _0x24608d[_0x102cb9(0x1a2)]);
                        if (_0x505161(_0x102cb9(0x504)) && _0x11cf83)
                            _0x16201d(_0x24608d[_0x102cb9(0x40f)], { 'noMore': !![] });
                    } if (_0x2bbdaa) {
                        _0x24608d[_0x102cb9(0x1a2)] = _0x24608d['items'][_0x102cb9(0x39c)](_0x95eda0 => _0x95eda0?.['itemId'] !== _0x2bbdaa[_0x102cb9(0x2b5)]);
                        const _0x588284 = _0x24608d['items']['findIndex'](_0x3e7bd3 => _0x3e7bd3?.[_0x102cb9(0x2b5)] === _0x102cb9(0x384));
                        _0x24608d[_0x102cb9(0x1a2)][_0x102cb9(0x2e9)](_0x588284 + 0x1, 0x0, _0x2bbdaa);
                    } return _0x24608d['items'][_0x102cb9(0x2df)](_0x1292ca => _0x1292ca?.[_0x102cb9(0x2b5)] === _0x102cb9(0x1b6)) ? _0x102cb9(0x1ae) : _0x24608d[_0x102cb9(0x1a2)][_0x102cb9(0x2df)](_0x1ba51a => _0x1ba51a?.[_0x102cb9(0x2b5)] === 'profileme_mine') ? _0x128b40[_0x102cb9(0x2c2)] : _0x102cb9(0x402); }
                    function _0x52351d(_0x1985bd) { const _0xf33b85 = _0x4d36b7; return _0x128b40[_0xf33b85(0x37d)](_0x1985bd?.[_0xf33b85(0x2b8)], 0xc8) && Array[_0xf33b85(0x439)](_0x1985bd[_0xf33b85(0x1c5)]) ? _0x1985bd['ads'][_0xf33b85(0x472)](_0x34f3bf => _0x4abb7a(_0x34f3bf) && Number[_0xf33b85(0x1c3)](_0x34f3bf[_0xf33b85(0x4b5)]) && Number[_0xf33b85(0x1c3)](_0x34f3bf[_0xf33b85(0x131)]) && Array[_0xf33b85(0x439)](_0x34f3bf[_0xf33b85(0x3d3)]) && _0x34f3bf[_0xf33b85(0x3d3)][_0xf33b85(0x247)] > 0x0 && _0x34f3bf[_0xf33b85(0x3d3)][_0xf33b85(0x4d8)](_0x1def0a => typeof _0x1def0a === _0xf33b85(0x3db) && _0x1def0a['length'] > 0x0) && Array['isArray'](_0x34f3bf[_0xf33b85(0x47d)]) && _0x34f3bf[_0xf33b85(0x47d)][_0xf33b85(0x2df)](_0x2e7b08 => _0x4abb7a(_0x2e7b08) && [_0xf33b85(0x305), _0xf33b85(0x42b)]['includes'](_0x2e7b08[_0xf33b85(0x417)]) && _0x2e7b08[_0xf33b85(0x30a)] === _0xf33b85(0x438) && Number['isSafeInteger'](_0x2e7b08[_0xf33b85(0x228)]) && Number[_0xf33b85(0x1c3)](_0x2e7b08[_0xf33b85(0x45d)]) && _0x2e7b08[_0xf33b85(0x2b3)] === 0x2)) : undefined; }
                    function _0xc09cfa(_0x2cef72, _0x3cbda1, _0x278f08) { const _0x551eab = _0x4d36b7, _0x2b4f86 = _0x128b40[_0x551eab(0x1cd)](_0x52351d, _0x2cef72), _0x348f92 = Number[_0x551eab(0x1c3)](_0x278f08?.[_0x551eab(0x23f)]) ? _0x278f08[_0x551eab(0x23f)] : Date['now'](), _0x2d214d = Math[_0x551eab(0x24b)](_0x348f92 / 0x3e8), _0x267663 = _0x3cbda1[_0x551eab(0x12b)] === _0x551eab(0x4ea) ? _0x128b40[_0x551eab(0x206)] + _0x348f92 : _0x128b40[_0x551eab(0x50b)](_0x3cbda1['startupImageSource'], 'custom') ? _0x3cbda1[_0x551eab(0x4f4)] : _0x278f08?.['imageUrl'], _0x4bf79a = /^https:\/\/www\.bing\.com\/th\?id=OHR\.[a-z0-9_-]+_1080x1920\.jpg$/i; if (_0x128b40[_0x551eab(0x3f9)](!_0x2b4f86, !_0x267663) || !_0x3b7aa6(_0x267663) || _0x128b40['Vcecf'](_0x3cbda1['startupImageSource'], _0x551eab(0x2ed)) && !_0x4bf79a[_0x551eab(0x1de)](_0x267663))
                        return ![]; let _0x44f93f = 0x0; for (const _0x55183b of _0x267663 + Math[_0x551eab(0x24b)](_0x2d214d / 0x15180))
                        _0x44f93f = _0x128b40[_0x551eab(0x339)](Math[_0x551eab(0x4ab)](_0x44f93f, 0x1f), _0x55183b[_0x551eab(0x26b)](0x0)) >>> 0x0; return _0x2cef72[_0x551eab(0x1c5)] = [{ 'sort_num': 0x0, 'total_display_cnt': 0x270f, 'daily_display_cnt': 0x270f, 'display_duration': _0x3cbda1[_0x551eab(0x151)], 'start_time': _0x2d214d - 0x3c, 'end_time': _0x2d214d + 0x15180, 'adid': String(0x3328b944c4000 + _0x44f93f), 'return_server_data': '', 'posids': _0x2b4f86[_0x551eab(0x3d3)][_0x551eab(0x2dc)](), 'monitor_url': [], 'creatives': [{ 'add_logo': ![], 'res_width': 0x438, 'res_height': 0x780, 'skip_button_type': 0x2, 'start_time': _0x2d214d - 0x3c, 'end_time': _0x128b40[_0x551eab(0x36b)](_0x2d214d, 0x15180), 'creative_id': String(_0x128b40[_0x551eab(0x2ca)](0x2d79883d20000, _0x44f93f)), 'ad_tag_str': '', 'show_type': _0x128b40[_0x551eab(0x345)], 'res_type': _0x551eab(0x305), 'res_download_range': '', 'click_rects': [], 'return_server_data': '', 'extra': {}, 'res_url': _0x267663, 'click_url_backup': '' }] }], !![]; }
                    function _0x22793b(_0x50ce5b, _0x219370) { const _0x3b8881 = _0x4d36b7, _0x53af3d = { 'VpuKd': _0x128b40[_0x3b8881(0x299)], 'RMmRm': function (_0x548d7e, _0x27f353) { return _0x548d7e === _0x27f353; }, 'Xnaog': function (_0x36c2d2, _0x29a60b) { const _0x36ad36 = _0x3b8881; return _0x128b40[_0x36ad36(0x284)](_0x36c2d2, _0x29a60b); }, 'kDWlE': _0x128b40[_0x3b8881(0x21c)], 'fqVwc': _0x128b40['fHPlS'], 'lfaRF': _0x128b40['qhBYn'] }; if (!_0x219370[_0x3b8881(0x25b)] && _0x219370[_0x3b8881(0x12b)] === _0x3b8881(0x248))
                        return _0x50ce5b; const _0x5194d4 = /^--([0-9A-Za-z'()+_,.\/:=?-]{1,70})\r\n/[_0x3b8881(0x291)](_0x50ce5b)?.[0x1]; if (!_0x5194d4 || !_0x50ce5b[_0x3b8881(0x29a)]('--' + _0x5194d4 + '--\x0d\x0a'))
                        return _0x50ce5b; const _0x197041 = _0x50ce5b[_0x3b8881(0x11f)]('--' + _0x5194d4), _0x52b231 = _0x197041[_0x3b8881(0x2dc)](0x1, -0x1)[_0x3b8881(0x39c)](_0xe1914 => /^\r\nContent-Disposition: form-data; name="realtime"\r\n\r\n/[_0x3b8881(0x1de)](_0xe1914)); if (_0x52b231['length'] !== 0x1)
                        return _0x50ce5b; let _0x3be6b0; try {
                        _0x3be6b0 = JSON[_0x3b8881(0x33f)](_0x52b231[0x0]['slice'](_0x52b231[0x0]['indexOf'](_0x3b8881(0x2c0)) + 0x4)[_0x3b8881(0x526)]());
                    }
                    catch (_0x13c15e) {
                        if (_0x128b40['fwmso'](_0x128b40[_0x3b8881(0x449)], _0x128b40[_0x3b8881(0x2ee)]))
                            return _0x50ce5b;
                        else {
                            if (_0x24ebff[_0x3b8881(0x468)] === _0x53af3d[_0x3b8881(0x273)] && _0x1091e4[_0x3b8881(0x1e0)] === _0x3b8881(0x2bf) && _0x3d2a70[_0x3b8881(0x44e)]?.[_0x3b8881(0x260)] === '推荐' && _0x53af3d[_0x3b8881(0x28b)](_0x2b74a3[_0x3b8881(0x44e)][_0x3b8881(0x34c)], !![]) && _0x24e93f(_0x43d9e0['data'][_0x3b8881(0x3ea)]))
                                return ![];
                            if (_0x553694['category'] === _0x3b8881(0x3af) && _0x53af3d[_0x3b8881(0x48d)](_0x595d80['type'], _0x53af3d[_0x3b8881(0x201)]) && _0x3c7ff5[_0x3b8881(0x533)]?.['category'] === _0x3b8881(0x289) && _0x40653b[_0x3b8881(0x533)]['type'] === _0x53af3d[_0x3b8881(0x24e)] && _0x2cb26a['header']['title']?.['content'] === _0x53af3d['lfaRF'] && _0x41524d[_0x3b8881(0x439)](_0x542382[_0x3b8881(0x1a2)]) && _0x5c69a4['items'][_0x3b8881(0x2df)](_0x2cc1db => _0x2cc1db?.[_0x3b8881(0x468)] === _0x3b8881(0x4da) && _0x2cc1db['data']?.['card_type'] === 0xa && _0x2cc1db['data'][_0x3b8881(0x128)] === !![] && _0x46f0a7(_0x2cc1db[_0x3b8881(0x44e)][_0x3b8881(0x269)])) && _0x1cacd8[_0x3b8881(0x1a2)]['every'](_0x45c882 => _0x45c882?.[_0x3b8881(0x468)] === 'card' && [0xa, 0x8f][_0x3b8881(0x41b)](_0x45c882[_0x3b8881(0x44e)]?.['card_type']) && _0x45c882[_0x3b8881(0x44e)][_0x3b8881(0x128)] === !![]))
                                return ![];
                        }
                    } if (_0x3be6b0?.[_0x3b8881(0x2b8)] !== 0xc8 || typeof _0x3be6b0['req_id'] !== _0x3b8881(0x3db) || !_0x3be6b0[_0x3b8881(0x539)] || !Array[_0x3b8881(0x439)](_0x3be6b0['ads']) || !_0x3be6b0[_0x3b8881(0x1c5)][_0x3b8881(0x247)] || !_0x3be6b0['ads'][_0x3b8881(0x4d8)](_0x626fc3 => _0x4abb7a(_0x626fc3) && [_0x3b8881(0x40a), 'daily_display_cnt', _0x3b8881(0x38f)]['every'](_0x250053 => Number['isSafeInteger'](_0x626fc3[_0x250053]) && _0x626fc3[_0x250053] >= 0x0) && Array[_0x3b8881(0x439)](_0x626fc3[_0x3b8881(0x47d)]) && _0x626fc3[_0x3b8881(0x47d)]['length'] > 0x0))
                        return _0x50ce5b; return _0x128b40[_0x3b8881(0x14d)](_0x128b40[_0x3b8881(0x36b)](_0x128b40[_0x3b8881(0x14d)](_0x128b40['HRouY']('--' + _0x5194d4, '\x0d\x0aContent-Disposition:\x20form-data;\x20name=\x22realtime\x22\x0d\x0a\x0d\x0a') + JSON[_0x3b8881(0x163)]({ 'code': 0xfa0, 'req_id': _0x3be6b0['req_id'] }), _0x128b40['DgOYA']), _0x5194d4), _0x3b8881(0x3ef)); }
                    function _0xe814e4(_0x38231c) { const _0x4925ad = _0x4d36b7; if (!_0x4abb7a(_0x38231c) || typeof _0x38231c[_0x4925ad(0x2b2)] !== 'string' || typeof _0x38231c['adid'] !== _0x4925ad(0x3db) || !_0x38231c['adid'])
                        return ![]; return _0x128b40[_0x4925ad(0x432)](_0x38231c['posid'], 'pos57fd017bc1413') || /^pos_findpage_[A-Za-z0-9_]+$/[_0x4925ad(0x1de)](_0x38231c[_0x4925ad(0x2b2)]) || _0x38231c[_0x4925ad(0x123)]?.[_0x4925ad(0x2de)] === '广告' && typeof _0x38231c['extra'][_0x4925ad(0x14f)] === _0x128b40['TeFZF']; }
                    const _0x33ccfe = { 'positiveFeed'(_0x591d5a, _0x5913d4) { const _0x2d75fc = _0x4d36b7; if (Array[_0x2d75fc(0x439)](_0x591d5a[_0x2d75fc(0x1a2)]))
                            _0x591d5a['items'] = _0xc29894(_0x591d5a[_0x2d75fc(0x1a2)], _0x5913d4, _0x5913d4['removeFeedAds'], !![]); _0x53243(_0x591d5a, _0x5913d4, _0x5913d4[_0x2d75fc(0x28a)]); }, 'feed'(_0xddf6db, _0x45db8d) { const _0x42271b = _0x4d36b7; _0x485065(_0xddf6db, _0x45db8d, _0x45db8d[_0x42271b(0x28a)], !![]); }, 'guestFeed'(_0x166656, _0x46a1ac) { _0x485065(_0x166656, _0x46a1ac, _0x46a1ac['removeFeedAds'], !![]); }, 'followingFeed'(_0x40f401, _0x7d7945) { const _0x538a51 = _0x4d36b7; _0x485065(_0x40f401, _0x7d7945, _0x7d7945[_0x538a51(0x28a)], !![]); }, 'latestFeed'(_0x55570a, _0x57d44d) { const _0x5e4a1d = _0x4d36b7; _0x485065(_0x55570a, _0x57d44d, _0x57d44d[_0x5e4a1d(0x28a)], !![]); }, 'activityFeed': _0x3032ee, 'homeTopMedia'(_0x2e06e2, _0x3afc17) { const _0x58ce2d = _0x4d36b7; if (_0x3afc17[_0x58ce2d(0x53a)] && _0x2e06e2['code'] === 0x186a0 && Array[_0x58ce2d(0x439)](_0x2e06e2['data']))
                            _0x2e06e2['data'] = _0x2e06e2[_0x58ce2d(0x44e)][_0x58ce2d(0x39c)](_0x26e8ca => !(_0x4abb7a(_0x26e8ca) && _0x26e8ca[_0x58ce2d(0x3b1)] === !![] && _0x26e8ca[_0x58ce2d(0x2c7)] === 0x1 && _0x26e8ca[_0x58ce2d(0x1e0)] === 0x0 && [0x0, 0x1, 0x2][_0x58ce2d(0x41b)](_0x26e8ca['live_type']) && _0x4abb7a(_0x26e8ca[_0x58ce2d(0x269)]) && typeof _0x26e8ca[_0x58ce2d(0x2ab)] === _0x58ce2d(0x3db) && /^sinaweibo:\/\/(?:video\/channelflow|chatroom)(?:[?#]|$)/[_0x58ce2d(0x1de)](_0x26e8ca['live_scheme']))); }, 'homeTabHint'(_0x4b442a, _0x7555f4) { const _0x1bd2a8 = _0x4d36b7; if (_0x1bd2a8(0x16f) !== _0x1bd2a8(0x16f)) {
                            const _0x1101f6 = _0x8d7510['default'];
                            _0xa8518e[_0x6cc03a[_0x1bd2a8(0x328)]] = _0x51c141[_0x1bd2a8(0x439)](_0x1101f6) ? _0x1101f6[_0x1bd2a8(0x2dc)]() : _0x3f2346(_0x1101f6) ? _0x12de4b[_0x1bd2a8(0x1ad)]({}, _0x1101f6) : _0x1101f6;
                        }
                        else {
                            if (_0x7555f4['hideHomeTabAvatar'] && _0x128b40[_0x1bd2a8(0x45f)](_0x4b442a[_0x1bd2a8(0x127)], 0x0) && _0x4b442a[_0x1bd2a8(0x3c0)] === 0x0 && _0x128b40[_0x1bd2a8(0x24a)](_0x4b442a[_0x1bd2a8(0x330)], 0x1) && typeof _0x4b442a[_0x1bd2a8(0x2f8)] === _0x128b40[_0x1bd2a8(0x16d)] && _0x128b40[_0x1bd2a8(0x11a)](typeof _0x4b442a[_0x1bd2a8(0x389)], _0x1bd2a8(0x3db)) && typeof _0x4b442a[_0x1bd2a8(0x305)] === 'string' && /^https:\/\/tvax[1-9]\d*\.sinaimg\.cn\//[_0x1bd2a8(0x1de)](_0x4b442a[_0x1bd2a8(0x305)]))
                                _0x4b442a['image'] = '';
                        } }, 'messageUnread'(_0x1850f2, _0x543cb8) { const _0x440da5 = _0x4d36b7; if (_0x543cb8[_0x440da5(0x217)] && Number[_0x440da5(0x1c3)](_0x1850f2[_0x440da5(0x1f1)]) && _0x4abb7a(_0x1850f2[_0x440da5(0x296)])) {
                            for (const _0x164154 of [_0x128b40[_0x440da5(0x484)], _0x440da5(0x4f5)])
                                if (Number[_0x440da5(0x1c3)](_0x1850f2[_0x164154]) && _0x128b40[_0x440da5(0x383)](_0x1850f2[_0x164154], 0x0))
                                    _0x1850f2[_0x164154] = 0x0;
                        } if (_0x543cb8[_0x440da5(0x49a)] && Number[_0x440da5(0x1c3)](_0x1850f2[_0x440da5(0x3f0)]) && _0x1850f2[_0x440da5(0x3f0)] >= 0x0 && Number['isSafeInteger'](_0x1850f2['timeStamp']) && _0x4abb7a(_0x1850f2[_0x440da5(0x296)]))
                            _0x1850f2[_0x440da5(0x3f0)] = 0x0; }, 'detail'(_0x517c20, _0x209d5b) { const _0xcb9aa3 = _0x4d36b7; if (Array[_0xcb9aa3(0x439)](_0x517c20['pageHeader']?.['data']?.[_0xcb9aa3(0x1a2)]))
                            _0x517c20[_0xcb9aa3(0x208)][_0xcb9aa3(0x44e)][_0xcb9aa3(0x1a2)] = _0x128b40[_0xcb9aa3(0x2be)](_0x1f8e60, _0x517c20['pageHeader']['data'][_0xcb9aa3(0x1a2)], _0x209d5b); const _0x1f45bd = _0x517c20['detailInfo']?.[_0xcb9aa3(0x403)]?.[_0xcb9aa3(0x2ff)]; if (_0x209d5b['hideDetailFanGuide'] && _0x128b40[_0xcb9aa3(0x274)](_0x4abb7a, _0x1f45bd) && _0x128b40[_0xcb9aa3(0x2c1)](_0x1f45bd[_0xcb9aa3(0x3b6)], 0x1) && _0x128b40['GFoTT'](_0x1f45bd[_0xcb9aa3(0x414)], _0xcb9aa3(0x4be)) && _0x128b40[_0xcb9aa3(0x319)](typeof _0x1f45bd[_0xcb9aa3(0x15f)], 'string'))
                            delete _0x517c20[_0xcb9aa3(0x408)][_0xcb9aa3(0x403)][_0xcb9aa3(0x2ff)]; _0x3ddcc7(_0x517c20[_0xcb9aa3(0x408)]?.[_0xcb9aa3(0x36f)], _0x209d5b, _0x209d5b[_0xcb9aa3(0x22a)]); }, 'detailComments'(_0x59d527, _0x416217) { const _0x1aa964 = _0x4d36b7; if (Array[_0x1aa964(0x439)](_0x59d527[_0x1aa964(0x1a2)]))
                            _0x59d527[_0x1aa964(0x1a2)] = _0x1f8e60(_0x59d527[_0x1aa964(0x1a2)], _0x416217); }, 'detailForwards'(_0x5e2252, _0x240ba4) { const _0x1cfa70 = _0x4d36b7; if (Array['isArray'](_0x5e2252[_0x1cfa70(0x1a2)]))
                            _0x5e2252[_0x1cfa70(0x1a2)] = _0x1f8e60(_0x5e2252[_0x1cfa70(0x1a2)], _0x240ba4); }, 'detailVariety'(_0x33bbfe, _0x101b06) { const _0x54eec6 = _0x4d36b7; if (_0x101b06[_0x54eec6(0x22a)] && Array['isArray'](_0x33bbfe[_0x54eec6(0x1a2)]))
                            _0x33bbfe[_0x54eec6(0x1a2)] = _0x33bbfe[_0x54eec6(0x1a2)]['filter'](_0x53413c => !_0x3b8474(_0x53413c)); }, 'commentReplies'(_0x15b24a, _0x4182ce) { const _0x4f2b10 = _0x4d36b7; if (Array[_0x4f2b10(0x439)](_0x15b24a['datas']))
                            _0x15b24a[_0x4f2b10(0x347)] = _0x15b24a['datas']['filter'](_0xc3c8e4 => !(_0xc3c8e4?.[_0x4f2b10(0x1e0)] === 0x1 && _0xc3c8e4['item_category'] === _0x4f2b10(0x2bf) && _0x4abb7a(_0xc3c8e4[_0x4f2b10(0x44e)]) && _0xc3c8e4[_0x4f2b10(0x44e)][_0x4f2b10(0x264)] === _0x4f2b10(0x36f) && _0x377fe7(_0xc3c8e4[_0x4f2b10(0x44e)], _0x4182ce, !![]))); if (Array[_0x4f2b10(0x439)](_0x15b24a[_0x4f2b10(0x347)])) {
                            for (const _0xb2e8c8 of _0x15b24a['datas'])
                                if (_0xb2e8c8?.[_0x4f2b10(0x1e0)] === 0x1 && _0xb2e8c8[_0x4f2b10(0x264)] === _0x128b40[_0x4f2b10(0x51b)] && _0xb2e8c8[_0x4f2b10(0x44e)]?.[_0x4f2b10(0x264)] === _0x4f2b10(0x36f))
                                    _0x487f5c(_0xb2e8c8[_0x4f2b10(0x44e)], !![]);
                        } }, 'discovery': _0x16bc7b, 'discoveryTimeline'(_0x413840, _0x1b7d7f) { const _0x23be87 = _0x4d36b7; _0x485065(_0x413840, _0x1b7d7f, _0x1b7d7f[_0x23be87(0x29d)]), _0x128b40[_0x23be87(0x1c2)](_0x2a5295, _0x413840, _0x1b7d7f); if (Array[_0x23be87(0x439)](_0x413840[_0x23be87(0x1a2)]))
                            _0x413840[_0x23be87(0x1a2)] = _0x18fff6(_0x413840[_0x23be87(0x1a2)], _0x1b7d7f, ![]); _0x1b7d7f[_0x23be87(0x39f)][_0x23be87(0x41b)](_0x23be87(0x20c)) && _0x413840['loadedInfo']?.['is_discover_channel'] === !![] && Array[_0x23be87(0x439)](_0x413840['items']) && (_0x413840[_0x23be87(0x1a2)] = [], _0x16201d(_0x413840[_0x23be87(0x40f)], { 'noMore': !![] })); }, 'discoveryHeader'(_0x40ada6, _0xc38ad0) { const _0x5e9703 = _0x4d36b7; if ('DYqlw' !== _0x5e9703(0x168)) {
                            if (_0x33c70d[_0x5e9703(0x439)](_0x84f544[_0x5e9703(0x44e)][_0x14e371]))
                                _0x115e24[_0x5e9703(0x44e)][_0x64043e] = _0x4a4d39[_0x5e9703(0x44e)][_0x5da500][_0x5e9703(0x39c)](_0x3389e6 => !_0x45a2c1(_0x3389e6));
                        }
                        else {
                            if (_0x40ada6[_0x5e9703(0x164)]?.['is_discover_channel'] !== !![])
                                return;
                            if (Array[_0x5e9703(0x439)](_0x40ada6['items']))
                                _0x40ada6[_0x5e9703(0x1a2)] = _0xc29894(_0x40ada6['items'], _0xc38ad0, _0xc38ad0[_0x5e9703(0x29d)]);
                            _0x53243(_0x40ada6, _0xc38ad0, _0xc38ad0[_0x5e9703(0x29d)]);
                            if (Array[_0x5e9703(0x439)](_0x40ada6[_0x5e9703(0x1a2)]))
                                _0x40ada6['items'] = _0x18fff6(_0x40ada6[_0x5e9703(0x1a2)], _0xc38ad0, !![]);
                            _0x2a5295(_0x40ada6, _0xc38ad0);
                        } }, 'searchSuggestions'(_0x3f7268, _0x572ef1) { const _0x37155b = _0x4d36b7; if (_0x128b40[_0x37155b(0x265)](_0x37155b(0x1e8), _0x37155b(0x13a))) {
                            if (_0x572ef1['hideSearchFillWords'] && Array[_0x37155b(0x439)](_0x3f7268[_0x37155b(0x372)]))
                                _0x3f7268['suggestions'] = _0x3f7268[_0x37155b(0x372)][_0x37155b(0x39c)](_0xf06c2d => !(_0x4abb7a(_0xf06c2d) && typeof _0xf06c2d[_0x37155b(0x298)] === _0x37155b(0x3db) && typeof _0xf06c2d[_0x37155b(0x4e4)] === _0x37155b(0x3db) && typeof _0xf06c2d['searchbar_bigday_ad'] === _0x37155b(0x43c)));
                        }
                        else {
                            const _0x4ec25e = _0x37155b(0x3eb)['split']('|');
                            let _0x35982a = 0x0;
                            while (!![]) {
                                switch (_0x4ec25e[_0x35982a++]) {
                                    case '0':
                                        if (_0x4c6431['type'] === 0x1 && _0x93ed09[_0x37155b(0x523)] === _0x37155b(0x44f))
                                            return _0x37155b(0x121);
                                        continue;
                                    case '1': return '';
                                    case '2':
                                        if (_0x4e1f24['type'] === 0xa && _0x4b43a5['title'] === _0x37155b(0x469))
                                            return 'group';
                                        continue;
                                    case '3':
                                        if (_0x128b40[_0x37155b(0x343)](_0x406932[_0x37155b(0x1e0)], 0x14) && _0x42eddb['apipath'] === _0x37155b(0x35e)) {
                                            if (_0x44d79a[_0x37155b(0x523)] === '原创')
                                                return _0x37155b(0x2cf);
                                            if (_0x128b40['PQlul'](_0x5a5c31[_0x37155b(0x523)], '视频'))
                                                return _0x37155b(0x42b);
                                        }
                                        continue;
                                    case '4':
                                        if (_0x2c5f76[_0x37155b(0x1e0)] === 0x9 && _0xbf0fb5['title'] === _0x37155b(0x46b))
                                            return 'friends';
                                        continue;
                                    case '5':
                                        if (_0x128b40[_0x37155b(0x48f)](_0xcd180e?.['pageDataType'], _0x128b40[_0x37155b(0x227)]) || typeof _0x5cd14a[_0x37155b(0x2fa)] !== _0x37155b(0x3db) || !_0x292b4b[_0x37155b(0x2fa)] || _0x3ff2d2['title'] === '最新微博')
                                            return '';
                                        continue;
                                    case '6':
                                        if (_0x1424ee['sysgroup'] === 0x1 && _0x4b087a[_0x37155b(0x1e0)] === 0x0 && _0x2aeca8[_0x37155b(0x523)] === _0x37155b(0x34e))
                                            return _0x37155b(0x4db);
                                        continue;
                                    case '7':
                                        if (_0x5cc698['type'] === 0x14 && _0x14702c['title'] === _0x128b40[_0x37155b(0x2cc)] && _0x128b40['GFoTT'](_0x130d25[_0x37155b(0x35c)], _0x3315da))
                                            return _0x37155b(0x320);
                                        continue;
                                    case '8':
                                        if (_0x4edb7a[_0x37155b(0x4e7)] !== 0x2)
                                            return '';
                                        continue;
                                }
                                break;
                            }
                        } }, 'searchPage'(_0x3a2396, _0x563bca) { const _0x57b794 = _0x4d36b7; if (Array['isArray'](_0x3a2396[_0x57b794(0x1a2)]))
                            _0x3a2396[_0x57b794(0x1a2)] = _0xc29894(_0x3a2396[_0x57b794(0x1a2)], _0x563bca, _0x563bca[_0x57b794(0x17c)]); _0x53243(_0x3a2396, _0x563bca, _0x563bca['removeSearchAds']); if (_0x563bca[_0x57b794(0x422)] && Array[_0x57b794(0x439)](_0x3a2396['items']))
                            _0x3a2396[_0x57b794(0x1a2)] = _0x3a2396[_0x57b794(0x1a2)]['filter'](_0x2dfe0b => !(_0x2dfe0b?.['category'] === _0x57b794(0x3af) && _0x2dfe0b[_0x57b794(0x1e0)] === _0x57b794(0x3cd) && _0x2dfe0b[_0x57b794(0x533)]?.[_0x57b794(0x468)] === _0x57b794(0x30d) && _0x2dfe0b[_0x57b794(0x533)][_0x57b794(0x1e0)] === 'guess' && Array[_0x57b794(0x439)](_0x2dfe0b['items']))); }, 'hotSearchPage': _0x2777d5, 'searchResults'(_0x298a88, _0x49d082) { const _0x49094c = _0x4d36b7; if (Array['isArray'](_0x298a88[_0x49094c(0x1a2)]))
                            _0x298a88['items'] = _0xc29894(_0x298a88[_0x49094c(0x1a2)], _0x49d082, _0x49d082[_0x49094c(0x17c)]); _0x53243(_0x298a88, _0x49d082, _0x49d082[_0x49094c(0x17c)]); }, 'profile': _0x45ca81, 'profileTimeline'(_0x54f105, _0x46d10f) { const _0x280ce6 = _0x4d36b7; if (Array[_0x280ce6(0x439)](_0x54f105['items']))
                            _0x54f105['items'] = _0xc29894(_0x54f105[_0x280ce6(0x1a2)], _0x46d10f, _0x46d10f[_0x280ce6(0x18b)]); _0x53243(_0x54f105, _0x46d10f, _0x46d10f[_0x280ce6(0x18b)]); }, 'video'(_0x94db4a, _0x16dfbd) { const _0xc08c9b = _0x4d36b7; _0x128b40[_0xc08c9b(0x461)](_0x485065, _0x94db4a, _0x16dfbd, _0x16dfbd[_0xc08c9b(0x380)]); }, 'videoCache'(_0x442da2, _0x1eb9f3) { const _0x525b08 = _0x4d36b7, _0x4df8e4 = { 'jdEde': _0x525b08(0x233), 'NNEvS': function (_0x50bd74, _0x2dfce5) { return _0x50bd74(_0x2dfce5); } }; if (_0x525b08(0x278) === _0x525b08(0x278)) {
                            if (Array[_0x525b08(0x439)](_0x442da2[_0x525b08(0x1d5)])) {
                                for (const _0x589539 of _0x442da2[_0x525b08(0x1d5)])
                                    if (_0x128b40[_0x525b08(0x1a9)](_0x4abb7a, _0x589539))
                                        _0x485065(_0x589539, _0x1eb9f3, _0x1eb9f3[_0x525b08(0x380)]);
                            }
                        }
                        else {
                            if (_0x568f1d['homeAutoRefresh'] === null || !_0x159c15(_0xad62e2[_0x525b08(0x4c5)]))
                                return;
                            const _0x208849 = _0x525b08(0x368), _0x2a4f5f = _0x45c5a5[_0x525b08(0x4c5)][_0x208849];
                            if (_0x2a4f5f === _0x525b08(0x282) || _0x2a4f5f === _0x4df8e4[_0x525b08(0x359)])
                                _0x2345eb[_0x525b08(0x4c5)][_0x208849] = _0x4df8e4[_0x525b08(0x535)](_0x2362cf, _0x3da66e[_0x525b08(0x155)]);
                            else {
                                if (typeof _0x2a4f5f === _0x525b08(0x464))
                                    _0x4cc6b7[_0x525b08(0x4c5)][_0x208849] = _0x2a6c4e[_0x525b08(0x155)];
                            }
                        } }, 'daily'(_0x52071e, _0x4708e5) { _0x1fc6d2(_0x52071e, _0x4708e5), _0x128b40['XifCh'](_0x5bdc63, _0x52071e, _0x4708e5); }, 'active': _0x4e6a07, 'pushInfo': _0x4a5de4, 'guestActive': _0x4e6a07, 'homeGroups': _0x181161, 'featureFlags': _0x83d133, 'checkin'(_0x53ce50, _0x47257e) { if (_0x47257e['hideCheckin'])
                            _0x16201d(_0x53ce50, { 'show': 0x0 }); }, 'reminder'(_0x3f4d7b, _0x34a124) { const _0x3ffbcb = _0x4d36b7; if (_0x34a124[_0x3ffbcb(0x2b6)])
                            _0x16201d(_0x3f4d7b, { 'exist_remind': ![] }); }, 'channels': _0x47fa8f, 'boot'(_0x6f667, _0x122442, _0xad9534) { const _0x1aefc5 = _0x4d36b7; if (_0x122442[_0x1aefc5(0x12b)] !== _0x1aefc5(0x248) && _0xc09cfa(_0x6f667, _0x122442, _0xad9534))
                            return; if ((_0x122442[_0x1aefc5(0x25b)] || _0x128b40[_0x1aefc5(0x176)](_0x122442['startupImageSource'], _0x128b40[_0x1aefc5(0x19a)])) && Array[_0x1aefc5(0x439)](_0x6f667[_0x1aefc5(0x1c5)])) {
                            for (const _0x2360cc of _0x6f667['ads'])
                                _0x128b40[_0x1aefc5(0x1e7)](_0x16201d, _0x2360cc, { 'display_duration': 0x0, 'daily_display_cnt': 0x0, 'total_display_cnt': 0x0 });
                        } }, 'lua'(_0xc7ecb1, _0x16c73a) { const _0x22763c = _0x4d36b7; if (_0x16c73a[_0x22763c(0x29d)] && Array['isArray'](_0xc7ecb1['cached_ad']?.[_0x22763c(0x1c5)]))
                            _0xc7ecb1['cached_ad'][_0x22763c(0x1c5)] = _0xc7ecb1[_0x22763c(0x20a)]['ads'][_0x22763c(0x39c)](_0x5a2082 => !_0xe814e4(_0x5a2082)); if ((_0x16c73a[_0x22763c(0x3ee)] || _0x16c73a[_0x22763c(0x12b)] !== _0x22763c(0x248)) && Array[_0x22763c(0x439)](_0xc7ecb1[_0x22763c(0x20a)]?.[_0x22763c(0x1c5)]))
                            for (const _0xf79b85 of _0xc7ecb1[_0x22763c(0x20a)][_0x22763c(0x1c5)]) {
                                _0x16201d(_0xf79b85, { 'show_count': 0x0, 'duration': 0x0 });
                                if (_0x4abb7a(_0xf79b85)) {
                                    for (const _0x5835ed of [_0x128b40[_0x22763c(0x166)], _0x22763c(0x4bc)])
                                        if (typeof _0xf79b85[_0x5835ed] === _0x22763c(0x3db) && /^(?:0|[1-9][0-9]*)$/[_0x22763c(0x1de)](_0xf79b85[_0x5835ed]) && Number['isSafeInteger'](_0x128b40[_0x22763c(0x477)](Number, _0xf79b85[_0x5835ed])))
                                            _0xf79b85[_0x5835ed] = '0';
                                }
                            } } };
                    function _0x3e8721(_0x178b86, _0x37a7c7, _0x54e72d, _0x459dbe) { const _0x574277 = _0x4d36b7, _0xb2ac21 = { 'LsZfN': function (_0x3d05fa, _0x357783) { return _0x3d05fa !== _0x357783; }, 'GgWtk': _0x574277(0x42a) }; if (_0x128b40[_0x574277(0x3a2)] === _0x574277(0x1bd)) {
                        let _0x2424c7 = null;
                        try {
                            const _0x59a8f1 = _0x2bd2c1(_0x66657a, _0x54e72d);
                            _0x2424c7 = _0xa1db3e(_0x178b86);
                            if (!_0x59a8f1[_0x574277(0x3a3)] && _0x128b40[_0x574277(0x48f)](_0x2424c7, _0x574277(0x182)) || !_0x2424c7 || _0x128b40[_0x574277(0x3cb)](typeof _0x37a7c7, _0x128b40[_0x574277(0x16d)]) || !_0x37a7c7[_0x574277(0x526)]())
                                return { 'body': _0x37a7c7, 'route': _0x2424c7, 'changed': ![] };
                            if (_0x128b40[_0x574277(0x37d)](_0x2424c7, _0x574277(0x425))) {
                                const _0x1848ee = _0x22793b(_0x37a7c7, _0x59a8f1);
                                return { 'body': _0x1848ee, 'route': _0x2424c7, 'changed': _0x1848ee !== _0x37a7c7 };
                            }
                            const _0x4dddd0 = _0x16c18e(_0x37a7c7), _0x55821a = _0x4dddd0[_0x574277(0x44e)];
                            if (!_0x4abb7a(_0x55821a))
                                return { 'body': _0x37a7c7, 'route': _0x2424c7, 'changed': ![] };
                            const _0x2ec381 = _0x4dddd0[_0x574277(0x163)](_0x55821a), _0x31d372 = _0x33ccfe[_0x2424c7](_0x55821a, _0x59a8f1, _0x459dbe), _0xda4b06 = _0x4dddd0['stringify'](_0x55821a);
                            return Object[_0x574277(0x1ad)]({ 'body': _0x2ec381 === _0xda4b06 ? _0x37a7c7 : _0xda4b06, 'route': _0x2424c7, 'changed': _0x2ec381 !== _0xda4b06 }, _0x2424c7 === _0x128b40[_0x574277(0x1d7)] ? { 'entryState': _0x31d372 } : {});
                        }
                        catch (_0x9f0082) {
                            return { 'body': _0x37a7c7, 'route': _0x2424c7, 'changed': ![], 'error': _0x574277(0x1a6) };
                        }
                    }
                    else {
                        if (!_0x10fcca(_0x256438) || _0x4736e6[_0x574277(0x28d)] !== !![] || _0xb2ac21[_0x574277(0x4d0)](_0x2a87a1['keys'](_0x382d48)[_0x574277(0x247)], 0x1))
                            return _0x8867d6(_0x574277(0x3e0), { 'error': _0xb2ac21[_0x574277(0x462)] });
                        _0x2a1b48 = _0x68b7a7['mergeConfig'](_0x527db4[_0x574277(0x397)]);
                    } }
                    return { 'VERSION': _0x387f02, 'APP_NAME': _0x59f4f3, 'STORAGE_KEY': _0x3d912c, 'SETTINGS_URL': _0x4b8686, 'SETTINGS_ORIGIN': _0x2ddaee, 'SETTINGS_PATH': _0x506f64, 'PROFILE_MODULES': _0x2d10a8, 'PROFILE_GROUPS': _0x2177a2, 'DISCOVERY_CHANNELS': _0x56df61, 'FOLLOWING_GROUPS': _0x298fe9, 'SETTINGS': _0x45f6ad, 'DEFAULT_CONFIG': _0x544bdc, 'USER_CONFIG': _0x66657a, 'ROUTES': _0xdcea67, 'mergeConfig': _0x2bd2c1, 'readConfig': _0x199df7, 'saveConfig': _0x4bf756, 'resolveRoute': _0xa1db3e, 'rewriteResponse': _0x3e8721, 'createSettingsEntry': _0x409b7e, 'validImageUrl': _0x3b7aa6, 'startupTemplate': _0x52351d };
                }());
                'use\x20strict';
                function createWeiboClientRuntime(_0x564ee9) { const _0x566fca = ddgksf2021_0x2175, _0x49ceb2 = { 'PkCbm': 'detail', 'xAQto': _0x566fca(0x50f), 'yXxyf': 'AJnzI', 'yuxEC': function (_0x132453, _0x2d29e5, _0x2e65c5) { return _0x132453(_0x2d29e5, _0x2e65c5); }, 'uPyGy': function (_0x1d19e8, _0x36191c) { return _0x1d19e8 === _0x36191c; }, 'PzqAW': _0x566fca(0x1fd), 'NryLu': _0x566fca(0x31a), 'nXZLg': _0x566fca(0x232), 'OAgTS': function (_0x300432, _0x5d53f6) { return _0x300432 === _0x5d53f6; }, 'gEdVv': _0x566fca(0x4f3), 'XiavI': function (_0x4a18ec, _0x5d114c) { return _0x4a18ec === _0x5d114c; }, 'MonOT': function (_0x263723, _0x3a5ca7) { return _0x263723 === _0x3a5ca7; }, 'eoLkp': function (_0x1e286d, _0x17b000) { return _0x1e286d(_0x17b000); }, 'RZQRE': function (_0x568067, _0x3aa913) { return _0x568067 !== _0x3aa913; }, 'fCfbJ': _0x566fca(0x507), 'lzfue': function (_0x6ebf92, _0x5e1211) { return _0x6ebf92 !== _0x5e1211; } }, _0x50ce96 = _0x49ceb2[_0x566fca(0x292)](_0x564ee9['loon'], undefined) ? _0x566fca(0x52a) : _0x564ee9['rocket'] !== undefined ? _0x49ceb2[_0x566fca(0x2e0)] : _0x49ceb2['lzfue'](_0x564ee9[_0x566fca(0x1fd)], undefined) ? _0x566fca(0x1fd) : null, _0x722e5 = _0x50ce96 || (_0x564ee9[_0x566fca(0x429)] || _0x564ee9[_0x566fca(0x338)] ? 'qx' : _0x564ee9['store'] ? 'surge-compatible' : 'unknown'), _0x4ea80b = _0x722e5 === 'qx', _0xb3919a = _0x4ea80b ? _0x564ee9[_0x566fca(0x429)] : _0x564ee9[_0x566fca(0x1e3)] ? { 'valueForKey': _0x9e96c5 => _0x564ee9['store'][_0x566fca(0x28f)](_0x9e96c5), 'setValueForKey': (_0x3fc2f8, _0x20bf4a) => _0x564ee9['store']['write'](_0x3fc2f8, _0x20bf4a) } : null; let _0x43e459 = ![]; const _0x233a16 = _0x19fc1c => { const _0x2d45a6 = _0x566fca, _0x28c0f4 = { 'jCWXU': _0x2d45a6(0x3f7), 'vamjT': function (_0x10cb34, _0x5cd375) { return _0x10cb34 === _0x5cd375; }, 'xQyxU': function (_0x2ccc81, _0x259feb) { return _0x2ccc81 === _0x259feb; }, 'wUvIv': function (_0x403e7c, _0x2dc471) { return _0x403e7c(_0x2dc471); }, 'BCTms': function (_0x439fe1, _0x372231) { return _0x439fe1 === _0x372231; }, 'LKTdR': _0x2d45a6(0x3af), 'QPAXl': function (_0x2b2767, _0x3f5a1b) { return _0x2b2767 === _0x3f5a1b; }, 'zvsCu': _0x2d45a6(0x523), 'gdRGw': function (_0x564cb1, _0x19ab0f) { return _0x564cb1 === _0x19ab0f; }, 'orqjz': _0x2d45a6(0x167), 'QhCbA': function (_0x253ed6, _0x5de7ac) { return _0x253ed6 === _0x5de7ac; }, 'JYeot': function (_0x326a0d, _0x5f0588) { return _0x326a0d === _0x5f0588; }, 'kJqdC': 'trend', 'ddRAd': _0x49ceb2['PkCbm'], 'JjsXQ': function (_0x134e82, _0x300cd7) { return _0x134e82 === _0x300cd7; }, 'pcGpc': _0x2d45a6(0x289), 'plptQ': _0x2d45a6(0x481) }; if (_0x49ceb2[_0x2d45a6(0x529)] !== _0x49ceb2['yXxyf']) {
                    if (_0x43e459)
                        return;
                    _0x43e459 = !![], _0x564ee9[_0x2d45a6(0x2b0)](_0x19fc1c);
                }
                else {
                    if (!_0x4dde8e(_0x5be6ce))
                        return !![];
                    if (_0x5ebb78[_0x2d45a6(0x468)] === _0x2d45a6(0x261) && _0x22e66a[_0x2d45a6(0x1e0)] === _0x28c0f4[_0x2d45a6(0x43f)] && _0x5d0f2c(_0x34ae41[_0x2d45a6(0x44e)]))
                        return ![];
                    if (_0x1cd03b[_0x2d45a6(0x478)] && _0x28c0f4[_0x2d45a6(0x1e6)](_0x48e4db['category'], _0x2d45a6(0x4da)) && _0x51f2a2[_0x2d45a6(0x44e)]?.['card_type'] === 0xec && _0x28c0f4[_0x2d45a6(0x13b)](_0x2f377c[_0x2d45a6(0x44e)][_0x2d45a6(0x511)], _0x2d45a6(0x334)) && _0x334768(_0x500493[_0x2d45a6(0x44e)][_0x2d45a6(0x117)]) && _0x150ed1[_0x2d45a6(0x439)](_0x27af9a[_0x2d45a6(0x44e)][_0x2d45a6(0x117)][_0x2d45a6(0x23c)]))
                        return ![];
                    if (_0x1448d3(_0x5d5675) || _0x28c0f4['wUvIv'](_0x2f22b4, _0x358cdc))
                        return ![];
                    if (_0x5ee9d5(_0x437edd))
                        return ![];
                    if (_0xc929d8[_0x2d45a6(0x360)] && _0x54a855[_0x2d45a6(0x468)] === _0x2d45a6(0x261) && _0x28c0f4[_0x2d45a6(0x1e6)](_0x289fae[_0x2d45a6(0x1e0)], _0x2d45a6(0x4b4)) && _0x28c0f4[_0x2d45a6(0x40b)](_0x29c48b[_0x2d45a6(0x44e)]?.[_0x2d45a6(0x136)], 0x3) && _0x54e173[_0x2d45a6(0x44e)][_0x2d45a6(0x2d4)] === 0x0 && typeof _0x57b9b7['data']['tip_msg'] === _0x2d45a6(0x3db) && _0x5134a9['data']['tip_msg']['includes']('查看我的铁粉关系') && _0x270fa6[_0x2d45a6(0x439)](_0x573d7f['data'][_0x2d45a6(0x3a0)]) && typeof _0x552216[_0x2d45a6(0x44e)]['tip_scheme'] === _0x2d45a6(0x3db) && /^sinaweibo:\/\/cardlist\?/['test'](_0x90d885[_0x2d45a6(0x44e)]['tip_scheme']))
                        return ![];
                    if (_0x1ffa9e[_0x2d45a6(0x468)] === _0x28c0f4['LKTdR'] && _0x3a541b[_0x2d45a6(0x1e0)] === 'vertical' && _0x28c0f4[_0x2d45a6(0x2f1)](_0x2dc5f1['header']?.['category'], _0x2d45a6(0x289)) && _0x2a3ea9['header'][_0x2d45a6(0x1e0)] === _0x28c0f4[_0x2d45a6(0x394)] && _0x19a812[_0x2d45a6(0x533)]['title']?.[_0x2d45a6(0x350)] === '相关推荐' && _0x37c1f8[_0x2d45a6(0x439)](_0x67063e['items']) && _0x5533c1[_0x2d45a6(0x1a2)][_0x2d45a6(0x2df)](_0x1b3169) && _0xa0a97d['items'][_0x2d45a6(0x4d8)](_0x47aabc => _0x4e7f4f(_0x47aabc) || _0x47aabc?.[_0x2d45a6(0x468)] === 'card' && _0x47aabc['data']?.[_0x2d45a6(0x199)] === 0x8f && _0x47aabc[_0x2d45a6(0x44e)]['is_detail'] === !![]))
                        return ![];
                    if (_0x38b545[_0x2d45a6(0x4c7)] && _0x489fd1[_0x2d45a6(0x468)] === _0x2d45a6(0x261) && _0x110bee['type'] === _0x2d45a6(0x446))
                        return ![];
                    if (_0x3cd836[_0x2d45a6(0x360)] && _0x28c0f4[_0x2d45a6(0x1e6)](_0x2a2309[_0x2d45a6(0x468)], 'card') && _0x28c0f4['gdRGw'](_0x399291[_0x2d45a6(0x44e)]?.['card_type'], 0xe3) && _0x324ffc[_0x2d45a6(0x44e)][_0x2d45a6(0x128)] === !![] && _0x5a3ec8[_0x2d45a6(0x44e)][_0x2d45a6(0x30a)] === 0x1 && typeof _0x44f316['data'][_0x2d45a6(0x4f6)] === _0x2d45a6(0x3db) && /^此条微博有\d+个铁粉参与互动$/[_0x2d45a6(0x1de)](_0x5551ba['data']['desc']) && _0xda4e6e[_0x2d45a6(0x44e)][_0x2d45a6(0x183)]?.['type'] === _0x28c0f4[_0x2d45a6(0x3bd)] && _0x36cf34[_0x2d45a6(0x44e)][_0x2d45a6(0x183)][_0x2d45a6(0x32f)] === '评论')
                        return ![];
                    if (_0x29153d[_0x2d45a6(0x3b7)] && _0x43baf3[_0x2d45a6(0x468)] === _0x2d45a6(0x4da) && _0x1b8392[_0x2d45a6(0x44e)]?.[_0x2d45a6(0x199)] === 0xf8 && _0x5c8d26[_0x2d45a6(0x44e)][_0x2d45a6(0x128)] === !![] && _0x5b0fd5[_0x2d45a6(0x44e)][_0x2d45a6(0x395)] === _0x2d45a6(0x3fc) && _0x3b754a[_0x2d45a6(0x44e)][_0x2d45a6(0x500)] === '大家都在搜' && _0x4cdfe6[_0x2d45a6(0x439)](_0x56f6db[_0x2d45a6(0x44e)]['tag_list']))
                        return ![];
                    if (_0x2d367a['hideDetailFollowRecommendations'] && _0x2ad147[_0x2d45a6(0x468)] === _0x28c0f4['LKTdR'] && _0x58b6f2[_0x2d45a6(0x1e0)] === _0x2d45a6(0x3cd) && _0x476ae9[_0x2d45a6(0x439)](_0x44bd04[_0x2d45a6(0x1a2)]) && _0x13b198[_0x2d45a6(0x1a2)][_0x2d45a6(0x247)] === 0x2 && _0x28c0f4[_0x2d45a6(0x40b)](_0x5aec3b[_0x2d45a6(0x1a2)][0x0]?.[_0x2d45a6(0x468)], _0x2d45a6(0x4da)) && _0x4ac6bb[_0x2d45a6(0x1a2)][0x0][_0x2d45a6(0x44e)]?.['card_type'] === 0x4 && _0x28c0f4[_0x2d45a6(0x373)](_0x4b409e[_0x2d45a6(0x1a2)][0x0][_0x2d45a6(0x44e)][_0x2d45a6(0x128)], !![]) && _0x219c91[_0x2d45a6(0x1a2)][0x0][_0x2d45a6(0x44e)]['desc'] === '关注推荐' && _0x139bfd[_0x2d45a6(0x1a2)][0x1]?.[_0x2d45a6(0x468)] === 'card' && _0xc76b64[_0x2d45a6(0x1a2)][0x1][_0x2d45a6(0x44e)]?.[_0x2d45a6(0x199)] === 0x56 && _0x28c0f4['QhCbA'](_0x4a1159[_0x2d45a6(0x1a2)][0x1]['data']['is_detail'], !![]) && _0x3e1b90[_0x2d45a6(0x439)](_0x387d0b['items'][0x1][_0x2d45a6(0x44e)][_0x2d45a6(0x416)]) && _0x3caebd[_0x2d45a6(0x1a2)][0x1][_0x2d45a6(0x44e)][_0x2d45a6(0x416)]['length'] > 0x0 && _0x3a2ea1[_0x2d45a6(0x1a2)][0x1]['data'][_0x2d45a6(0x416)]['every'](_0x4fe01f => _0x4fe01f?.[_0x2d45a6(0x199)] === 0x3d && _0x5a9482(_0x4fe01f[_0x2d45a6(0x269)])))
                        return ![];
                    const _0x3dd0af = _0x2ebfc8[_0x2d45a6(0x468)] === _0x2d45a6(0x261) && _0x30f1d7[_0x2d45a6(0x1e0)] === 'trend' ? _0x52d552[_0x2d45a6(0x44e)]?.['blog'] : _0x28c0f4[_0x2d45a6(0x373)](_0x32c920[_0x2d45a6(0x468)], _0x2d45a6(0x44a)) ? _0x4d9521[_0x2d45a6(0x44e)] : null;
                    if (_0x500136['category'] === _0x2d45a6(0x261) && _0x28c0f4['JYeot'](_0x1209fd[_0x2d45a6(0x1e0)], _0x28c0f4['kJqdC']) && _0x25772b(_0x3dd0af) && ['广告', '廣告', '热推', '熱推'][_0x2d45a6(0x41b)](_0x33dc67['data']?.['adType']))
                        return ![];
                    if (_0x2a9b08(_0x3dd0af) && _0xa9031f(_0x3dd0af, _0x11b110, _0x2e33f6[_0x2d45a6(0x22a)]))
                        return ![];
                    if (!_0x3a166e['showDetailRecommendations']) {
                        if (_0xeed458[_0x2d45a6(0x468)] === _0x28c0f4['ddRAd'] && _0x59f387[_0x2d45a6(0x1e0)] === 'trend' && _0x399f31[_0x2d45a6(0x44e)]?.[_0x2d45a6(0x260)] === '推荐' && _0x47cec1['data'][_0x2d45a6(0x34c)] === !![] && _0x5454e5(_0x22026f[_0x2d45a6(0x44e)][_0x2d45a6(0x3ea)]))
                            return ![];
                        if (_0x28c0f4['JjsXQ'](_0x4ad33f[_0x2d45a6(0x468)], _0x28c0f4[_0x2d45a6(0x409)]) && _0x48f4bb[_0x2d45a6(0x1e0)] === 'vertical' && _0x500f0f['header']?.[_0x2d45a6(0x468)] === _0x28c0f4[_0x2d45a6(0x2eb)] && _0x529115[_0x2d45a6(0x533)][_0x2d45a6(0x1e0)] === _0x2d45a6(0x523) && _0x4fa74f[_0x2d45a6(0x533)][_0x2d45a6(0x523)]?.[_0x2d45a6(0x350)] === _0x28c0f4[_0x2d45a6(0x13f)] && _0x20ba25['isArray'](_0x464599[_0x2d45a6(0x1a2)]) && _0x7d5a40['items'][_0x2d45a6(0x2df)](_0x181ecc => _0x181ecc?.['category'] === _0x2d45a6(0x4da) && _0x181ecc[_0x2d45a6(0x44e)]?.[_0x2d45a6(0x199)] === 0xa && _0x181ecc[_0x2d45a6(0x44e)][_0x2d45a6(0x128)] === !![] && _0x2eb67c(_0x181ecc[_0x2d45a6(0x44e)][_0x2d45a6(0x269)])) && _0x426fec['items'][_0x2d45a6(0x4d8)](_0x2795f9 => _0x2795f9?.[_0x2d45a6(0x468)] === 'card' && [0xa, 0x8f][_0x2d45a6(0x41b)](_0x2795f9[_0x2d45a6(0x44e)]?.[_0x2d45a6(0x199)]) && _0x2795f9[_0x2d45a6(0x44e)][_0x2d45a6(0x128)] === !![]))
                            return ![];
                    }
                    return !![];
                } }, _0x3de843 = _0x3027b8 => _0x233a16(_0x4ea80b ? _0x3027b8 : { 'response': { 'status': Number(_0x3027b8[_0x566fca(0x36f)][_0x566fca(0x11f)]('\x20')[0x1]), 'headers': _0x3027b8['headers'], 'body': _0x3027b8[_0x566fca(0x160)] } }), _0x1ffacc = (_0x309ded, _0x1fa5b8) => { const _0x19d88d = _0x566fca, _0x18eb8f = { 'IVnAC': function (_0x241585, _0x181093) { return _0x241585(_0x181093); }, 'SnKLC': function (_0x456bc6, _0x512723, _0x5aa8fe) { return _0x49ceb2['yuxEC'](_0x456bc6, _0x512723, _0x5aa8fe); }, 'hGfGA': function (_0x569d2d, _0x303dc0) { const _0x36b286 = ddgksf2021_0x2175; return _0x49ceb2[_0x36b286(0x181)](_0x569d2d, _0x303dc0); }, 'hAXDy': _0x49ceb2[_0x19d88d(0x4af)], 'ElnFI': _0x19d88d(0x421) }; let _0x138e47 = ![]; const _0x4f0366 = (_0x2c5402, _0x3fffbd, _0x5c0803) => { if (_0x138e47)
                    return; _0x138e47 = !![], _0x1fa5b8(_0x2c5402, Number(_0x3fffbd), _0x5c0803); }, _0x1b95d7 = { 'url': _0x309ded, 'method': 'GET', 'headers': { 'Accept': 'application/json' } }; try {
                    if (_0x49ceb2['NryLu'] === _0x49ceb2[_0x19d88d(0x4fe)]) {
                        if (_0x26bb63[_0x19d88d(0x439)](_0x52188e['items']))
                            _0x2e0089[_0x19d88d(0x1a2)] = _0x360866(_0x3e03ee[_0x19d88d(0x1a2)], _0x428abe);
                    }
                    else {
                        if (_0x4ea80b && _0x49ceb2[_0x19d88d(0x443)](typeof _0x564ee9['task']?.[_0x19d88d(0x230)], _0x19d88d(0x211))) {
                            if (_0x49ceb2['gEdVv'] === _0x19d88d(0x4f3))
                                _0x1b95d7[_0x19d88d(0x2d2)] = { 'redirection': ![], 'auto-cookie': ![] }, Promise[_0x19d88d(0x336)](_0x564ee9[_0x19d88d(0x338)]['fetch'](_0x1b95d7))[_0x19d88d(0x1e4)](_0x1c7dbb => _0x4f0366(null, _0x1c7dbb?.[_0x19d88d(0x3d7)], _0x1c7dbb?.[_0x19d88d(0x160)]), () => _0x4f0366(!![]));
                            else {
                                if (_0x1fbaa8[_0x19d88d(0x439)](_0x354271[_0x19d88d(0x272)]))
                                    _0x54e3e8[_0x19d88d(0x272)] = _0x3f9b38[_0x19d88d(0x272)][_0x19d88d(0x39c)](_0x34b5ed => !_0x516090(_0x34b5ed, _0x276927, _0x35c1cb))[_0x19d88d(0x459)](_0x4be620 => { return _0x49dd50(_0x4be620, _0x1e7519), _0x4be620; });
                                const _0x40d18f = _0x3e76d1 => _0x3e76d1[_0x19d88d(0x39c)](_0x1a69b8 => !_0x3946e6(_0x1a69b8, _0x421800, _0x341814) && !(_0x3c4de0(_0x1a69b8?.[_0x19d88d(0x51f)]) && _0x508c16(_0x1a69b8[_0x19d88d(0x51f)], _0x5c5b1a, _0x207f4c)))[_0x19d88d(0x459)](_0x2198ed => { const _0x2c9da3 = _0x19d88d; if (_0x353684(_0x2198ed) && _0x2d7374['isArray'](_0x2198ed[_0x2c9da3(0x2e3)]))
                                    _0x2198ed[_0x2c9da3(0x2e3)] = _0x18eb8f[_0x2c9da3(0x3d5)](_0x40d18f, _0x2198ed[_0x2c9da3(0x2e3)]); return _0x18eb8f[_0x2c9da3(0x3d2)](_0xc58f30, _0x2198ed?.['mblog'], _0x349530), _0x2198ed; });
                                if (_0x16ad26[_0x19d88d(0x439)](_0x1ddda5[_0x19d88d(0x310)]))
                                    _0x1ab294['cards'] = _0x40d18f(_0x337800[_0x19d88d(0x310)]);
                            }
                        }
                        else {
                            if (!_0x4ea80b && _0x49ceb2['XiavI'](typeof _0x564ee9[_0x19d88d(0x329)]?.['get'], _0x19d88d(0x211))) {
                                if (_0x722e5 === _0x19d88d(0x52a))
                                    _0x1b95d7['timeout'] = 0x7d0;
                                else {
                                    if (_0x722e5 === _0x49ceb2[_0x19d88d(0x4af)] || _0x722e5 === _0x19d88d(0x421))
                                        _0x1b95d7['timeout'] = 0x2;
                                }
                                _0x564ee9[_0x19d88d(0x329)][_0x19d88d(0x4cc)](_0x1b95d7, (_0x516c0c, _0x16f907, _0x4adf31) => _0x4f0366(Boolean(_0x516c0c), _0x16f907?.[_0x19d88d(0x36f)] ?? _0x16f907?.[_0x19d88d(0x3d7)], _0x4adf31));
                            }
                            else
                                _0x4f0366(!![]);
                        }
                    }
                }
                catch (_0x374a99) {
                    if (_0x49ceb2[_0x19d88d(0x2ec)](_0x19d88d(0x4ca), 'rBkZR')) {
                        if (_0x4f5c58 && _0x18eb8f[_0x19d88d(0x4a0)](typeof _0x44e758['task']?.[_0x19d88d(0x230)], 'function'))
                            _0x45fb5b[_0x19d88d(0x2d2)] = { 'redirection': ![], 'auto-cookie': ![] }, _0x15e212[_0x19d88d(0x336)](_0xea0e96[_0x19d88d(0x338)][_0x19d88d(0x230)](_0x5ac2d1))[_0x19d88d(0x1e4)](_0x59080f => _0xf8d59e(null, _0x59080f?.['statusCode'], _0x59080f?.[_0x19d88d(0x160)]), () => _0x277cf6(!![]));
                        else {
                            if (!_0xf5d011 && typeof _0x143844[_0x19d88d(0x329)]?.[_0x19d88d(0x4cc)] === _0x19d88d(0x211)) {
                                if (_0x536c88 === _0x19d88d(0x52a))
                                    _0x46a164['timeout'] = 0x7d0;
                                else {
                                    if (_0x26d9c2 === _0x18eb8f[_0x19d88d(0x287)] || _0x18eb8f[_0x19d88d(0x4a0)](_0x386ea8, _0x18eb8f['ElnFI']))
                                        _0xc3c45c['timeout'] = 0x2;
                                }
                                _0x23561b[_0x19d88d(0x329)][_0x19d88d(0x4cc)](_0x1cc84d, (_0x2f78d4, _0x122396, _0x2482b3) => _0x411f8c(_0x33bc62(_0x2f78d4), _0x122396?.[_0x19d88d(0x36f)] ?? _0x122396?.['statusCode'], _0x2482b3));
                            }
                            else
                                _0x18eb8f[_0x19d88d(0x3d5)](_0x5ab700, !![]);
                        }
                    }
                    else
                        _0x49ceb2['eoLkp'](_0x4f0366, !![]);
                } }; return { 'client': _0x722e5, 'prefs': _0xb3919a, 'complete': _0x233a16, 'localResponse': _0x3de843, 'fetchJSON': _0x1ffacc }; }
                function ddgksf2021_0x2175(_0x5d0eb2, _0x4d2faa) { const _0x57569b = ddgksf2021_0x5756(); return ddgksf2021_0x2175 = function (_0x2175ae, _0x2ff332) { _0x2175ae = _0x2175ae - 0x10b; let _0x54c0b7 = _0x57569b[_0x2175ae]; if (ddgksf2021_0x2175['fLZOKN'] === undefined) {
                    var _0x45443f = function (_0x291a6a) { const _0x184152 = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/='; let _0x5ceb03 = '', _0x5cc819 = ''; for (let _0xd00668 = 0x0, _0x4563ba, _0x8d7510, _0xa8518e = 0x0; _0x8d7510 = _0x291a6a['charAt'](_0xa8518e++); ~_0x8d7510 && (_0x4563ba = _0xd00668 % 0x4 ? _0x4563ba * 0x40 + _0x8d7510 : _0x8d7510, _0xd00668++ % 0x4) ? _0x5ceb03 += String['fromCharCode'](0xff & _0x4563ba >> (-0x2 * _0xd00668 & 0x6)) : 0x0) {
                        _0x8d7510 = _0x184152['indexOf'](_0x8d7510);
                    } for (let _0x6cc03a = 0x0, _0x51c141 = _0x5ceb03['length']; _0x6cc03a < _0x51c141; _0x6cc03a++) {
                        _0x5cc819 += '%' + ('00' + _0x5ceb03['charCodeAt'](_0x6cc03a)['toString'](0x10))['slice'](-0x2);
                    } return decodeURIComponent(_0x5cc819); };
                    ddgksf2021_0x2175['gfGUdl'] = _0x45443f, _0x5d0eb2 = arguments, ddgksf2021_0x2175['fLZOKN'] = !![];
                } const _0x17e235 = _0x57569b[0x0], _0x528d88 = _0x2175ae + _0x17e235, _0x35a975 = _0x5d0eb2[_0x528d88]; return !_0x35a975 ? (_0x54c0b7 = ddgksf2021_0x2175['gfGUdl'](_0x54c0b7), _0x5d0eb2[_0x528d88] = _0x54c0b7) : _0x54c0b7 = _0x35a975, _0x54c0b7; }, ddgksf2021_0x2175(_0x5d0eb2, _0x4d2faa); }
                ddgksf2021_0x2f91c7(0x4b6);
                function createStartupImageResolver() { const _0x1074d0 = ddgksf2021_0x2f91c7, _0x10ae89 = { 'aOQFl': function (_0x39545f, _0x321c55) { return _0x39545f(_0x321c55); }, 'XqvTu': function (_0x34e667, _0x706086) { return _0x34e667 !== _0x706086; }, 'QOBel': 'yAtyS', 'LMqKh': _0x1074d0(0x35a), 'BhKkC': _0x1074d0(0x17f), 'meXkh': function (_0x3d78a1, _0x202326) { return _0x3d78a1(_0x202326); }, 'CPoNo': function (_0x389e27, _0xb58c5c) { return _0x389e27(_0xb58c5c); }, 'wBEzP': 'string', 'rqbky': function (_0x601b7c, _0x11bed4) { return _0x601b7c !== _0x11bed4; }, 'iyVNd': function (_0x59907b, _0x9e3b7d) { return _0x59907b * _0x9e3b7d; }, 'JGGcK': function (_0x3c1fc0, _0x1e629b) { return _0x3c1fc0 + _0x1e629b; }, 'zkFpI': function (_0x1912b2, _0x3a0a51) { return _0x1912b2(_0x3a0a51); }, 'pjImX': function (_0x1b323c, _0x2de491, _0x53a340) { return _0x1b323c(_0x2de491, _0x53a340); }, 'ZTivV': 'weibo_startup_bing_v1', 'jKCkX': _0x1074d0(0x3ff) }, _0x9becae = _0x10ae89[_0x1074d0(0x214)], _0x4758d3 = _0x10ae89[_0x1074d0(0x1c8)], _0x39c734 = _0x11addd => typeof _0x11addd === 'string' && /^https:\/\/www\.bing\.com\/th\?id=OHR\.[a-z0-9_-]+_1080x1920\.jpg$/i['test'](_0x11addd); return function _0x489f76(_0x162c3d, _0x587cb4, _0x5852a4, _0x58aab6) { const _0x1e8680 = _0x1074d0, _0x21c8c1 = { 'GsayT': 'GywpF', 'BGZXl': _0x1e8680(0x36d), 'gxhEb': function (_0x3716ac, _0x1d7478) { return _0x3716ac === _0x1d7478; }, 'Wgxky': function (_0x5e4463, _0x46152f) { return _0x5e4463 === _0x46152f; } }, _0x13f99b = _0x58aab6?.['now'] ?? Date['now'](), _0x570540 = new Date(_0x13f99b + _0x10ae89[_0x1e8680(0x318)](0x8, 0x36ee80))[_0x1e8680(0x363)]()['slice'](0x0, 0xa), _0x50b9b8 = _0x58aab6?.[_0x1e8680(0x536)] || setTimeout, _0x74b300 = _0x58aab6?.[_0x1e8680(0x374)] || clearTimeout; let _0x277e2f = {}, _0x1d6b45 = ![], _0x31a460; try {
                    _0x277e2f = JSON[_0x1e8680(0x33f)](_0x162c3d?.[_0x1e8680(0x114)](_0x9becae) || '{}') || {};
                }
                catch (_0x3bd997) { } const _0x3f3bbd = _0x39c734(_0x277e2f[_0x1e8680(0x1ba)]) && Number['isSafeInteger'](_0x277e2f[_0x1e8680(0x15d)]) && _0x277e2f[_0x1e8680(0x15d)] <= _0x13f99b && _0x13f99b - _0x277e2f[_0x1e8680(0x15d)] <= _0x10ae89[_0x1e8680(0x318)](0x7, 0x5265c00), _0xda110a = _0x3f3bbd ? { 'imageUrl': _0x277e2f[_0x1e8680(0x1ba)], 'now': _0x13f99b } : null, _0x5b6fb7 = _0x401a6b => { const _0x884fa3 = _0x1e8680; if (_0x21c8c1[_0x884fa3(0x3f3)] !== _0x21c8c1[_0x884fa3(0x3bc)]) {
                    if (_0x1d6b45)
                        return;
                    _0x1d6b45 = !![];
                    if (_0x31a460 !== undefined)
                        _0x74b300(_0x31a460);
                    _0x5852a4(_0x401a6b);
                }
                else {
                    if (_0x3b996b[_0x884fa3(0x439)](_0x245150[_0x884fa3(0x208)]?.[_0x884fa3(0x44e)]?.[_0x884fa3(0x1a2)]))
                        _0x45d111['pageHeader'][_0x884fa3(0x44e)][_0x884fa3(0x1a2)] = _0x25622a(_0x5600bc[_0x884fa3(0x208)][_0x884fa3(0x44e)][_0x884fa3(0x1a2)], _0xa79862);
                    const _0x486664 = _0x11b8ec[_0x884fa3(0x408)]?.['extend']?.[_0x884fa3(0x2ff)];
                    if (_0x5a55fe['hideDetailFanGuide'] && _0x4ee6e0(_0x486664) && _0x486664[_0x884fa3(0x3b6)] === 0x1 && _0x486664[_0x884fa3(0x414)] === '此条微博有%s个铁粉参与互动' && typeof _0x486664[_0x884fa3(0x15f)] === 'string')
                        delete _0x478ab4[_0x884fa3(0x408)][_0x884fa3(0x403)][_0x884fa3(0x2ff)];
                    _0x2f8649(_0x54879a[_0x884fa3(0x408)]?.['status'], _0x6408c, _0x39f4d4[_0x884fa3(0x22a)]);
                } }; if (_0x3f3bbd && _0x277e2f[_0x1e8680(0x21e)] === _0x570540) {
                    _0x5b6fb7(_0xda110a);
                    return;
                } if (Number[_0x1e8680(0x1c3)](_0x277e2f['retryAfter']) && _0x277e2f[_0x1e8680(0x49e)] > _0x13f99b && _0x277e2f[_0x1e8680(0x49e)] <= _0x10ae89[_0x1e8680(0x482)](_0x13f99b, 0x493e0)) {
                    _0x10ae89[_0x1e8680(0x501)](_0x5b6fb7, _0xda110a);
                    return;
                } const _0x1d96b9 = _0x466ea2 => { const _0x4b7d1c = _0x1e8680, _0x4a8a72 = { 'ApbBK': function (_0x20fa05, _0x4c7be2) { return _0x20fa05(_0x4c7be2); }, 'pVjfr': function (_0x250cd8, _0x2fb6c7) { return _0x250cd8(_0x2fb6c7); }, 'YNcXY': function (_0x2a957c, _0x2a783f) { return _0x10ae89['aOQFl'](_0x2a957c, _0x2a783f); } }; if (_0x10ae89[_0x4b7d1c(0x191)](_0x4b7d1c(0x27d), _0x10ae89['QOBel'])) {
                    const _0x93b536 = _0x4b7d1c(0x3ab)['split']('|');
                    let _0x24d16b = 0x0;
                    while (!![]) {
                        switch (_0x93b536[_0x24d16b++]) {
                            case '0':
                                if (_0x48cac1(_0x4b7d1c(0x504)) && _0x1e357c(_0x501512))
                                    return ![];
                                continue;
                            case '1':
                                if (!_0x19c810(_0x5cd447))
                                    return !![];
                                continue;
                            case '2':
                                if ((_0x34f744[_0x4b7d1c(0x18b)] || _0x2805c6(_0x4b7d1c(0x41a))) && _0x4a8a72[_0x4b7d1c(0x358)](_0x193e90, _0x2c9653))
                                    return ![];
                                continue;
                            case '3':
                                if (_0x4a8a72[_0x4b7d1c(0x10c)](_0x33ddab, 'profile_services') && _0x24073f[_0x4b7d1c(0x468)] === 'card' && _0x511fd1['data']?.[_0x4b7d1c(0x199)] === 0xec && typeof _0x9e62b2['data'][_0x4b7d1c(0x4b9)] === 'string')
                                    return ![];
                                continue;
                            case '4': return !(_0x7a2440[_0x4b7d1c(0x18b)] && _0xf3c84a[_0x4b7d1c(0x439)](_0x1440ca[_0x4b7d1c(0x493)]?.['promotion']?.['monitor_url']) && _0x4bae2c[_0x4b7d1c(0x493)][_0x4b7d1c(0x1ef)][_0x4b7d1c(0x38e)][_0x4b7d1c(0x247)] > 0x0);
                            case '5':
                                if (_0x308fa3[_0x4b7d1c(0x2e6)] && !_0x39fd7c(_0x4b05b1, _0x1855da['itemId']) && !_0x44caeb(_0x4e7097) && _0x4a8a72[_0x4b7d1c(0x358)](_0x41d4c4, _0x429cb0))
                                    return ![];
                                continue;
                            case '6':
                                if ([_0x4b7d1c(0x44a), _0x4b7d1c(0x4da)]['includes'](_0x2d8691[_0x4b7d1c(0x468)]) && _0x4a8a72['YNcXY'](_0x382233, _0x4ff1fe[_0x4b7d1c(0x44e)]) && _0x253423(_0x42bd0f[_0x4b7d1c(0x44e)], _0xc12147, _0xbc5bcc[_0x4b7d1c(0x18b)]))
                                    return ![];
                                continue;
                            case '7':
                                if (_0x3390fb(_0x22bc7c[_0x4b7d1c(0x2b5)]))
                                    return ![];
                                continue;
                        }
                        break;
                    }
                }
                else
                    try {
                        if (_0x10ae89[_0x4b7d1c(0x133)] === _0x4b7d1c(0x322))
                            return {};
                        else
                            _0x162c3d?.[_0x4b7d1c(0x22e)](JSON[_0x4b7d1c(0x163)](_0x466ea2), _0x9becae);
                    }
                    catch (_0xed97f8) { } }, _0x869348 = () => { const _0x37bbd0 = _0x1e8680; if (_0x37bbd0(0x17f) === _0x10ae89[_0x37bbd0(0x434)]) {
                    if (_0x1d6b45)
                        return;
                    _0x10ae89[_0x37bbd0(0x32d)](_0x1d96b9, Object[_0x37bbd0(0x1ad)](_0x3f3bbd ? _0x277e2f : {}, { 'retryAfter': _0x13f99b + 0x493e0 })), _0x10ae89['CPoNo'](_0x5b6fb7, _0xda110a);
                }
                else {
                    if (!_0x3bc9e6(_0x11dbe6))
                        return ![];
                    return _0x3b6497[_0x37bbd0(0x25a)] === !![] || _0x21c8c1[_0x37bbd0(0x235)](_0x5158b4['is_ad'], 0x1) || _0x21c8c1['Wgxky'](_0x56a031['promotion']?.[_0x37bbd0(0x1e0)], 'ad') || ['广告', '热推'][_0x37bbd0(0x41b)](_0x2da081['mblogtypename']) || _0x12068e[_0x37bbd0(0x355)]?.[_0x37bbd0(0x418)]?.[_0x37bbd0(0x1d3)] === 'ad' || _0x21c8c1['gxhEb'](_0x318fac['actionlog']?.['source'], 'ad') || _0x200e6c['content_auth_info']?.[_0x37bbd0(0x390)] === '广告' || _0x21c8c1[_0x37bbd0(0x235)](_0x6d05c9[_0x37bbd0(0x2d9)]?.[_0x37bbd0(0x390)], '广告');
                } }; _0x31a460 = _0x50b9b8(_0x869348, 0x9c4); try {
                    _0x10ae89[_0x1e8680(0x2fd)](_0x587cb4, _0x4758d3, (_0x5edf2b, _0x39d69f, _0x2ee08f) => { const _0x322b6e = _0x1e8680; if (_0x1d6b45)
                        return; try {
                        if (_0x5edf2b || _0x39d69f !== 0xc8 || typeof _0x2ee08f !== 'string' || _0x2ee08f[_0x322b6e(0x247)] > 0x20000) {
                            _0x869348();
                            return;
                        }
                        const _0x2bf9cc = JSON[_0x322b6e(0x33f)](_0x2ee08f)?.[_0x322b6e(0x118)]?.[0x0];
                        if (typeof _0x2bf9cc?.[_0x322b6e(0x32e)] !== _0x10ae89[_0x322b6e(0x26a)] || !/^\/th\?id=OHR\.[a-z0-9_-]+$/i[_0x322b6e(0x1de)](_0x2bf9cc[_0x322b6e(0x32e)])) {
                            _0x869348();
                            return;
                        }
                        const _0x1f41d5 = _0x322b6e(0x4d3) + _0x2bf9cc[_0x322b6e(0x32e)] + '_1080x1920.jpg';
                        _0x10ae89[_0x322b6e(0x32d)](_0x1d96b9, { 'day': _0x570540, 'timestamp': _0x13f99b, 'imageUrl': _0x1f41d5 }), _0x5b6fb7({ 'imageUrl': _0x1f41d5, 'now': _0x13f99b });
                    }
                    catch (_0xb90a60) {
                        if (_0x10ae89[_0x322b6e(0x3e5)](_0x322b6e(0x30b), 'mArCK'))
                            return _0x258819('400\x20Bad\x20Request', { 'error': '配置格式错误' });
                        else
                            _0x869348();
                    } });
                }
                catch (_0x3bf747) {
                    _0x869348();
                } }; }
                'use\x20strict';
                function createSettingsHandler(_0xb86014, _0x2b077e) { const _0x335bb5 = ddgksf2021_0x2f91c7, _0x3c25b2 = { 'Lgjke': _0x335bb5(0x285), 'kOPwH': _0x335bb5(0x333), 'SgoEE': _0x335bb5(0x3b9), 'aZdAX': _0x335bb5(0x34f), 'CwlSo': _0x335bb5(0x4b1), 'pStwF': 'profileGroupList', 'SfCCG': function (_0x8017b6, _0x58240b) { return _0x8017b6 === _0x58240b; }, 'CAjDV': _0x335bb5(0x40c), 'rsOWz': _0x335bb5(0x2e2), 'vRaWz': function (_0x31d9dc, _0x58f9e0) { return _0x31d9dc !== _0x58f9e0; }, 'tnvEa': 'string', 'waAlJ': _0x335bb5(0x3b8), 'kloUw': _0x335bb5(0x270), 'SyJIA': _0x335bb5(0x125), 'ajKcm': _0x335bb5(0x2fe), 'gqHGU': _0x335bb5(0x314), 'PZiWA': function (_0x580bc9, _0x2ba4cf, _0x1d49b8, _0x14ab22) { return _0x580bc9(_0x2ba4cf, _0x1d49b8, _0x14ab22); }, 'fMfzd': _0x335bb5(0x340), 'ItCVa': _0x335bb5(0x4a6), 'iMsRq': function (_0x4e7f7d, _0x331aec) { return _0x4e7f7d !== _0x331aec; }, 'xFfGh': '400\x20Bad\x20Request', 'wMbFG': _0x335bb5(0x471), 'jpfOR': function (_0x49a9b7) { return _0x49a9b7(); } }, _0x488176 = _0x288bf8 => _0x288bf8 !== null && typeof _0x288bf8 === _0x335bb5(0x50d) && !Array[_0x335bb5(0x439)](_0x288bf8); function _0x501e4c(_0x85c919, _0x2c8917, _0x53002c) { const _0x59cb11 = _0x335bb5; return { 'status': _0x59cb11(0x18f) + _0x85c919, 'headers': { 'Content-Type': _0x53002c ? _0x59cb11(0x231) : _0x3c25b2[_0x59cb11(0x31c)], 'Cache-Control': _0x3c25b2['kOPwH'], 'Connection': _0x3c25b2[_0x59cb11(0x20b)], 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': _0x3c25b2[_0x59cb11(0x16e)] }, 'body': _0x53002c ? _0x2c8917 : JSON['stringify'](Object[_0x59cb11(0x1ad)]({ 'service': _0x59cb11(0x325) }, _0x2c8917)) }; } function _0x4edfd9(_0x5b74a2) { const _0x420f05 = _0x335bb5, _0x50e19f = { 'wRwZS': _0x420f05(0x464), 'NcClI': _0x420f05(0x44b), 'NTClM': 'integer', 'Adxng': function (_0x3ec7a3, _0x322e09) { return _0x3ec7a3 >= _0x322e09; }, 'fyrVs': _0x420f05(0x115), 'hcqhA': function (_0x19bcaf, _0x11d50f) { return _0x19bcaf === _0x11d50f; }, 'OnPjT': _0x3c25b2[_0x420f05(0x11d)], 'ibeaL': _0x3c25b2[_0x420f05(0x2a4)], 'Nreyt': _0x420f05(0x18c), 'rwEnM': function (_0x3834fd, _0x2cadc8) { const _0x4b054a = _0x420f05; return _0x3c25b2[_0x4b054a(0x3e1)](_0x3834fd, _0x2cadc8); }, 'EmzOu': _0x3c25b2[_0x420f05(0x162)], 'DrjHI': function (_0x4d7be8, _0x2a0f6b) { return _0x4d7be8 <= _0x2a0f6b; } }; if (_0x420f05(0x401) === _0x420f05(0x401)) {
                    if (!_0x488176(_0x5b74a2) || !Object['keys'](_0x5b74a2)['length'])
                        return ![];
                    return Object[_0x420f05(0x3ba)](_0x5b74a2)[_0x420f05(0x4d8)](_0x2a50fe => { const _0x4f8f1b = _0x420f05, _0x110e75 = _0xb86014[_0x4f8f1b(0x1c1)][_0x4f8f1b(0x472)](_0x52e626 => _0x52e626[_0x4f8f1b(0x328)] === _0x2a50fe), _0x4299b3 = _0x5b74a2[_0x2a50fe]; if (!_0x110e75)
                        return ![]; if (_0x110e75[_0x4f8f1b(0x1e0)] === _0x50e19f[_0x4f8f1b(0x473)])
                        return typeof _0x4299b3 === _0x4f8f1b(0x464); if (_0x110e75[_0x4f8f1b(0x1e0)] === _0x50e19f[_0x4f8f1b(0x16b)])
                        return _0x110e75['options'][_0x4f8f1b(0x2df)](_0xf42b2e => _0xf42b2e[_0x4f8f1b(0x4c5)] === _0x4299b3); if (_0x110e75['type'] === _0x4f8f1b(0x379))
                        return _0x4299b3 === null || Number[_0x4f8f1b(0x190)](_0x4299b3) && _0x4299b3 >= 0xa && _0x4299b3 <= 0x1e; if (_0x110e75[_0x4f8f1b(0x1e0)] === _0x50e19f[_0x4f8f1b(0x1ce)])
                        return Number[_0x4f8f1b(0x190)](_0x4299b3) && _0x50e19f[_0x4f8f1b(0x3f1)](_0x4299b3, _0x110e75[_0x4f8f1b(0x37e)]) && _0x4299b3 <= _0x110e75['max']; if (_0x110e75[_0x4f8f1b(0x1e0)] === 'imageUrl')
                        return _0xb86014[_0x4f8f1b(0x4a7)](_0x4299b3); if (_0x110e75[_0x4f8f1b(0x1e0)] === _0x50e19f[_0x4f8f1b(0x503)])
                        return Array[_0x4f8f1b(0x439)](_0x4299b3) && _0x4299b3[_0x4f8f1b(0x247)] <= 0x3e8 && _0x4299b3[_0x4f8f1b(0x4d8)](_0x5b21c8 => typeof _0x5b21c8 === _0x4f8f1b(0x3db) && /^\d{1,30}$/[_0x4f8f1b(0x1de)](_0x5b21c8)); if (_0x50e19f['hcqhA'](_0x110e75[_0x4f8f1b(0x1e0)], _0x50e19f['OnPjT']))
                        return Array[_0x4f8f1b(0x439)](_0x4299b3) && _0x4299b3['every'](_0xb57745 => Object[_0x4f8f1b(0x246)]['hasOwnProperty'][_0x4f8f1b(0x405)](_0xb86014[_0x4f8f1b(0x3d8)], _0xb57745)); if (_0x50e19f[_0x4f8f1b(0x1f2)](_0x110e75['type'], _0x50e19f['ibeaL']))
                        return Array[_0x4f8f1b(0x439)](_0x4299b3) && _0x4299b3[_0x4f8f1b(0x4d8)](_0x5c8d81 => typeof _0x5c8d81 === 'string' && Object[_0x4f8f1b(0x246)][_0x4f8f1b(0x3d1)][_0x4f8f1b(0x405)](_0xb86014[_0x4f8f1b(0x342)], _0x5c8d81)); if (_0x110e75[_0x4f8f1b(0x1e0)] === _0x50e19f[_0x4f8f1b(0x2bd)])
                        return Array[_0x4f8f1b(0x439)](_0x4299b3) && _0x4299b3[_0x4f8f1b(0x4d8)](_0x17c4e9 => typeof _0x17c4e9 === _0x4f8f1b(0x3db) && Object[_0x4f8f1b(0x246)][_0x4f8f1b(0x3d1)][_0x4f8f1b(0x405)](_0xb86014[_0x4f8f1b(0x367)], _0x17c4e9)); if (_0x50e19f['rwEnM'](_0x110e75[_0x4f8f1b(0x1e0)], _0x50e19f[_0x4f8f1b(0x1fe)]))
                        return Array['isArray'](_0x4299b3) && _0x4299b3['every'](_0x69bb39 => typeof _0x69bb39 === _0x4f8f1b(0x3db) && Object[_0x4f8f1b(0x246)]['hasOwnProperty'][_0x4f8f1b(0x405)](_0xb86014['DISCOVERY_CHANNELS'], _0x69bb39)); if (_0x50e19f[_0x4f8f1b(0x1f2)](_0x110e75[_0x4f8f1b(0x1e0)], _0x4f8f1b(0x4c9)))
                        return _0x488176(_0x4299b3) && _0x50e19f['DrjHI'](Object[_0x4f8f1b(0x3ba)](_0x4299b3)[_0x4f8f1b(0x247)], 0x64) && Object[_0x4f8f1b(0x3ba)](_0x4299b3)[_0x4f8f1b(0x4d8)](_0x5218bd => _0x5218bd[_0x4f8f1b(0x247)] > 0x0 && _0x5218bd[_0x4f8f1b(0x247)] <= 0x1e && typeof _0x4299b3[_0x5218bd] === _0x4f8f1b(0x3db) && _0x4299b3[_0x5218bd][_0x4f8f1b(0x526)]() && _0x4299b3[_0x5218bd][_0x4f8f1b(0x247)] <= 0x1e); return ![]; });
                }
                else
                    _0x33df9a = _0x592627[_0x420f05(0x33f)](_0x3a56db['body']); } return function _0x37acb1(_0x9d88c6, _0x2f550e) { const _0x44cfc1 = _0x335bb5; try {
                    if (_0x3c25b2['rsOWz'] !== _0x44cfc1(0x2e2)) {
                        if (_0x43d776[0x0] === '\x22')
                            _0x471d46['push'](_0x12d959[_0x44cfc1(0x33f)](_0x328565));
                        return _0x43ed10;
                    }
                    else {
                        const _0x2e6a30 = _0x9d88c6?.[_0x44cfc1(0x204)];
                        if (_0x3c25b2[_0x44cfc1(0x382)](typeof _0x2e6a30, _0x3c25b2[_0x44cfc1(0x41f)]) || !_0x2e6a30[_0x44cfc1(0x1f9)](_0xb86014[_0x44cfc1(0x173)]))
                            return _0x501e4c(_0x44cfc1(0x1d6), { 'error': _0x3c25b2[_0x44cfc1(0x349)] });
                        const _0x1bfc25 = _0x2e6a30['slice'](_0xb86014['SETTINGS_URL'][_0x44cfc1(0x247)])[_0x44cfc1(0x11f)](/[?#]/, 0x1)[0x0], _0x21989d = {};
                        for (const _0x3670eb of Object[_0x44cfc1(0x3ba)](_0x9d88c6[_0x44cfc1(0x3e7)] || {}))
                            _0x21989d[_0x3670eb['toLowerCase']()] = _0x9d88c6[_0x44cfc1(0x3e7)][_0x3670eb];
                        const _0x59b63a = () => _0xb86014[_0x44cfc1(0x33a)](_0xb86014[_0x44cfc1(0x397)], _0xb86014[_0x44cfc1(0x2dd)](_0x2f550e));
                        if (_0x3c25b2[_0x44cfc1(0x3e1)](_0x1bfc25, '') || _0x1bfc25 === _0x3c25b2[_0x44cfc1(0x43e)]) {
                            if (_0x3c25b2['SyJIA'] === 'xjhUt') {
                                if (_0x3c25b2[_0x44cfc1(0x382)](_0x9d88c6['method'], _0x3c25b2[_0x44cfc1(0x179)]))
                                    return _0x501e4c(_0x3c25b2[_0x44cfc1(0x3bb)], { 'error': _0x44cfc1(0x3ec) });
                                return _0x1bfc25 === '' ? _0x3c25b2['PZiWA'](_0x501e4c, _0x44cfc1(0x471), _0x2b077e, !![]) : _0x501e4c(_0x44cfc1(0x471), { 'appName': _0xb86014[_0x44cfc1(0x40e)], 'version': _0xb86014[_0x44cfc1(0x300)], 'settings': _0xb86014[_0x44cfc1(0x1c1)], 'modules': _0xb86014[_0x44cfc1(0x3d8)], 'profileGroups': _0xb86014[_0x44cfc1(0x342)], 'discoveryChannels': _0xb86014[_0x44cfc1(0x30e)], 'followingGroups': _0xb86014[_0x44cfc1(0x367)], 'config': _0x59b63a() });
                            }
                            else {
                                if (_0x286725[0x0] === '\x22')
                                    return _0x5b11e6;
                                const _0x261bb1 = _0x44da76(_0x13613e);
                                if (_0x3101a1[_0x44cfc1(0x3e8)](_0x261bb1) && (!_0x4f873d[_0x44cfc1(0x190)](_0x261bb1) || _0x18941e[_0x44cfc1(0x1c3)](_0x261bb1)))
                                    return _0x3e496a;
                                const _0x58d58d = _0x362ce2 + _0x5972cf++ + '__';
                                return _0x2fc5b6[_0x58d58d] = _0x4f76c5, _0xd5b55d[_0x44cfc1(0x163)](_0x58d58d);
                            }
                        }
                        if (_0x1bfc25 !== 'api/save' && _0x1bfc25 !== _0x3c25b2['fMfzd'])
                            return _0x501e4c(_0x3c25b2['ItCVa'], { 'error': _0x44cfc1(0x122) });
                        if (_0x9d88c6[_0x44cfc1(0x16c)] !== _0x44cfc1(0x337) || _0x3c25b2[_0x44cfc1(0x458)](_0x21989d[_0x44cfc1(0x4a8)], '1') || !/^application\/json(?:;|$)/i['test'](_0x21989d[_0x44cfc1(0x49b)] || '') || _0x21989d[_0x44cfc1(0x1eb)] && _0x21989d[_0x44cfc1(0x1eb)] !== _0xb86014[_0x44cfc1(0x4a1)])
                            return _0x501e4c(_0x44cfc1(0x1d6), { 'error': '保存请求不受支持' });
                        if (typeof _0x9d88c6[_0x44cfc1(0x160)] !== _0x44cfc1(0x3db) || _0x9d88c6[_0x44cfc1(0x160)][_0x44cfc1(0x247)] > 0x10000)
                            return _0x501e4c(_0x44cfc1(0x3e0), { 'error': _0x44cfc1(0x50e) });
                        let _0x4de714;
                        try {
                            _0x4de714 = JSON['parse'](_0x9d88c6[_0x44cfc1(0x160)]);
                        }
                        catch (_0x49f147) {
                            return _0x501e4c(_0x3c25b2[_0x44cfc1(0x440)], { 'error': '配置格式错误' });
                        }
                        if (_0x1bfc25 === _0x44cfc1(0x340)) {
                            if (!_0x488176(_0x4de714) || _0x4de714['reset'] !== !![] || _0x3c25b2[_0x44cfc1(0x458)](Object[_0x44cfc1(0x3ba)](_0x4de714)['length'], 0x1))
                                return _0x501e4c(_0x3c25b2['xFfGh'], { 'error': '恢复请求格式错误' });
                            _0x4de714 = _0xb86014[_0x44cfc1(0x33a)](_0xb86014[_0x44cfc1(0x397)]);
                        }
                        else {
                            if (!_0x4edfd9(_0x4de714))
                                return _0x501e4c('400\x20Bad\x20Request', { 'error': _0x44cfc1(0x510) });
                        }
                        const _0x25024f = _0xb86014[_0x44cfc1(0x33a)](_0x59b63a(), _0x4de714);
                        if (_0x25024f['startupImageSource'] === _0x44cfc1(0x457) && !_0x25024f[_0x44cfc1(0x4f4)])
                            return _0x501e4c(_0x44cfc1(0x3e0), { 'error': _0x44cfc1(0x26d) });
                        if (!_0xb86014[_0x44cfc1(0x18e)](_0x2f550e, _0x4de714))
                            return _0x501e4c(_0x44cfc1(0x31f), { 'error': '设置未能保存，请重试' });
                        return _0x501e4c(_0x3c25b2['wMbFG'], { 'config': _0x3c25b2[_0x44cfc1(0x3d9)](_0x59b63a) });
                    }
                }
                catch (_0x381258) {
                    return _0x501e4c(_0x44cfc1(0x31f), { 'error': _0x44cfc1(0x1be) });
                } }; }
                const SETTINGS_PAGE = '<!doctype html>\r\n<html lang="zh-CN"><head>\r\n<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\r\n<title>墨鱼微博助手 \xB7 0.1.61</title>\r\n<style>\r\n:root{color-scheme:light dark;--bg:#f7f7f9;--card:#fff;--text:#24252b;--muted:#85858e;--line:#eeeef2;--accent:#e97642;--soft:#fff0e7;--danger:#c84e4e;--success:#2f8b67}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:15px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;-webkit-tap-highlight-color:transparent}button,input,select,textarea{font:inherit}button,a,input,select,textarea{touch-action:manipulation}[hidden]{display:none!important}main{max-width:620px;margin:auto;padding:12px 18px calc(180px + env(safe-area-inset-bottom))}button{border:0;cursor:pointer;color:inherit}button:disabled{cursor:default;opacity:.45}a{text-decoration:none;color:inherit}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #edaa7a;outline-offset:3px}\r\n.heading{position:sticky;top:0;z-index:2;min-height:52px;display:flex;align-items:center;justify-content:center;margin:0 -4px 18px;background:var(--bg)}.heading h1{margin:0;padding:10px 72px;font-size:18px;font-weight:650;line-height:25px;text-align:center}#back{position:absolute;left:0;top:4px;height:44px;padding:0 7px;background:transparent;color:var(--accent);font-size:15px}#overview{padding:17px 4px 22px}.eyebrow{margin:0 0 10px;color:var(--muted);font-size:12px;letter-spacing:1px}.intro{margin:0;font-size:24px;font-weight:650;line-height:1.4}.overview-note{margin:9px 0 14px;color:var(--muted);font-size:13px;line-height:1.65}.badge{display:inline-flex;align-items:center;gap:7px;border-radius:20px;padding:6px 10px;background:var(--soft);font-size:12px;color:var(--accent)}.badge:before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}\r\n.card{border:1px solid var(--line);border-radius:17px;background:var(--card);overflow:hidden}.nav{width:100%;display:flex;align-items:center;gap:13px;text-align:left;padding:17px 16px;min-height:76px;background:var(--card);border-bottom:1px solid var(--line)}.nav:last-child{border-bottom:0}.nav:active{background:var(--soft)}.menu-icon{display:flex;justify-content:center;align-items:center;flex:0 0 36px;width:36px;height:36px;border-radius:11px;background:var(--soft);color:var(--accent);font-weight:600;font-size:15px}.menu-copy{min-width:0;flex:1}.menu-title{display:block;font-size:16px;font-weight:550;line-height:1.45}.menu-description{display:block;margin-top:4px;color:var(--muted);font-size:12px;line-height:1.5}.arrow{color:#b5b5bd;font-size:23px;line-height:1}.panel-note{color:var(--muted);font-size:13px;line-height:1.65;padding:0 5px;margin:0 0 21px}.section-title{margin:24px 6px 9px;color:var(--muted);font-size:12px;font-weight:500;letter-spacing:.5px}.row{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:17px 16px;min-height:66px;border-bottom:1px solid var(--line)}.row:last-child{border-bottom:0}.copy{min-width:0;flex:1}.row-title{display:block;line-height:1.5;font-size:15px}.hint{display:block;color:var(--muted);font-size:12px;line-height:1.6;margin-top:5px}.switch{-webkit-appearance:none;appearance:none;flex:0 0 44px;width:44px;height:27px;border:0;border-radius:18px;background:#dedee4;position:relative;cursor:pointer;margin:0;transition:background .18s}.switch:before{content:"";position:absolute;left:3px;top:3px;width:21px;height:21px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0002;transition:transform .18s}.switch:checked{background:var(--accent)}.switch:checked:before{transform:translateX(17px)}.switch:disabled{opacity:.45;cursor:default}select,input[type=number]{max-width:46%;flex-shrink:0;padding:9px 10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--text);font-size:13px;min-height:38px}select{width:125px}input[type=number]{width:74px;text-align:center}select:disabled{opacity:.5}.editor{padding:16px;border-bottom:1px solid var(--line)}.editor:last-child{border-bottom:0}.editor-title{display:block;margin-bottom:9px;font-weight:500;font-size:15px}.editor-note{margin:0 0 13px;color:var(--muted);font-size:12px;line-height:1.7}textarea{display:block;width:100%;min-height:100px;resize:vertical;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--text);font-size:14px;line-height:1.7}textarea::placeholder,input::placeholder{color:#a3a3ad}.pairs{display:flex;gap:7px;margin:8px 0}.pairs input{width:0;flex:1;min-width:0;padding:10px 8px;border:1px solid var(--line);border-radius:9px;background:var(--bg);color:var(--text);font-size:13px}.pair-remove{flex:0 0 32px;background:transparent;color:var(--muted);font-size:22px;min-height:40px}.pair-add{padding:10px 0;background:transparent;color:var(--accent);font-size:13px;min-height:40px}.list-note{padding:13px 16px;border-bottom:1px solid var(--line);margin:0;color:var(--muted);font-size:12px;line-height:1.65}#version{white-space:pre-line;text-align:center;color:var(--muted);font-size:11px;line-height:1.7;margin:24px 0 0}#retry{display:block;margin:14px auto;background:var(--soft);color:var(--accent);padding:11px 18px;border-radius:10px}\r\n.footer{position:fixed;z-index:3;bottom:0;left:0;right:0;background:var(--card);border-top:1px solid var(--line);padding:11px 18px calc(13px + env(safe-area-inset-bottom))}.footer-inner{max-width:584px;margin:auto}#status{margin:0 0 10px;font-size:12px;line-height:1.6;color:var(--muted);min-height:20px}#status[data-state=dirty]{color:var(--accent)}#status[data-state=success]{color:var(--success)}#status[data-state=error]{color:var(--danger)}.actions{display:flex;gap:12px}.actions button{min-height:46px;border-radius:12px;font-size:14px}#reset{padding:0 14px;background:var(--bg);color:var(--muted)}#save{flex:1;background:var(--accent);color:#fff;font-weight:600}.footer-help{color:var(--muted);text-align:center;font-size:11px;line-height:1.5;margin:9px 0 0}@media(prefers-color-scheme:dark){:root{--bg:#18191d;--card:#232429;--text:#eeeef2;--muted:#a0a0ab;--line:#303138;--accent:#f39b68;--soft:#372b25;--success:#7fc4a4;--danger:#ec9494}.switch{background:#464751}}@media(prefers-reduced-motion:reduce){*{transition:none!important}}@media(max-width:350px){main{padding-left:12px;padding-right:12px}.row{padding:15px 13px;gap:12px}.nav{padding:15px 13px}.intro{font-size:22px}}\r\nbody{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}:root{--muted:#6e707a;--accent:#c85524}#version{margin-top:16px}@media(prefers-color-scheme:dark){:root{--muted:#a0a0ab;--accent:#f39b68}#save{color:#211912}}\r\n\r\n.menu-icon svg{display:block;width:22px;height:22px}.arrow{display:flex;align-items:center;justify-content:center;flex:0 0 18px}.arrow svg{display:block;width:18px;height:18px;stroke-width:1.8}#back{display:inline-flex;align-items:center;gap:2px}#back svg{flex:0 0 18px;width:18px;height:18px}\n.editor input[type=url]{display:block;width:100%;padding:11px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--text);font-size:13px}.editor input:disabled{opacity:.45}\n.release-list{border-radius:14px}.release-entry{padding:12px 14px;border-bottom:1px solid var(--line)}.release-entry:last-child{border-bottom:0}.release-heading{display:flex;align-items:center;justify-content:space-between;gap:10px}.release-version{margin:0;font-size:15px;line-height:1.4;font-weight:600}.release-current{color:var(--accent);font-size:11px;white-space:nowrap}.release-date{display:block;margin-top:2px;font-size:11px;line-height:1.4;color:var(--muted)}.release-note{position:relative;margin:5px 0 0;padding-left:12px;font-size:13px;line-height:1.5}.release-note:before{content:"";position:absolute;left:1px;top:.6em;width:4px;height:4px;border-radius:50%;background:currentColor}.release-note-text{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;max-height:3em;overflow:hidden;overflow-wrap:anywhere}\n</style></head><body><main>\r\n<div class="heading" id="heading" hidden><button id="back" type="button" hidden aria-label="返回上一级"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m14 6-6 6 6 6"/></svg>返回</button><h1 id="title">墨鱼微博助手 \xB7 0.1.61</h1></div>\r\n<section id="overview"><p class="intro">你的微博由你定义</p><span class="badge" id="overviewState">正在读取设置</span></section>\r\n<div id="groups"></div><button id="retry" type="button" hidden>重新读取设置</button><p id="version"></p></main>\r\n<div class="footer" id="footer"><div class="footer-inner"><div id="status" role="status" aria-live="polite">正在读取配置\u2026</div><div class="actions"><button id="reset" type="button" disabled>恢复默认</button><button id="save" type="button" disabled>保存修改</button></div><p class="footer-help">保存后返回微博刷新\uFF1B启动相关设置需重启微博\u3002</p></div></div>\r\n<script>\r\n\'use strict\';\r\nconst controls=new Map(),panels=new Map(),navigation=new Map(),menuNotes=new Map(),fieldNotes=new Map();\r\nconst visibility={hideNewProfileCampaigns:[\'显示新增活动卡片\',\'同类新活动默认隐藏\uFF1B已知模块按原开关控制\u3002\'],hideHomeTabRedDot:[\'显示首页 TAB 红点\uFF08试验\uFF09\',\'控制首页更新提示数\uFF1B私信\u3001评论未读不变\u3002效果待确认\u3002\'],hideHomeRecommendTab:[\'显示首页推荐 TAB\',\'关闭后隐藏顶部\u201C推荐\u201D\uFF0C保留\u201C关注\u201D\u3002保存后重启微博\u3002\'],hideCommentRobertSummary:[\'显示评论区罗伯特总结\',\'控制评论区的 AI 总结卡片\uFF0C不影响普通评论\u3001同名账号或帖子 AI 入口\u3002\'],hideVideoRecommendChannel:[\'显示视频推荐频道\',\'\'],hideVideoDramaChannel:[\'显示视频短剧频道\',\'\'],hideVideoPodcastChannel:[\'显示视频播客频道\',\'\'],hideDetailShareBar:[\'显示详情页分享快捷栏\',\'控制微信\u3001朋友圈等快捷分享按钮及其中的真爱粉徽章引导\uFF0C保留常规转发\u3001评论\u3001点赞与分享菜单\u3002\'],hideDetailFanGuide:[\'显示详情页铁粉互动提示\',\'控制铁粉互动卡片和评论顶部\u201C查看我的铁粉关系\u201D引导\uFF0C不改变铁粉身份\u3001评论或互动数据\u3002\'],hideHomeTabAvatar:[\'显示首页 TAB 用户头像\',\'控制底部首页图标上的头像提示\uFF0C保留文字提示与普通首页图标\u3002\'],hideDetailFollowRecommendations:[\'显示详情页关注推荐\',\'控制详情页的推荐账号栏\uFF0C保留作者资料与正常关注按钮\u3002\'],hideDetailHotSearch:[\'显示详情页大家都在搜\',\'控制详情页搜索推荐词卡片\uFF0C不影响主动搜索\u3002\'],hideNewDiscoveryChannels:[\'显示新出现的频道\',\'关闭后\uFF0C未识别的新频道默认隐藏\uFF1B已知频道仍按下方开关控制\u3002\'],hideHomeFollowRecommendations:[\'显示信息流推荐账号\',\'控制推荐博主卡片组\uFF0C与顶部动态栏分开设置\u3002\'],hideHomeInterestPosts:[\'显示可能感兴趣的微博\',\'只控制服务端标为\u201C你可能感兴趣的内容\u201D的帖子\u3002\'],hideHomeTopRecommendations:[\'显示关注页顶部推荐动态\',\'控制顶部直播\uFF0F音频横向头像栏中的推荐项\u3002\'],hideMessageTabNumber:[\'显示消息汇总数字\uFF08试验\uFF09\',\'控制消息 TAB 数字的候选汇总字段\uFF0C可能同时影响消息页汇总提示\uFF1B保留私信\u3001评论等计数\u3002\'],hideFeedAiButton:[\'显示帖子 AI 入口\',\'只调整入口\uFF0C不影响帖子内容\u3002\'],hidePlaybackCompletionActions:[\'显示播放完成动作\',\'视频播完后的推荐\u3001分享等操作\u3002\'],hideNotificationGuide:[\'显示通知授权引导\',\'只调整提示\uFF0C不改变通知权限\u3002\'],hideCheckin:[\'显示签到入口与弹窗\',\'控制签到入口和自动弹窗的显示\u3002\'],hideVideoReminder:[\'显示视频栏提醒\',\'保留或隐藏视频页的提醒区域\u3002\'],hideHomeRedPacket:[\'显示右下角红包提示\',\'控制浮窗与动画提示\u3002\'],hideHomeTopRedPacket:[\'显示右上角红包按钮\',\'已收到本机隐藏成功反馈\uFF0C其他版本仍需确认\u3002\'],hideDiscoveryHotSearch:[\'显示顶部热搜\',\'关闭后热搜布局选择暂不生效\u3002\'],hideDiscoveryCarousel:[\'显示顶部轮播\',\'发现页顶部的轮播卡片\u3002\'],hideDiscoveryTopEntry:[\'显示顶部推荐入口\',\'发现页顶部的推荐入口区域\u3002\'],hideDiscoveryNotice:[\'显示顶部提示卡片\',\'保留或隐藏顶部提示区域\u3002\'],hideDiscoveryFeedTopicLinks:[\'显示列表话题标题\',\'不影响其下的普通帖子\u3002\'],hideSearchFillWords:[\'显示搜索框填词\',\'搜索框的推荐词与轮换提示\u3002\'],hideSearchGuess:[\'显示猜你想搜\',\'搜索页中的推荐搜索词区域\u3002\']};\r\nconst descriptions={hotSearchOnly:\'开启后仅保留热搜\uFF1B关闭后恢复其他频道\u3002\',startupImageSource:\'必应每日更新\uFF1B小姐姐图随预加载换图\uFF0C可能下次启动才显示\u3002\',startupImageDuration:\'控制图片展示时间\uFF0C保留跳过\u3002\',startupImageUrl:\'支持直接图片地址或跳转到图片的链接\u3002\',followingTimelineOrder:\'优先选用微博原生\u201C最新微博\u201D列表\uFF0C不改帖子或分页\u3002客户端若记住旧列表\uFF0C可能仍需手动选择\uFF1B当前为试验项\u3002\',removeDetailAds:\'过滤详情区域和评论流中明确标记的广告\uFF0C保留普通帖子与评论\u3002\',showDetailRecommendations:\'控制详情中的相关推荐卡片与评论流推荐项\uFF0C独立于广告过滤\u3002\',enabled:\'关闭后停止净化\uFF0C配置入口仍然保留\u3002\',showRecommendedReading:\'单独控制荐读\uFF0C普通广告仍按过滤开关处理\u3002\',removeFeedAds:\'过滤明确标记的首页广告帖子\u3002\',removeVideoAds:\'过滤视频流中的明确广告\u3002\',removeDiscoveryAds:\'同时覆盖首次加载和后续分页\u3002\',removeProfileAds:\'过滤个人页的已识别广告卡片\u3002\',homeAutoRefresh:\'试验项\u3002保存后重启微博\uFF0C效果需确认\u3002\',homeStartupTab:\'试验项\u3002微博可能优先使用之前记住的列表\u3002\',discoveryHotSearchColumns:\'保留全部词条\uFF0C只改变列数\u3002\',videoChannelFontSize:\'10\u201330\uFF0C留空保持原样\u3002\',videoChannelSelectedFontSize:\'10\u201330\uFF0C留空保持原样\u3002\',isDebug:\'排查问题时开启\uFF0C日常可关闭\u3002\'};\r\nconst titles={homeAutoRefresh:\'首页自动刷新\',homeStartupTab:\'启动默认列表\'};\r\nconst CHANGELOG = [{"version":"0.1.61","date":"2026-11-29","notes":["补全交流之夜及同类活动页的推广过滤\u3002"]},{"version":"0.1.60","date":"2026-11-19","notes":["补全详情页横幅和视频关联推广过滤\u3002"]},{"version":"0.1.58","date":"2026-11-14","notes":["新增应用内活动推广浮窗过滤\u3002"]},{"version":"0.1.54","date":"2026-11-08","notes":["清理热搜推广与置顶\uFF0C精简频道和上升热点\u3002"]},{"version":"0.1.53","date":"2026-11-08","notes":["补全推荐页广告过滤\uFF0C隐藏启动签到弹窗\u3002"]},{"version":"0.1.52","date":"2026-10-28","notes":["补全发现页热搜下方活动推广入口过滤\u3002"]},{"version":"0.1.48","date":"2026-10-19","notes":["补全个人页任务\u3001签到与活动整组隐藏\u3002"]},{"version":"0.1.46","date":"2026-10-19","notes":["新增搜索结果广告过滤\uFF0C保留正常结果与翻页\u3002"]},{"version":"0.1.45","date":"2026-10-18","notes":["修正 Lua 广告字符串展示计数未被清零的问题\u3002"]},{"version":"0.1.44","date":"2026-10-18","notes":["完善四客户端适配\uFF0C修正 Loon 必应请求超时\u3002"]},{"version":"0.1.42","date":"2026-10-18","notes":["修正随机小姐姐开屏图片重复使用缓存的问题\u3002"]},{"version":"0.1.41","date":"2026-10-18","notes":["新增手机竖屏开屏图片与展示时长试验设置\u3002"]},{"version":"0.1.40","date":"2026-10-18","notes":["新增个人页新活动自动隐藏开关\u3002"]},{"version":"0.1.39","date":"2026-10-17","notes":["补滤详情页直出广告\uFF0C新增首页更新红点试验开关\u3002"]},{"version":"0.1.38","date":"2026-10-16","notes":["新增七个关注分组显示开关\uFF0C最新微博始终保留\u3002"]},{"version":"0.1.37","date":"2026-10-16","notes":["新增首页顶部\u201C推荐\u201DTAB 显示开关\u3002"]},{"version":"0.1.36","date":"2026-10-16","notes":["补滤个人页活动与首页推广\uFF0C修复首页头像浮标隐藏\u3002"]},{"version":"0.1.30","date":"2026-10-14","notes":["新增设置内更新日志\u3002"]},{"version":"0.1.26","date":"2026-10-13","notes":["新增评论区罗伯特总结显示开关\u3002"]},{"version":"0.1.24","date":"2026-10-13","notes":["铁粉提示开关支持\u201C查看我的铁粉关系\u201D入口\u3002"]},{"version":"0.1.23","date":"2026-10-13","notes":["补充详情页推广横幅过滤\u3002"]},{"version":"0.1.22","date":"2026-10-13","notes":["新增视频频道开关\uFF0C补充回复弹层广告过滤\u3002"]},{"version":"0.1.21","date":"2026-10-13","notes":["补充发现页热搜下方的广告轮播过滤\u3002"]},{"version":"0.1.20","date":"2026-10-13","notes":["新增分享快捷栏\u3001铁粉互动提示开关\uFF0C补滤评论广告\u3002"]},{"version":"0.1.17","date":"2026-10-12","notes":["补充\u201C最新微博\u201D列表的广告与荐读过滤\u3002"]},{"version":"0.1.14","date":"2026-10-12","notes":["新增发现页新频道默认隐藏选项\u3002"]},{"version":"0.1.13","date":"2026-10-12","notes":["新增详情页净化开关\uFF0C补全首页红包入口清理\u3002"]},{"version":"0.1.9","date":"2026-10-12","notes":["新增视频频道改名表单\u3002"]}];\nconst pages=[\r\n {id:\'general\',title:\'通用\',hint:\'总开关\u3001开屏推广与调试\',groups:[[\'总开关\',[\'enabled\']],[\'开屏图片\',[\'startupImageSource\',\'startupImageDuration\',\'startupImageUrl\']],[\'开屏与推广\',[\'disableBootAds\',\'disableLuaAds\',\'disableDailyScreenAds\',\'disableDailyFeedAds\',\'disableDailyHotAds\',\'disableDailyPopupAds\']],[\'界面提醒\',[\'hideMessageTabNumber\']],[\'其他\',[\'isDebug\']]]},\r\n {id:\'home\',title:\'首页\',hint:\'启动\u3001刷新与页面入口\',groups:[[\'启动与刷新\',[\'homeAutoRefresh\',\'homeStartupTab\']],[\'顶部导航\',[\'hideHomeRecommendTab\']],[\'关注分组\',[\'hiddenFollowingGroups\']],[\'顶部入口\',[\'hideHomeTopRecommendations\',\'hideHomeTopRedPacket\']],[\'浮窗与提示\',[\'hideHomeRedPacket\',\'hideCheckin\',\'hideNotificationGuide\']],[\'底部导航\',[\'hideHomeTabAvatar\',\'hideHomeTabRedDot\']]]},\n {id:\'posts\',title:\'帖子\',hint:\'信息流\u3001详情与内容偏好\',groups:[[\'首页信息流\',[\'removeFeedAds\',\'hideHomeFollowRecommendations\',\'hideHomeInterestPosts\']],[\'浏览排序\',[\'followingTimelineOrder\']],[\'内容偏好\',[\'showRecommendedReading\',\'blockedUserIds\']],[\'详情页广告与推荐\',[\'removeDetailAds\',\'showDetailRecommendations\',\'hideDetailFollowRecommendations\',\'hideDetailHotSearch\']],[\'详情页界面\',[\'hideDetailShareBar\',\'hideDetailFanGuide\',\'hideCommentRobertSummary\']],[\'帖子入口\',[\'hideFeedAiButton\']]]},\r\n {id:\'video\',title:\'视频\',menuHint:\'内容净化\u3001顶部频道与文字\',hint:\'自定义视频内容与频道\u3002\',groupNotes:{\'顶部频道\':\'全部关闭后\uFF0C顶部频道留空\u3002\'},groups:[[\'顶部频道\',[\'hideVideoRecommendChannel\',\'hideVideoDramaChannel\',\'hideVideoPodcastChannel\']],[\'视频内容\',[\'removeVideoAds\',\'hidePlaybackCompletionActions\']],[\'页面入口\',[\'hideVideoReminder\']],[\'频道文字\',[\'videoChannelTitleOverrides\',\'videoChannelFontSize\',\'videoChannelSelectedFontSize\']]]},\r\n {id:\'discovery\',title:\'发现\',hint:\'热搜\u3001搜索提示与频道\',groups:[[\'广告过滤\',[\'removeDiscoveryAds\',\'removeSearchAds\']],[\'顶部内容\',[\'hideDiscoveryHotSearch\',\'discoveryHotSearchColumns\',\'hideDiscoveryCarousel\',\'hideDiscoveryTopEntry\',\'hideDiscoveryNotice\']],[\'完整热搜榜\',[\'hotSearchOnly\']],[\'话题与搜索\',[\'hideDiscoveryFeedTopicLinks\',\'hideSearchFillWords\',\'hideSearchGuess\']],[\'频道显示\',[\'hideNewDiscoveryChannels\',\'hiddenDiscoveryChannels\']]]},\r\n {id:\'profile\',title:\'个人\',hint:\'按类别整理\uFF0C也可调整细项\',groups:[[\'广告过滤\',[\'removeProfileAds\']],[\'类别显示\',[\'hiddenProfileGroups\']],[\'新增活动\',[\'hideNewProfileCampaigns\']]],children:[\'profileDetails\']},\r\n {id:\'changelog\',title:\'更新日志\',hint:\'查看近期更新\',readOnly:true,groups:[]},\n {id:\'profileDetails\',parent:\'profile\',title:\'个人细项\',hint:\'关闭开关隐藏该项\u3002已关闭的大类别需要先开启\uFF0C才能调整其下细项\u3002\',groups:[[\'细项显示\',[\'hiddenProfileModules\']]]},\r\n];\r\nlet currentPage=\'root\',busy=false,metadata,savedConfig,dirty=false;\r\nconst status=document.getElementById(\'status\'),save=document.getElementById(\'save\'),reset=document.getElementById(\'reset\'),retry=document.getElementById(\'retry\');\r\nfunction node(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}\r\nconst MENU_ICONS={\r\n general:[[\'path\',{d:\'M3 6h6m4 0h8M3 12h12m4 0h2M3 18h2m4 0h12\'}],[\'circle\',{cx:11,cy:6,r:2}],[\'circle\',{cx:17,cy:12,r:2}],[\'circle\',{cx:7,cy:18,r:2}]],\r\n home:[[\'path\',{d:\'m3 10 9-7 9 7M5 9v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M9 21v-8h6v8\'}]],\r\n posts:[[\'path\',{d:\'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h6\'}]],\r\n video:[[\'rect\',{x:3,y:5,width:18,height:14,rx:3}],[\'path\',{d:\'m10 9 6 3-6 3z\'}]],\r\n discovery:[[\'circle\',{cx:12,cy:12,r:9}],[\'path\',{d:\'m16 8-3 5-5 3 3-5z\'}]],\r\n profile:[[\'circle\',{cx:12,cy:7,r:3.5}],[\'path\',{d:\'M4 21v-2a8 8 0 0 1 16 0v2\'}]],\r\n changelog:[[\'path\',{d:\'M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5M12 7v5l3 2\'}]],\n profileDetails:[[\'rect\',{x:3,y:3,width:7,height:7,rx:1.5}],[\'rect\',{x:14,y:3,width:7,height:7,rx:1.5}],[\'rect\',{x:3,y:14,width:7,height:7,rx:1.5}],[\'rect\',{x:14,y:14,width:7,height:7,rx:1.5}]],\r\n favorites:[[\'path\',{d:\'M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4z\'}]],\r\n chevron:[[\'path\',{d:\'m9 6 6 6-6 6\'}]],\r\n};\r\nfunction menuIcon(name,cls=\'menu-icon\'){\r\n const holder=node(\'span\',undefined,cls),svg=document.createElementNS(\'http://www.w3.org/2000/svg\',\'svg\');\r\n holder.setAttribute(\'aria-hidden\',\'true\');svg.setAttribute(\'viewBox\',\'0 0 24 24\');svg.setAttribute(\'fill\',\'none\');svg.setAttribute(\'stroke\',\'currentColor\');svg.setAttribute(\'stroke-width\',\'1.75\');svg.setAttribute(\'stroke-linecap\',\'round\');svg.setAttribute(\'stroke-linejoin\',\'round\');svg.setAttribute(\'focusable\',\'false\');\r\n for(const [tag,attrs]of MENU_ICONS[name]||MENU_ICONS.profileDetails){const shape=document.createElementNS(\'http://www.w3.org/2000/svg\',tag);for(const [key,value]of Object.entries(attrs))shape.setAttribute(key,String(value));svg.append(shape);}\r\n holder.append(svg);return holder;\r\n}\r\nfunction message(text,state){status.textContent=text;status.setAttribute(\'data-state\',state||\'\');}\r\nasync function request(path,payload){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);try{const response=await fetch(\'./api/\'+path,payload===undefined?{cache:\'no-store\',signal:controller.signal}:{method:\'POST\',headers:{\'Content-Type\':\'application/json\',\'X-Weibo-Settings\':\'1\'},body:JSON.stringify(payload),signal:controller.signal});const data=await response.json();if(data.service!==\'weibo-qx-settings\')throw new Error(\'配置服务不可用\uFF0C请确认代理客户端已开启\');if(!response.ok)throw new Error(data.error||\'请求失败\');return data;}finally{clearTimeout(timer);}}\r\nfunction switchRow(title,hint,input){const row=node(\'label\',undefined,\'row\'),copy=node(\'span\',undefined,\'copy\');copy.append(node(\'span\',title,\'row-title\'));if(hint)copy.append(node(\'small\',hint,\'hint\'));row.append(copy,input);input.type=\'checkbox\';input.className=\'switch\';input.setAttribute(\'role\',\'switch\');input.setAttribute(\'aria-label\',title);return row;}\r\nfunction pairInput(control,from=\'\',to=\'\'){const row=node(\'div\',undefined,\'pairs\'),left=node(\'input\'),right=node(\'input\'),remove=node(\'button\',\'\xD7\',\'pair-remove\');left.value=from;right.value=to;left.placeholder=\'原名称\';right.placeholder=\'新名称\';left.setAttribute(\'aria-label\',\'频道原名称\');right.setAttribute(\'aria-label\',\'频道新名称\');left.maxLength=right.maxLength=30;remove.type=\'button\';remove.setAttribute(\'aria-label\',\'删除这组名称\');const entry={row,left,right,remove};row.append(left,right,remove);remove.addEventListener(\'click\',()=>{if(busy)return;control.entries=control.entries.filter(value=>value!==entry);control.replaceChildren(...control.entries.map(value=>value.row),control.add);edited();});control.entries.push(entry);return entry;}\r\nfunction fill(config){for(const setting of metadata.settings){const input=controls.get(setting.key),value=config[setting.key];if(!input)continue;if(setting.type===\'boolean\')input.checked=visibility[setting.key]?!value:value;else if(setting.type===\'enum\')input.value=value===null?\'\':String(value);else if([\'moduleList\',\'profileGroupList\',\'discoveryChannelList\',\'followingGroupList\'].includes(setting.type))for(const el of input)el.checked=!value.includes(el.value);else if([\'fontSize\',\'integer\'].includes(setting.type))input.value=value===null?\'\':String(value);else if(setting.type===\'imageUrl\')input.value=value;else if(setting.type===\'stringList\')input.value=value.join(\'\\n\');else if(setting.type===\'stringMap\'){input.entries=[];for(const [from,to]of Object.entries(value))pairInput(input,from,to);if(!input.entries.length)pairInput(input);input.replaceChildren(...input.entries.map(value=>value.row),input.add);}}syncDependencies();}\r\nfunction collect(){const patch={};for(const setting of metadata.settings){const input=controls.get(setting.key);if(!input)throw new Error(\'配置页面不完整\uFF0C请重新打开\');if(setting.type===\'boolean\')patch[setting.key]=visibility[setting.key]?!input.checked:input.checked;else if(setting.type===\'enum\'){const option=setting.options.find(item=>String(item.value??\'\')===input.value);if(!option)throw new Error(setting.title+\'选项无效\');patch[setting.key]=option.value;}else if([\'moduleList\',\'profileGroupList\',\'discoveryChannelList\',\'followingGroupList\'].includes(setting.type))patch[setting.key]=input.filter(el=>!el.checked).map(el=>el.value);else if(setting.type===\'integer\'){const value=Number(input.value);if(!Number.isInteger(value)||value<setting.min||value>setting.max)throw new Error(setting.title+\'需为 \'+setting.min+\'\u2013\'+setting.max+\' 的整数\');patch[setting.key]=value;}else if(setting.type===\'imageUrl\'){const value=input.value.trim();if(value&&(value.length>2048||!/^https:\\/\\/(?:[a-z0-9-]+\\.)+[a-z0-9-]+(?::\\d{1,5})?(?:\\/[^\\s#]*)?$/i.test(value)))throw new Error(\'图片链接需为有效的 HTTPS 地址\');patch[setting.key]=value;}else if(setting.type===\'fontSize\'){const value=input.value.trim()===\'\'?null:Number(input.value);if(value!==null&&(!Number.isInteger(value)||value<10||value>30))throw new Error(setting.title+\'需为 10\u201330 的整数\');patch[setting.key]=value;}else if(setting.type===\'stringList\'){const ids=input.value.trim()?input.value.trim().split(/[\\s,\uFF0C]+/):[];if(ids.some(id=>!/^\\d{1,30}$/.test(id)))throw new Error(\'用户 ID 只填写数字\uFF0C每行一个\');patch[setting.key]=ids;}else{const map={};for(const entry of input.entries){const from=entry.left.value,to=entry.right.value;if(!from&&!to)continue;if(!from.trim()||!to.trim()||from.length>30||to.length>30)throw new Error(\'请填写完整的原名称和新名称\uFF0C每项最多 30 字\');if(Object.prototype.hasOwnProperty.call(map,from))throw new Error(\'同一个频道原名称只能填写一次\');Object.defineProperty(map,from,{value:to,enumerable:true,configurable:true,writable:true});}patch[setting.key]=map;}}if(patch.startupImageSource===\'custom\'&&!patch.startupImageUrl)throw new Error(\'请填写自定义图片链接\');return patch;}\r\nfunction fieldInputs(){const result=[];for(const value of controls.values()){if(Array.isArray(value))result.push(...value);else if(value.entries)result.push(value.add,...value.entries.flatMap(entry=>[entry.left,entry.right,entry.remove]));else result.push(value);}return result;}\r\nfunction syncDependencies(){for(const el of fieldInputs())el.disabled=busy;const source=controls.get(\'startupImageSource\');if(source){controls.get(\'startupImageDuration\').disabled=busy||source.value===\'off\';controls.get(\'startupImageUrl\').disabled=busy||source.value!==\'custom\';}const columns=controls.get(\'discoveryHotSearchColumns\');if(columns){const hidden=!controls.get(\'hideDiscoveryHotSearch\').checked;columns.disabled=busy||hidden;fieldNotes.get(\'discoveryHotSearchColumns\').textContent=hidden?\'先开启\u201C显示顶部热搜\u201D\uFF0C再选择布局\u3002\':descriptions.discoveryHotSearchColumns;}const groups=controls.get(\'hiddenProfileGroups\'),modules=controls.get(\'hiddenProfileModules\');if(groups&&modules)for(const input of modules){const parent=groups.find(group=>metadata.profileGroups[group.value].modules.includes(input.value));input.disabled=busy||Boolean(parent&&!parent.checked);if(input.note)input.note.textContent=parent&&!parent.checked?\'所属大类别已关闭\uFF0C细项选择仍保留\u3002\':\'\';}}\r\nfunction summaries(draft){for(const page of pages.filter(item=>!item.parent)){const related=[page,...pages.filter(item=>(page.children||[]).includes(item.id))],keys=related.flatMap(item=>item.groups.flatMap(group=>group[1])),count=keys.filter(key=>JSON.stringify(draft[key])!==JSON.stringify(metadata.settings.find(setting=>setting.key===key).default)).length;menuNotes.get(page.id).textContent=count?\'已调整 \'+count+\' 项\':page.menuHint||page.hint;}document.getElementById(\'overviewState\').textContent=(draft.enabled?\'净化已开启\':\'净化已暂停\')+(dirty?\' \xB7 有未保存修改\':\'\');}\r\nfunction edited(){if(busy||!metadata)return;syncDependencies();try{const draft=collect();dirty=JSON.stringify(draft)!==JSON.stringify(savedConfig);summaries(draft);}catch(_){dirty=true;}save.disabled=!dirty;message(dirty?\'有未保存的修改\uFF0C点击下方保存\u3002\':\'配置与已保存内容一致\u3002\',dirty?\'dirty\':\'\');}\r\nfunction showPage(id){if(!panels.has(id))return;currentPage=id;for(const [key,panel]of panels)panel.hidden=key!==id;const page=pages.find(item=>item.id===id);document.getElementById(\'title\').textContent=page?page.title:metadata.appName+\' \xB7 \'+metadata.version;document.getElementById(\'heading\').hidden=document.getElementById(\'back\').hidden=id===\'root\';document.getElementById(\'overview\').hidden=id!==\'root\';document.getElementById(\'footer\').hidden=Boolean(page?.readOnly);document.getElementById(\'version\').hidden=Boolean(page?.readOnly);if(typeof window.scrollTo===\'function\')window.scrollTo(0,0);}\r\nfunction menu(page){const button=node(\'button\',undefined,\'nav\'),icon=menuIcon(page.id),copy=node(\'span\',undefined,\'menu-copy\'),note=node(\'small\',page.menuHint||page.hint,\'menu-description\');button.type=\'button\';button.setAttribute(\'aria-label\',page.title);copy.append(node(\'span\',page.title,\'menu-title\'),note);button.append(icon,copy,menuIcon(\'chevron\',\'arrow\'));button.addEventListener(\'click\',()=>showPage(page.id));navigation.set(page.id,button);menuNotes.set(page.id,note);return button;}\r\nfunction renderSetting(setting,card){const key=setting.key;if([\'moduleList\',\'profileGroupList\',\'discoveryChannelList\',\'followingGroupList\'].includes(setting.type)){const choices=setting.type===\'followingGroupList\'?metadata.followingGroups:setting.type===\'profileGroupList\'?metadata.profileGroups:setting.type===\'discoveryChannelList\'?metadata.discoveryChannels:metadata.modules,inputs=[];card.append(node(\'p\',setting.type===\'followingGroupList\'?\'开\uFF1D显示\uFF0C关\uFF1D隐藏\u3002最新微博始终保留\u3002\':setting.type===\'discoveryChannelList\'?\'开\uFF1D显示\uFF0C关\uFF1D隐藏\u3002热点标签和整页一起控制\uFF1B顶部热搜单独设置\u3002\':\'开\uFF1D显示\uFF0C关\uFF1D隐藏\u3002大类别与细项分别保留自己的选择\u3002\',\'list-note\'));for(const [id,entry]of Object.entries(choices)){const title=typeof entry===\'string\'?entry:entry.title,input=node(\'input\');input.value=id;input.id=key+\'-\'+id;const hint=setting.type===\'profileGroupList\'?entry.modules.map(value=>metadata.modules[value]).join(\'\u3001\'):\'\';const row=switchRow(\'显示\'+title,hint,input);if(setting.type===\'moduleList\'){const note=node(\'small\',\'\',\'hint\');row.children[0].append(note);input.note=note;}card.append(row);inputs.push(input);}controls.set(key,inputs);return;}\r\n if(setting.type===\'boolean\'){const title=visibility[key]?.[0]||setting.title,hint=visibility[key]?.[1]||descriptions[key]||\'\',input=node(\'input\');input.id=key;card.append(switchRow(title,hint,input));controls.set(key,input);return;}\r\n if(setting.type===\'fontSize\'||setting.type===\'integer\'||setting.type===\'enum\'){const row=node(\'div\',undefined,\'row\'),copy=node(\'label\',undefined,\'copy\'),note=node(\'small\',descriptions[key]||\'\',\'hint\'),input=node(setting.type===\'enum\'?\'select\':\'input\');copy.htmlFor=key;copy.append(node(\'span\',titles[key]||setting.title,\'row-title\'),note);fieldNotes.set(key,note);input.id=key;if(setting.type===\'enum\')for(const choice of setting.options){const option=node(\'option\',choice.title);option.value=String(choice.value??\'\');input.append(option);}else{input.type=\'number\';input.min=setting.min??10;input.max=setting.max??30;input.step=1;input.placeholder=setting.type===\'integer\'?\'秒\':\'原样\';input.setAttribute(\'inputmode\',\'numeric\');}input.setAttribute(\'aria-label\',setting.title);row.append(copy,input);card.append(row);controls.set(key,input);return;}\r\n if(setting.type===\'imageUrl\'){const row=node(\'div\',undefined,\'editor\'),label=node(\'label\',setting.title,\'editor-title\'),input=node(\'input\');label.htmlFor=key;input.id=key;input.type=\'url\';input.maxLength=2048;input.placeholder=\'https://\u2026\';input.setAttribute(\'aria-label\',setting.title);row.append(label,node(\'p\',descriptions[key],\'editor-note\'),input);controls.set(key,input);card.append(row);return;}\n const row=node(\'div\',undefined,\'editor\');row.append(node(\'label\',setting.title,\'editor-title\'));if(setting.type===\'stringMap\'){row.append(node(\'p\',\'左边填写原名称\uFF0C右边填写想显示的名称\u3002留空保持原样\u3002\',\'editor-note\'));const control=node(\'div\');control.entries=[];control.add=node(\'button\',\'\uFF0B 添加名称\',\'pair-add\');control.add.type=\'button\';control.add.addEventListener(\'click\',()=>{if(busy)return;pairInput(control);control.replaceChildren(...control.entries.map(entry=>entry.row),control.add);});controls.set(key,control);row.append(control);}else{row.append(node(\'p\',\'填写需要隐藏的用户 ID\uFF0C每行一个\uFF0C只影响列表帖子\u3002\',\'editor-note\'));const input=node(\'textarea\');input.id=key;input.placeholder=\'每行填写一个数字 ID\';input.setAttribute(\'aria-label\',setting.title);row.children[0].htmlFor=key;controls.set(key,input);row.append(input);}card.append(row);}\r\nfunction renderChangelog(section){\n const list=node(\'div\',undefined,\'card release-list\');section.replaceChildren(list);\n for(const release of CHANGELOG){\n  const card=node(\'article\',undefined,\'release-entry\'),heading=node(\'div\',undefined,\'release-heading\'),date=node(\'time\',release.date,\'release-date\'),note=node(\'p\',undefined,\'release-note\');\n  note.append(node(\'span\',release.notes[0],\'release-note-text\'));\n  heading.append(node(\'h2\',\'v\'+release.version,\'release-version\'));\n  if(release===CHANGELOG[0])heading.append(node(\'span\',\'最新记录\',\'release-current\'));\n  date.setAttribute(\'datetime\',release.date);\n  card.append(heading,date,note);list.append(card);\n }\n}\nfunction render(data){metadata=data;controls.clear();panels.clear();navigation.clear();menuNotes.clear();fieldNotes.clear();const container=document.getElementById(\'groups\');container.replaceChildren();const root=node(\'section\'),rootCard=node(\'div\',undefined,\'card\');root.append(rootCard);panels.set(\'root\',root);container.append(root);const channel=node(\'a\',undefined,\'nav\'),copy=node(\'span\',undefined,\'menu-copy\');channel.hidden=true;channel.href=\'https://ddgksf2013.top\';channel.setAttribute(\'aria-label\',\'ddgksf2013的收藏夹\');copy.append(node(\'span\',\'ddgksf2013的收藏夹\',\'menu-title\'),node(\'small\',\'发现更多实用工具\',\'menu-description\'));channel.append(menuIcon(\'favorites\'),copy,menuIcon(\'chevron\',\'arrow\'));rootCard.append(channel);for(const page of pages.filter(item=>!item.parent))rootCard.append(menu(page));\r\n for(const page of pages){const section=node(\'section\',undefined,\'panel\');section.hidden=true;section.append(node(\'p\',page.hint,\'panel-note\'));if(page.id===\'changelog\')renderChangelog(section);for(const [title,keys]of page.groups){section.append(node(\'h2\',title,\'section-title\'));const card=node(\'div\',undefined,\'card\');if(page.groupNotes?.[title])card.append(node(\'p\',page.groupNotes[title],\'list-note\'));for(const key of keys){const setting=data.settings.find(item=>item.key===key);if(setting)renderSetting(setting,card);}section.append(card);}for(const child of page.children||[]){section.append(node(\'h2\',\'更多调整\',\'section-title\'));const card=node(\'div\',undefined,\'card\');card.append(menu(pages.find(item=>item.id===child)));section.append(card);}panels.set(page.id,section);container.append(section);}fill(data.config);savedConfig=collect();dirty=false;summaries(savedConfig);showPage(\'root\');document.title=data.appName+\' \xB7 \'+data.version;document.getElementById(\'version\').textContent=data.version+\' \xB7 设置仅保存在本机\';}\r\nasync function commit(isReset){if(busy||!metadata)return;let payload;try{payload=isReset?{reset:true}:collect();}catch(error){dirty=true;save.disabled=false;message(error.message,\'error\');return;}if(!isReset&&JSON.stringify(payload)===JSON.stringify(savedConfig)){dirty=false;save.disabled=true;message(\'配置与已保存内容一致\u3002\');return;}busy=true;save.disabled=reset.disabled=true;syncDependencies();message(\'正在保存\u2026\');save.textContent=\'正在保存\u2026\';try{await request(\'config\');const data=await request(isReset?\'reset\':\'save\',payload);fill(data.config);savedConfig=collect();dirty=false;summaries(savedConfig);message(isReset?\'已恢复默认\u3002返回微博刷新即可\u3002\':\'已保存\u3002返回微博刷新即可\u3002\',\'success\');}catch(error){dirty=true;message(error.message+\'\uFF1B设置尚未确认保存\uFF0C可重试\u3002\',\'error\');}finally{busy=false;save.textContent=\'保存修改\';save.disabled=!dirty;reset.disabled=false;syncDependencies();}}\r\nasync function load(){retry.hidden=true;retry.disabled=true;message(\'正在读取配置\u2026\');try{const data=await request(\'config\');render(data);save.disabled=true;reset.disabled=false;message(\'配置已读取\u3002\');}catch(_){retry.hidden=false;message(\'无法读取配置\uFF0C请确认代理客户端正在运行后重试\u3002\',\'error\');}finally{retry.disabled=false;}}\r\nsave.addEventListener(\'click\',()=>commit(false));reset.addEventListener(\'click\',()=>{if(!busy&&window.confirm(\'恢复全部分类的默认设置\uFF1F当前修改也会被替换\u3002\'))commit(true);});retry.addEventListener(\'click\',load);document.getElementById(\'back\').addEventListener(\'click\',()=>showPage(pages.find(item=>item.id===currentPage)?.parent||\'root\'));document.getElementById(\'groups\').addEventListener(\'input\',edited);document.getElementById(\'groups\').addEventListener(\'change\',edited);if(typeof window.addEventListener===\'function\')window.addEventListener(\'beforeunload\',event=>{if(dirty){event.preventDefault();event.returnValue=\'\';}});load();\r\n</script></body></html>\r\n';
                function ddgksf2021_0x5756() { const _0x44f302 = ['rwnOBuq', 'Dw5WyxjZzwq', 'qKLRu04', 'r2DxDgS', 'BwLUzuf0DgvUDa', 'yM9VBgvHBG', 'C3rHCL9WCM9KDwn0x2nOyw5UzwW', 'wgzwAvG', 'vIdLJ5hLUim', 'y2f0zwDVCNK', '576K5B6U5y2A', 'C21HCNrKx2fKx2v4Da', '5Aw95y+l5zYi', 'zfjlAwm', 'w1DLAwjVia', 'z3jPza', '6zQq6jEp6AAw6Ag1ifrbqIdMM7tMLRdNUQlNGRNVViJOR5xPQOZVViK', 'zfbnywy', 'mJaWie9l', 'zMLUza', 'D1j3wLm', 's1jtDuO', 'zNjPzw5KCW', 'EhHJv3u', 'vKrPs20', 'AgLKzunVBw1LBNrsB2jLCNrtDw1Tyxj5', 'mtaWnta1xY1FBMv3DxnLCNrHC2S', 'zwzMzwn0AxzL', 'zgvMAw5LuhjVCgvYDhK', 'AgLKzuHVBwvuB3bszwrqywnRzxq', 'y3jLyxrPDMvZ', 'zwT2wM0', 'z3HiAue', 'BengD2S', '55U45ywZ5O6O6i2q', 'sKDhy0S', 'EM52ANy', 'EM1xteW', 'zM9SBg93Aw5N', 'u1DMsNu', 'zMvLzf9YzwrWywnRzxq', 'CNfJt24', 'C2vHCMnOqMfYq29UDgvUDa', 'mteYmq', '5B6U5y2A6lsT6k6I5y2v5B+R5O235ywL5y+J', 'C3vPDgu', 'wg5HB2C', 'qxzsEuq', 'Ae1Wqw4', 'Dw5ZDxbWB3j0zwqTAxrLBxm', 'D3DSy3a', 'y2Drq1i', 'ywreyxrH', 'CNz4vha', 'C2vYDMLJzunVBMzPzW', '56Ap5yIP5lIo5lU75yQH', 'sejevfa', 'AwzUv1K', '5ywZ6zET5PEL6ywn572U5BYa5Bgp5BM/5zgk', 'AgLKzu1LC3nHz2vuywjoDw1Izxi', 'y29UDgvUDc10ExbL', 'AwnxwMy', 'thn0BNC', 'CMv0CNLbzNrLCG', 'ywn0Aw9Ux2XVzW', 'AeDMr0e', 'u0vuveLor1nFt1jjr0Lo', '5PI+56s66k+M5Oof6Ag15O6O6i2q5yAf5A65', 'AgrFB3v0Awq', 'y0newfC', 'wxzlBvm', 'nda0ie5VDcbgB3vUza', 'DMfSAwrjBwfNzvvYBa', 'Ec13zwLIBY1Zzxr0Aw5NCW', 'ChjVBw90Aw9UCW', 'twPMB1u', 'Aw11Ba', 'zMvLzf9Hzf9HCNi', 'mtvgCwjbruq', 'suzxCge', 'uhPXqvC', 'y2XPy2S', 'Bw9KDwXLtgLZDa', 'C2vHCMnOugfNzq', 'ufzgs0G', 'y29TBwvUDf9OzwfKzxjFDgLW', 'C3rHCNrFDgLTzq', 'DxnLihn0CMLJDa', 'odu2nw5rvxjTAG', 'lZiVz3vLC3qVy29UDgfPBMvYx3rPBwvSAw5Lx2HVDa', 'D2jVEfnJAgvTzq', 'Ag9TzuHVDa', 'tfbTwum', 'zhvYyxrPB24', '5O6O6i2q5ywZ5RoO5yY65z+F', '5Q2K5P2H5B6U5y2A5PYjjxpKUkRPK4hNSONLJ4lKUi7KUPlLIQG', 'ChjVzMLSzv92AxbFzw50CNK', 'zgvMyxvSDa', 'vwjquNG', 'BxLuywjdyxjKmq', 'lZiVy2fYzgXPC3q', 'AMLYEeG', 'DMfSDwu', 'mtaWnta1xY1FCMvUD3u', 'AgLKzurLDgfPBfnOyxjLqMfY', 'BvHewNi', 'C3rYAw5NtwfW', 'rwDgzvi', 'mtaWnta1xY1FChjVzhvJDgnLBNrLCG', 'z2v0', 'yM9VDa', 'qvLhzLq', 'DMLKzw9dAgfUBMvSvgL0BgvpDMvYCMLKzxm', 'thnAzK4', 'zw5K', 'wg1cyK4', 'Ahr0Chm6lY93D3CUyMLUzY5JB20', '6zQq6jEp6Ag26yoO54oT5PcC5yY65z+F', 'q1vODeW', 'C2vHCMnOu3vNz2vZDgLVBNm', 'Cg9ZntLIyti5n2nHodiXyW', 'zxzLCNK', 'lZiVCMvTAw5Kl3vUCMvHzf9JB3vUDa', 'y2fYza', 'C3bLy2LHBa', 'mtaWnta1xY1FChjVBw90zq', 'q2XhBeK', 'mtaWnta1xY1Fy2HHB3LVDxf1', 'q016zLq', '5B6U5y2A54oT5PcC', 'Ag90u2vHCMnOt25SEq', 'yxPZteC', 'AgLKzuHVBwvszwnVBw1LBMruywi', 'C2nOzw1L', 'y0L2zgC', 'wgLMq2G', 'C3LZz3jVDxa', 'D3brwMm', 'vgXuDey', 'Cg9YDhjHAxq', 'Bgf0zxn0rMvLza', 'sxziD0G', 'zgv0ywLSrM9YD2fYzhm', 'EgjJv0i', 'BwLUzv9HDhrLBNrFDgL0Bgu', 'r3HizxK', 'Ag91z1a', 'vhrsqu8', 'quTUueS', 'C3rHCNr1CeLTywDLvxjS', 'C3rHDhvZx2HVDf9OB21L', 'zgvZyW', 'Dw5KzwzPBMvK', 'D2fSBgv0', 'Ag9TzuDYB3vWCW', 'zhvWBgLJyxrLihbHCMfTzxrLCG', 'v1zSB0C', 'DgfYz2v0x3vYBa', 'q1fkCLG', 'BLHAtgC', 'zgvMyxvSDfnLBgvJDeLUzM8', 'AgLUDa', 'EMTgCeK', 'rwrcwK0', 'zNLYvNm', 'ChjVzMLSzv9YzwnVBw1LBMrHDgLVBNm', 'mta2mdaZDhLWzt0Ynsz0ptmMzgLZywjSzv9OB3q9mszMAwX0zxjFDhLWzt1YzwfSDgLTzwHVDa', '5AsN5A626yo95zYO5PcC', 'C2HHzg93CM9JA2v0', '6zkX5yYf6yEm55Qe5BQu5OcL6AkD5BQM', 'iZmZmZmZmW', 'y2f0zv9Pza', 'r0zVvfq', 'Cgf0Aa', 'B2jQzwn0', '6ywn572U5Qc85BYp6zsz6k+V', 't256CKW', '6ywn572U6Ag55OIw5y+w5yc86zsz6k+V', 'CMvHzhrPBwv0ExbL', 'CMvTAw5Kzxi', 'yMXVy2TLzfvZzxjjzhm', 'zfHzwhG', '6l+h5RUK6AAw6Ag15BM/5zgk5BIw5A2q', 'DMz4wfG', 'Ag90u2vHCMnOugfNzq', 'Aw50zxjJzxb0ywrFy2fYzgXPC3q', 'Avn2rwG', 'C3DPDgnO', 'tKHZzwC', 'ChjLx2LJB24', 'vLPoCvm', 'AgLKzunOzwnRAw4', 'BwjSB2C', 'DgL0BgvjBMzV', 'AxnFywrFy2fYza', 'lcbOAwrLlwfJy291BNrZpq', 'DgL0Bgu', 'CgXHEv9JB21WBgv0Aw9Ux2fJDgLVBNm', '5Bgp6js95BM/5zgk5O+s5Bgp5lIo5Rs75yQO5RwU56Qx', 'DhjPBq', 'lZiVC3rHDhvZzxmVDMfYAwv0Eq', 'y2vSBf9PDgvT', 'EefrDg8', 'Bg9VBG', '5PU05AsA5yQF6io95ywL5y+J', 'CMvJB21Tzw5KyxrPB25Z', 'ywrPza', 'qLrgzNK', 'qMHdzNa', 'DgLTzq', 'C2HVD2XVzW', '6BUy6k6K6zQq6jEp5PAW5yE6546W55Qe5y+r546W6Akr6ygt', 'AgvHzgvY', 'CgfNzunVBxbVBMvUDdy', 'tK5fDLm', 'C2v0vgLTzw91Da', 'Eez1t1C', 'vMLJsLi', 'CMvXx2LK', 'AgLKzuHVBwvuB3bszwnVBw1LBMrHDgLVBNm', 'rLzeBNi', 'AgLKzu5VDgLMAwnHDgLVBKD1AwrL', 'DgHPCMrFCgfYDhLFC2HVDW', 'CfzQzNi', 'DMLKzw9dAgfUBMvSrM9UDfnPEMu', 'ChjVzMLSzuDYB3vWtgLZDa', 'mc4XlJyX', 'sKrnEM8', 'DwDFCMvKx3bHy2TLDf9SB3r0AwvFy29UzMLN', 'BwvZC2fNzvvUCMvHza', 'CevyrKe', 'DMfSDwvgB3jlzxK', 'C3rYAw5NtgLZDa', 'tLvyzwC', 'D2jVEfbHCMfT', 'Aw1Hz2vZ', 'yxrICNK', 'zuzQAKS', 'BfbmANO', 'DgLWx3nJAgvTzq', 'q3DSu28', 'sMnItgO', 'C3bSAxq', 't2TtDwu', 'ywXS', '6Ag16z2I5lIn5A2y5zYO', 'zxH0CMe', 'ChjVzMLSzw1Lx21PBMvFAgvHza', 'EgPOvxq', 'whfRt2i', 'yNvIyMXLx3r5Cgu', 'AxnFzgv0ywLS', 'AgLKzvnLyxjJAezPBgXxB3jKCW', 'zgLZywjSzurHAwX5sg90qwrZ', 'C3rHCNr1CeLTywDLu291CMnL', 'ywn0AxzL', 'C3rHDhvZx2HVBwu', 't3vit00', 'qZjt', 'lcbZzxr0Aw5NCY1LBNrYEt0', 'zw5Kx3rPBwu', '6lAf5PYj6lAJ', 'te1Xs2G', 'rufZzgm', '6zkX5yYf6yEm55Qe5y+V5ycF6AkD5BQM', 'DgLWx3r5Cgu', 'zMvLzfn0CMvHBq', 'uvztvuG', 'DgrVEge', 'EwfeuwG', 'Eff5Efu', 'zMXVD0LK', 'mtaWnta1xY1FCgf5', 'qKPTDu4', 'CgXWDfe', 'zgLZywjSzurHAwX5rMvLzefKCW', '6zQq6jEp5PcC57sI6Ag154YC5l2G5OoZ5PcC', 'Egf4uhi', 'mti0A2LYEfje', 'q29TBw9Ur3jHEtmZ', 'BunAEKq', 'CgfNzvrPDgXL', 'AgLKzvbSyxLIywnRq29TCgXLDgLVBKfJDgLVBNm', '5lIQ5lQ66lwe5PAz5lIT55Qe5lYA5zgy5ywL5y+J', 'dqOTlq', 'Ag9YAxPVBNrHBa', 's1rdwLu', 'zgLZywjSzurHAwX5u2nYzwvUqwrZ', 'yuHorxe', '6l+h5RUK5y+r546W6Ag15BM/5zgk', 'zMLUzf9WywDLx2jYyw5Kx3zPzxDFAwq', 'Bgf0zxn0', 'C3rHCNr1CeLTywDLrhvYyxrPB24', 'mtaWnta1xY1FBgLRzq', 'C3rHCNr1CfrLBxbSyxrL', 'lZiVChjVzMLSzs9Tzq', 'Ag9Tzuf1Dg9szwzYzxnO', 'Aw50zxjJzxb0ywrFzxG', 'zM9SBg93Aw5NrMvLza', 'yxLcALq', 'wfvmBfq', 'sgfvtMC', '6zQq6jEp6Ag26yoO6l2U5PkT5y2H54Mh', 'y2fYzf9Hzf9ZDhLSzq', 'DgLTzxn0yw1W', 'BvvLquy', 'z3vPzgvFzgf0yq', 'yM9KEq', 'lZiVChvZAc9Hy3rPDMu', 'q0fQrfy', 'C3rYAw5NAwz5', 'Bg9HzgvKsw5MBW', 'AgLKzvzPzgvVuMvJB21Tzw5Kq2HHBM5LBa', 'rfjKDM4', 'BgLUAW', 'rfLXBhC', 'yw1Xvgy', 'lcbOAwrLlxzPzgvVpq', 'tMndBeK', 'Bwv0Ag9K', 'vgvgwKy', 'yvPKqvG', 'vxzwteK', 'vgrbBLO', '6zQq6jEp6Ag26yoO5O+q56s65y2H54Mh', 'AgvkBKW', 'u0vuveLor1nFvvjm', 'yMzZyMy', 'mJr3ru9KteS', 'uK9ezhy', 'C2HVD0rLDgfPBfjLy29TBwvUzgf0Aw9UCW', '5lUf5PI+56s654oT5PcC6Akr6ygt', 'ywPly20', 'zxHWB3j0CW', 'y2HLy2TPBL9JyxjK', 'CMvTB3zLu2vHCMnOqwrZ', '6l+h5RUK5PcC57sI57Ut5P6C5BM/5zgk', 'zgv0ywLSvMfYAwv0Eq', 'rfzHrMe', 'BwjSB2D0ExbLBMfTzq', 'Dvb5r3K', 'ChjVzMLSzq', 'yNv0Dg9U', 'DvLeq0e', 'C3vIDhLWzq', '6kEg6Akr6Akr6ygt5PI+56s65zcn56EW', 'CfvkBxC', 'lZiVC3rHDhvZzxmVy29UDgfPBMvYx3rPBwvSAw5L', 'Cvn1Bfy', 'zMXVyxrPBMDFD2LUzg93CW', 'CMvTB3zLuhjVzMLSzufKCW', 'zM9SBg93Aw5Nr3jVDxbmAxn0', '5Rwp6kEi6k6W5B2v5B+R5O235ywL5y+J', 'C2f2zunVBMzPzW', 'sfruuc8XlJeG', 'AxnjBNrLz2vY', 'whf2vhu', 'yM9VDhbYzwXVywqUDxzLlNDLAwjVlMnVBq', 'x19xruLct19sqvDFtLvnqKvsxW', 'zMvLzf9KzwzHDwX0', 'y29TBwvUDhm', 'ywrFDMLKzw9FCgfYyw0', 'Dg9mB3DLCKnHC2u', 'CwHvCNK', 'y2fYzf90ExbL', 'txHXwMm', 'zMv0y2Hku09o', 'yxbPlNDLAwjVlMnU', 'zePVBK8', 'rxnKBMS', '6zQq6jEp6k+e6k665yY6572x5lYV54M55Oc757Ut', 'sxH3wNi', 'lZiVDMLKzw8VzMXVD19ZDhjLyw1Fy2fJAgu', 'AxrLBxm', 'AgLKzuHVBwvgB2XSB3DszwnVBw1LBMrHDgLVBNm', 'y0Ldy1u', 'mtaWnta1xY1FBwvHDhrLBNrFlv8', 'CMv3CML0zs1MywLSzwq', 'y2fYzerHDge', 'v3jqqNG', 'AMjtu0C', 'AgLKzurPC2nVDMvYEuHVDfnLyxjJAa', '5AkO6Bg85B6U5y2A5yQP5OMl', 'sgfAsMK', 'yxnZAwDU', 'ChjLC2vUDa', 'zhD6q2e', 'y29S', 'sK13Bfi', 'Aw50zxjJzxb0ywq', 'BMvwD0G', 'ywLFC2vHCMnO', 'Ag90x3jLCg9ZDhnFy2HHBM5LBa', 'D2vPyM9FBg9JywXFC2v0DgLUz3nFDJm', 'y3nStvq', 'v3DlvNO', 'Aw5KzxHFy2HHBM5LBa', 'Aw1Hz2vvCMW', 'zuL2ALO', 'lZiVzMXVD3bHz2u', 'q0njEM8', '6ywn572U5Ase55cg5AsX6lsL', 'C3vYz2uTDMvYC2LVBG', 'y2HHBM5LBhm', 'u0vuveLor1m', 'AuLPrei', 'AxntywzLsw50zwDLCG', 'z3vLC3rgzwvK', 'ywrZ', 'otC1mdi0BwPvy1bX', 'qxLjsKy', 'AKTdA1G', 'EuzYu24', 'Cg9ZAxrPDMvgzwvK', 'uK94Bem', 'mte2oq', 'qNfWqNi', 'tLrdBe0', 'zxjYB3i', 'ywn0AxzPDhLgzwvK', 'xZeWodb4mtKYmc5QCgC', 'qLPnsMe', 'C291CMnL', 'zKHqBfm', 'BgLZDhm', 'ndaZiezVCMjPzgrLBG', 'ywTltva', 'quKG5lY06igk', '5BM/5zgk5lIT5B+d5B+R5O235ywL5y+J', 'DwDFywr2', 'CgfNzurHDgfZ', 'vKTZt3y', 'AwrZDhi', 'DgvZDa', 'sfjiBhm', 'DhLWzq', 'ywrFAwnVBL90zxH0', 'BwLUzq', 'C3rVCMu', 'DgHLBG', 'vgPku0K', 'DMfTALq', 'uxbcEKy', 'q3vIsfq', 'mZC0nZb3Eg1lrM4', 'zM9SBg93Aw5NvgLTzwXPBMvpCMrLCG', 'B3jPz2LU', 'BwvKAwfFAw5MBW', 'D2jHChaUDxzLlNDLAwjVlMnVBq', 'CgLJx2L0zw1Z', 'ChjVBw90Aw9U', 'y2HHBMDLza', 'DgLTzvn0yw1W', 'AgnXAee', 'zvb5B2S', 'C2vSzwn0sw5MBW', 'mtu1nJm5mhb5B2r4sG', 'CgLJx2LUzM8', 'AxvQz2m', 'AgLKzuHVBwvjBNrLCMvZDfbVC3rZ', 'C3rHCNrZv2L0Aa', 'y29TBw9Ux3n0CNvJDa', 'sw9TrvK', 'Efb4vKm', 'C3vYz2u', 'rw16t3u', 'lZiVChvZAc9PBMzV', 'ExDcte8', 'A0rxBeu', 'AgLKzuHVBwvszwrqywnRzxq', 'zxH0', 'DxjS', 'rhDvrwO', 'B1v4Exi', 'ChjVzMLSzv9Zzxj2AwnLCW', 'CgfNzuHLywrLCG', '5PYa5PAW5B6U5y2A', 'y2fJAgvKx2fK', 'u2DVruu', 'zgLZy292zxjFy2HHBM5LBa', 'zMLUAxnOx2LJB24', 'iZKZotm5mW', 'zw50CNLtDgf0zq', '6kEg6Akr6Akr6ygt5A2x5y+3', 'zNvUy3rPB24', '5lIQ5lQ66lwe5PAz5lIo57UF6k6H', 'Ag9Tzvn0yxj0Dxbuywi', 'wLrPDLy', 'zMvLzf9Hza', 'lZiVy2XPzw50l2fIC2vYDMvYx2XPC3q', 'AgLKzuHVBwvuywjszwreB3q', 'DgfNx2XPC3q', 'zgLZy292zxj5', 'Ag9TzuzLzwq', 'y2HLy2TPBG', 'twvRDMC', 'l3yZl2fKl3jLywX0Aw1L', 'zgf5', '5zcV5yQO6BUy6k6K5yIx6kgO77Yi6k+v6AQm77Yj', 'Ag9TzvrVCe1LzgLH', 'q29TBw9Uq2fYzejHy2TNCM91BMq', 'uKPMwfm', 'B2TZwNe', 'Cgf5Bg9Hza', 'tK5zAwq', 'AwnVBG', 'DuT3Cge', 'CMvZx3DPzhrO', '6zQq6jEp5l+H5OgV5Rwb5O6O6i2q6lsM5y+3', 'CMvTB3zLrgv0ywLSqwrZ', 'zgLZy292zxj5sg90u2vHCMnOq29SDw1UCW', 'ugzNvhC', 'Ahr0Chm6lY9HCgKUD2vPyM8Uy24', 'C2v0vMfSDwvgB3jlzxK', 'Bwf4', 'zMv0y2G', 'Dgv4Dc9ODg1SoYbJAgfYC2v0pxv0zI04', 'y1P3C0e', 'zMfSC2u', 'mJeWDLnrDKDP', 'z3HOrwi', 'C0XJDhG', 'lcbYB3DZpq', 'r1nItgm', '5B+R5O235ywL5y+J', 'Ew9Ar2G', '6zQq6jEp5BIw5A2q5BQv6yoOiefjiowfPEwpOW', 'B3bPBMLVBNm', 'DMLWvMLLDW', '6zkX5yYf5B+R5O235ywL5y+J', 'BM93', '6l+h5RUK6k+M5Oof6Ag15PIo56gU5BM/5zgk', 'C2HVD1jLy29TBwvUzgvKuMvHzgLUzW', '6Ag26yoO54oT5PcC5BId5Bga', 'lZiVC2vHCMnOywXS', 'mtaWnta1xY1FBwfUywDL', 'ChjVzMLSzvrPBwvSAw5L', 'ChjVDg90ExbL', 'BgvUz3rO', 'B2zM', 'Bg9N', 'z1vkEu0', 'zMXVB3i', 'u1Pmru8', 'rwjIvMG', 'zNfwD2m', 'suPorgG', 'AgLKzgvUuhjVzMLSzuDYB3vWCW', '6zQq6jEp6kEg6Akr5O6O6i2q6Akr6ygt', 'Bg9JywXszxnWB25Zzq', '5lIQ5lQ66lwe5PAz5zkm57UF6k6H5yY65z+F', 'DwfhtgK', 'zgLZywjSzurHAwX5ug9WDxbbzhm', 'CwLvwLK', 'z2XYBu0', '6zQq6jEp6AAw6Ag1ifrbqIdNLkJMIlFLPltLG48', 'ywn0Aw9U', 'ywrFBwfYA2vK', 'zgLZywjSzujVB3rbzhm', 'z2TwAxa', 'tgvKvKi', 'mtaWnta1xY1FBxLWyxLFBMv3', 'y2HHBM5LBenVBMzPzW', 'ywruExbL', 'zgv0ywLS', 'AgLKzvzPzgvVug9Ky2fZDenOyw5UzwW', 'ndK1otr3v3bRtLm', 'AxrLBv9JyxrLz29YEq', 'vg5twKW', 'mtaWnta1xY1FD2f0y2HOAxn0B3j5', 'CKnvA3u', 'DgfIs2v5', 'DxnLCG', 'D0jfELa', 'y2HHCKnVzgvbDa', 'Bxr4sKq', '6k+35AgR5yAz6iEQ5A6A5lMj5zU+54Mh6zo+5O6L', 'zw5xzKm', '6l+h5RUK5lIQ5lQ66Ag15BM/5zgk5BIw5A2q5zkm5y2H54Mh', 'yxbPl2nVBMzPzW', 'quLKBhC', 'C3rHDhvZzxm', 'vNb1s2q', 'wg93y24', 'CgLJx3vYBa', 'CgfNzq', 'zuXJuMW', 'q2f1Bem', 'BMf2AwDHDgLVBL90AxrSzq', 'lZiVC3rHDhvZzxmVy29UDgfPBMvYx3rPBwvSAw5Lx3vUCMvHza', 'z1bVExe', 'tLbpwem', 'Euf0Evm', 'Ag90x2fK', 'BvftquC', 'zMr5veO', 'C2vYDMLJzxm', 'Dhj1zq', 'AgLKzurLDgfPBezVBgXVD1jLy29TBwvUzgf0Aw9UCW', 'C2XmzgG', 'yxbWBgLJyxrPB24VANnVBJSGy2HHCNnLDd11DgyToa', '6lwE77Yp5Ps26jEp5B+R5O235ywL5y+J', 'AefyrhK', 'l19FCxHFD2vPyM9FC2v0DgLUz3nFxY8', 'y2vSBa', 'CMvTB3zLrMvLzefKCW', 'uK1TuM0', 'BxLuywjdyxjKna', 'CMvZzxq', 'Ag9Tzuv4DgvUza', 'CMvHza', 'lcbJAgfUBMvSCZ0', 'zxHLyW', 'uLPruKu', 'rvnsEhC', 'lcbOAwrLlxrVCd0', '5P+L55Yl5PU05AsA5A6E5PE25lIk5y2h54oT54k5', 'CMvTAw5Kx3nLDhrPBMDZ', 'AgLKzurPC2nVDMvYEu5VDgLJzq', 'D29Yza', 'twfZywO', 'zw5KC1DPDgG', 'CwX5ruO', 'BvH2uK0', 'CMvTB3zLrgLZy292zxj5qwrZ', '5ywZ6zET5PEL6ywn572U54oT5QAC5BM/5zgk', 'Avj5v0i', '6zQq6jEp6kEg6Akr5PkT5A6I6Akr6ygt', 'zM9xChC', 'Dw5WyxjZzwqTCMvZCg9UC2u', 'zvnHr3e', 'Cfn0D0y', 'vxPiCfG', '5A6E5PE25lIk5y2h54oT54k5', 'zMTQBu0', 'Bwf0y2G', 'AgLKzurPC2nVDMvYEunHCM91C2vS', 'rLb5CgK', 'BgL2zv9Zy2HLBwu', 'D1jMDeu', 'AwnVBLvYBa', 'D2vNt3C', 'zeHXvxa', 'zg9Uzq', 'mtaWnta1xY1FDg9Woa', 'Cg9ZAwq', 'C2TPCf9IDxr0B25FDhLWzq', 'rMrcs0G', 'AxrLBuLK', 'AgLKzvzPzgvVuMvTAw5Kzxi', 'C2LUyxDLAwjVoI8VyNjVD3nLCJ91CMW9', 'y29Kzq', 'mtaWnta1xY1FywLIyw5SAwfV', 'C2HVD19KDxjHDgLVBG', 'yM90Dg9Tx2jHCL9KEw5H', 'Dw5JAgfUz2vK', 'tNjLExq', 'ENvhu0m', 'DhjLBMq', 'dqOncG', 'BvzoCKW', 'zwL6wgm', 'y29TBwvYy2LHBf9Pza', 'AgDur24', 'CgLJ', 'Ahr0Chm6lY9ZAw1NlNmUD2vPyM8Uy29TlZiWmtCWmZa2x3bSDxnFBMv3ms5WBMC', 'AxnFDg9W', 'zMXVDW', 'mJmXntu3xZiWmJrFmW', 'y0rmqum', 'Cgf5Bg9Hzf9WyxjHBq', 'rurdq0C', '5lIw55wm5P2V', '6zQq6jEp6k+M5Oof6Ag16zob57kj5lQs5yQO5O+q56s6', 'B3jPz2LUywW', 'CgfNzunVBxbVBMvUDde', 'mJmXntu3xZiWmJrFna', 'B3b0CW', 'Ahr0Chm6lY9PBwDHCgKUy24VyxbPlNbOCd96zd1TB2jPBguMzMW9BwvPEMKMx3DLAwjVx3jLzNjLC2G9', 'DgLWx2jPEL90ExbL', 'Aw50zxjJzxb0x2fK', 'y0HIswm', 'AgLKzurPC2nVDMvYEvrVCevUDhj5', 'C3r5Bgu', 'y29UDgvUDf9HDxrOx2LUzM9FzgfYAW', 'lZiVC2vHCMnOl2nVBNrHAw5LCL90Aw1LBgLUzq', 'AgLKzu5LD0rPC2nVDMvYEunOyw5UzwXZ', 'C2XPy2u', 'CMvHzenVBMzPzW', 'ywruywDtDhi', 'C29Tzq', 'zKnMyKO', 'y2fYzdu', 'rNzhqxy', 'y2fYzf9NCM91Ca', 'mJmXntu3xZiWmJrFmq', '5ywZ5RoO5yIg57Ue5PI+56s6', 'AgLKzu5LD1bYB2zPBgvdyw1WywLNBNm', '5zU+54MhieHuvfbtioMtVUAoPq', 'ANjQuKq', 'C3bSAwnL', 'A3rsEw0', 'CgnhCgm', 'tw9Ut1q', 'yMLUzW', 'CMvsr3C', 'zgLZy292zxj5vgLTzwXPBMu', 'EurpquO', 'uvbbwgW', 'zfDkzu0', 'AeTLD0K', 'tNrmr2O', 'q29TBw9Ur3jHEtKZ', 'CgfNzurHDge', '5l2G5y+V6io95OsF5yw06lAJ55Qe5yAf5A65', 'Dgv4Da', 'v3PdC0e', 'z2LK', 'tfzfwNG', 'tKLnsfO', 'CgPjBvG', 'r0vu', 'Bg95ywXFzMfUC19NDwLKzv9PBMzV', 'vKvsu0LptG', 'wxzfy00', 'quLeq0C', 'DK1OywO', '55U45yAm5B+R5O235ywL5y+J', 'Aw1Hz2u', 'zvnmD2i', 'yKPVEKC', 'lZiVy2HLy2TPBI9ZAg93', 'zxH0zw5Kx2LUzM8', 'C2HVD190ExbL', 'BufYq0S', 'Aw50zxjJzxb0ywrFDMLKzw8', 'C2vHCMnO', 'reLtq09wrvjzx0niqu5oruXt', 'qLfgzhq', 'y2fYzhm', 'vM5TqMK', 'DxnLCL9YzwnVBw1LBMrFy2fYza', 'A2rnr2O', 'nda1ie1LDgHVzcboB3qGqwXSB3DLza', '5ywZ5RoO5O6O6i2q', 'lZiVC3rHDhvZzxmVy29UDgfPBMvYx3rPBwvSAw5Lx2HVDa', 'DMLKzw8VCg9Ky2fZDc9WywDLsw5PDa', 'AxLwtMq', 'CNbJC3C', 'wu1NAxu', 'Axnezwj1zW', 'tgDQA2u', 'z1HpCeK', 'mtaWnta1xY1FB3jKzxjJzw50zxi', 'ntaWieLUDgvYBMfSifnLCNzLCIbfCNjVCG', 'DNbSDxm', 'r2Hrv3q', 've9gzNO', 'tKDtwu4', 'A2P2sfi', 'D2vPyM8TCxGTC2v0DgLUz3m', 'Dw5ZDxbWB3j0zwq', 'C2nYzwvUx2fK', 'A2v5', 'Ahr0Ca', 'Bw5HwwO', '6zQq6jEp5yIx6kgO5lIT55Qe54oT5PcC6k+D6Aky5Qch6Aky', 'CK9nvLC', 'BwvyA2G', 'DxjSyMfZzq', 'BMfTzq', 'z3jVDxbFDhLWzq', 'C0zqr2m', 'vgXKALK', 'BM8TC3rVCMu', 'ywLFC3vTBwfYEv9LBNrYyw5Jzq', '6zQq6jEp6kEg6Akr5PkT5Ps+5A6m5OIq5yQO5l2C', 'CMvZB2X2zq', 'ue9tva', 'DgfZAW', 'vKfpr2K', 'BwvYz2vdB25MAwC', 'ufreCuW', 'wgTmwKG', 'Aw50zxjLC3rZ', 'C1Lwq1O', 'CgfYC2u', 'yxbPl3jLC2v0', '6iEQ5A6A5lMj6zo+5O6L', 'ufjprKLmrv9huK9vufm', 'sLv1rLO', '5PYn5yQH5O6O6i2q', 'vxLVAK4', 'y2f0zwDVCMLLCW', 'zgf0yxm', 'ywrFy29TBwvYy2LHBa', 'D2fbBeO', 'CMvZB2X2zvjVDxrL', 'CvHJs28', 'ywrFzNjVBv9JB21Tzw50', 'uuzbqKq', '54M55yIR5ywZ5RoO', 'zgvMyxvSDc1ZCMmGj25VBMuNoYbPBwCTC3jJigrHDge6oYbZy3jPChqTC3jJicD1BNnHzMuTAw5SAw5LjZSGC3r5BguTC3jJicD1BNnHzMuTAw5SAw5LjZSGy29UBMvJDc1ZCMmGj3nLBgyNoYbIyxnLlxvYAsaNBM9UzsC7igzVCM0Tywn0Aw9UicDUB25LjZSGzNjHBwuTyw5Jzxn0B3jZicDUB25LjW', 'y29UDgvUDa', 'CuTXzuW', 'AgLKzgvUrM9SBg93Aw5Nr3jVDxbZ', 'sNfNALC', '6k6+572UiokaUG', 'CgfNzv9PBMzV', 'ywrK', 'BxLuywjdyxjKmG', 'qxbIqKS', 'AMrfzgu', 'zwrMEM4', 'wuvmquq', 'yxbPCgf0Aa', 'mtaWnta1xY1FBwfUywDLmG', 'C3rHDhvZzxmVzNjPzw5KCY90Aw1LBgLUzq', 'y1DmsLK', 'AgLKzurLDgfPBezHBKD1AwrL', 'DgHPCMrFCgfYDhLFy2XPy2S', 'AxnFywq', 'Dg9ju09tDhjPBMC', 'Eu9wqK4', 'AgLKzvzPzgvVrhjHBwfdAgfUBMvS', 'DxjSx3n0CNvJDa', 'rK9mte9xsu5hx0Dst1vquW', 'Cf9MzwvKx2HVBwvFyxv0B19YzwzYzxnOx2vHmq', '56Ap5yIP5O6O5BM/5QIH5z2x', '6zQq6jEp6Ag26yoO5O6O6i2q5ywL5y+J', 'sfjVDvK', '6iEQ5A6A5lMj5BYa5Bgp5zU+54Mh77Yi6k+v6AQm77Yj', 'yMzgtLu', 'y29UDgfPBMvYAwq', 'C3rHDhvZ', 'CgfYyw1Z', 'lcbLBMfIBgvKpq', 'C3vNz2vZDgLVBNm', 'z2rsr3C', 'y2XLyxjuAw1LB3v0', 'Aw5fzNm', 'D2jVEa', 'y29TBwvUDfjLCgXPzxm', 'tgfJBKO', 'zM9UDfnPEMu', 'CgfNzuLK', '6zQq6jEp6AAw6Ag16Ag26yoO5O6O6i2qifrbqG', 'Ee5Psee', 'D3zQDe8', 'BwLU', '5ywZ6zETieX1ysdLVidLSy/LSzxNPlO', 'CMvTB3zLvMLKzw9bzhm', '6zQq6jEp5OIr55Qe6Ag16z2I5QIH5z2x', 'DLjHv3O', 'B25JDeO', 'ChjVzMLSzw1Lx21PBMu', 'BhvH', 'y29TBw9UugfNzq', 'Eg1QBNu', '5zcV55sO5yEa5yYw', 'zxH0CgfYyw1Z', 'rvHOqNy', 'zuTwww0', 'CgfNzxmVAg9Tzs9OB21L', 'tuDbrvi', 'Bw9UAxrVCL91CMW', 'Dg90ywXFzgLZCgXHEv9JBNq', 'y29UDgvUDf9HDxrOx3rPDgXL', 'lZiVis93yxmVzMLUzgvYl3nLyxjJAgjHCMnOyw5Nzq', 'DvPhswK', '5PU05AsA5yQF6io9', 'ENzZq3u', 'AxrLBwLK', 'CMvWBgfJzq', 'vvnfuL9dt05gsuC', 'svznCwK', 'zMLUzgvYx3DPBMrVDW', 'C2D2sNa', 'yMfUBMvY', 'zMLSDgvY', 'nJiWmJK1nvfprxbYyW', 'lZiVBgL2zs9TzwrPyv9OB21LBgLZDa', 'AgLKzgvUrgLZy292zxj5q2HHBM5LBhm', 'DgLWx3n0CNvJDa', 'Bgz0CM8', 'zMTSyMS', 'zw5HyMXLza', 'lcbHy2nVDw50lwDYB3vWCZ0', 'Aw5MBW', '5lU75yQH5lIT5B+d', 'tNPmEg4', 'Bw9KDwXLCW', '5P+L55Yl5OIr55Qe6zob57kj5ywZ57o7', 'CgfNzurHDgfuExbL', 'mxW3Fdj8nxWWFdn8nNW0', 'B21lsfy', 'AgXytvu', 'y0jJr1C', 'z3jVDxa', 'DhjLBMrFBMfTzq', 'zNjVBv90DwLQAwfU', 'CMvKx3bVy2TLDa', 'v0j1wui', 'C2L6zq', 'zNjLzxPL', 'z3vPzgvFDhLWzq', 'AgLKzurLDgfPBeHVDfnLyxjJAa', '5zYW5z2a5lIn5y+x5PsV5OYb', 'q2XVC2u', 'A2v5CW', 'z3fir1u', 'qKDAwgW', 'B3jXANO', 'rhfMvxu', 'zK9Jrvi', 'C2nLBMu', 'DMLKzw8VzMXVD19ZDhjLyw0', 'sK9pDLu', 'Aw5KzxHpzG', 'DxjSpq', 'te16wwS', 'z3vLC3rby3rPDMu', 'yuHXr2O', 'zvfVCNq', 'lZiVDMLKzw8VCMvTAw5Kx2LUzM8', 'zgfPBhK', 'vgLQC0W', 'AK1pBum', 'DMvYDgLJywW', 'zvLSzK0', 'wuTMC1u', 'z1HbyuO', 'AgfZt3DUuhjVCgvYDhK', 'u25ltem', 'Cg9ZAwrZ', '5Pw057Ue5B+R5O235ywL5y+J', 'svzUqum', 'yxbPugf0Aa', 'C3rHDhvZq29Kzq', 'ufjprKLmrv9nt0rvtevt', 'ANbMt1i', 'ywrnyMXVzW', 'C3rYAw5N', 'ChvZAa', 'vxD0ueO', 'zMLUzgvYx2nOyw5UzwW', 'DMLKzw9dAgfUBMvSu2vSzwn0zwrgB250u2L6zq', 'ndaWiejHzcbszxf1zxn0', 'u2zdq0C', 'rxHPz1C', 'y3jLyxrL', 'reDsu2u', 'CNfIA3K', 'CM91Dgu', 'AgvHzgvYCW', 'AxngAw5PDgu', 'rLHHCNy', 'yMXVzW', 'nxW2FdH8mhW0Fdj8m3W3Fde', '6k+35Rgc5PA55Rov5lIn5y+x5PsV5OYb', '5PI+56s66i2q6k+75O6O5BM/5BIw5A2q', 'zgLZywjSzuX1yufKCW', 'ls0ncG', 'zM9SzgvYx3rVDgfSx3vUCMvHza', 'qwr4BMC', 'lZiVC3rHDhvZzxmVy29UDgfPBMvYx2rLDgfPBa', 'r3nHEvq', 's0TWs0C', 'AvfJt0S', 'AgLKzuHVBwvuywjbDMf0yxi', 'y29TBwvUDa', 'lZiVChjVzMLSzs9JB250ywLUzxjFDgLTzwXPBMu', 'z0PLqxe', '6zQq6jEp6k+M5Oof6Ag15ywZ5RoO5O6O6i2q', 'rNrssMe', 'Dg9Wx3nLyxjJAgLUzW', '6zQq6jEp5RAi5OgV5Rgh5Oc75PwW5A2x77Yi6k+v6AQm77Yj', 'lZiVC3rHDhvZzxmVy29UDgfPBMvYx2rLDgfPBf9JB21Tzw50', 'Ahr0Chm6lY93D3CUyMLUzY5JB20VsfbjBwfNzufYy2HPDMuUyxnWEd9MB3jTyxq9ANmMAwr4ptaMBJ0XjM1RDd16Ac1dtG', '5O6O6i2q5ywZ5RoO', 'vvv4yuO', 'BM8TzNvSBc1WCM9MAwXL', 'zxH0zw5K', 'lZiVDMLKzw8VAg9Tzv9JAgfUBMvSCW', 'y2fSBa', '6l+h5RUK6kEg6Akr5Rwb5BM/5zgk', 'lZiVy29TBwvUDhmVyNvPBgrFy29TBwvUDhm', 'zgv0ywLSsw5MBW', 'teTuzfi', 'zgLZCgXHEv9KDxjHDgLVBG', 'qKnuBxm', 'zgLZy292zxj5q2HHBM5LBeXPC3q', 'qMf4vxK', 'qvbqx05btuu', 'Bw9YzuLUzM8', 'zMLK', '5ywZ6zET5PEL6ywn572U5l+H5OgV5Rwb5BM/5zgk', 'zMXVD3bHz2u', 'BxLuywjuAxrSzq', 'z3vPzgvFzM9YBwf0', 'wwvnzxy', 'C3vIx2nHCMrZ', 'CMvZx3r5Cgu', 'ywn0Aw9UBg9N', 'ywn0x3r5Cgu', 'mtaWnta1xY1FzgLHBw9Uza', 'Aw5JBhvKzxm', 'yM9VDhjLywX0Aw1LlNv2zs53zwLIBY5JB20', 'zK11zxO', '6zQq6jEp6AAw6Ag15y+Z5lIk6kEs562+5yIW57QI5yYf5OYj6zkU', 'Dg52rwe', 'wZaTov0Rx18PiG', 'C3vYz2uTy29TCgf0AwjSzq', 'AgLKzvnLyxjJAeD1zxnZ', 'ChvZAeLUzM8', 'Ag9TzvrHyKHPBNq', 'CMvHBhrPBwvcB290', 'lZiVz3jVDxbZl2fSBgDYB3vWCY92mG', 'zhDiA3e', 'qKL2rvG', 'ChjLzNm', '5OgI5Asn6k+35Rgc5Qc85BYp6zsz6k+V', 'DMLKzw8', 'EfvZCgq', 'wNPUC2q', 'y29UDgvUDf9HDxrOx2LUzM8', 'AgLKzuzLzwrbAuj1DhrVBG', 'DgLWx21ZzW', 'rwnwCvu', 'AvbQAK4', '6i2j56I/566X5B+R5O235ywL5y+J', 'qMHlA0m', 'tMnWsLO', 'y2HHBM5LBeLUzM8', 'Aw50zwDLCG', 'zNvSBa', 'AxnbCNjHEq', 'DfDHwgm', 'BuXAwhy', 'BNvTyMvY', '5l+D5OYb5y6F5Qc3', 'A2XVvxC', 'AKnxwfu', 'EezMr2G', 'sujKD3C', 'AgLKzurPC2nVDMvYEuzLzwruB3bPy0XPBMTZ', 't0fNvfm', '5lU75yQH44cb562+5yIW5lIo5Rs75yQO5ywL5y+J', 'DhjHBNnMzxjFy2HHBM5LBa', 'C2HHCMu', 'DfLgy0C', 'vxbQy2K', 'zuXTzfi', 'zMvLza', 'zw51Bq', '5yw06lAJ5lIo5Rs75yQO', 'Bw9UAxrVCL9SB2C', 'zgf0yq', '5ywO6yoO5ywZ5RoO', 'EgzWEhO', 'zgvMyxvSDfbHz2vjza', 'ENDbAuG', 'mJu2mdK1vgLUq2LX', 'lZiVCMvTAw5Kl2HVBwv0ywjFzg90', '6zQq6jEp5PcC57sI5Qgg5AgR6k+n5lIo6l2U5O2I5O+q56s6', '6zQq6jEp562+5yIW5ywL5y+J5lIo5BY556Qx', 'y3vZDg9T', 'Au1ZuNe', 'BwfW', 'lZiVDMLKzw8VzMXVD19ZDhjLyw0', 'zM9VDgvY', 'ywn0x2nVzgu', 'CMvZx2HLAwDODa', 'C2HVD19JB3vUDa']; ddgksf2021_0x5756 = function () { return _0x44f302; }; return ddgksf2021_0x5756(); }
                (function (_0xa8f586) { const _0x345cef = ddgksf2021_0x2f91c7, _0x42e3c2 = { 'iBtUn': _0x345cef(0x3af), 'ePyok': _0x345cef(0x2bf), 'ivmGD': 'unparsed', 'XmBbN': function (_0x12e154, _0x43cb80) { return _0x12e154 !== _0x43cb80; }, 'TjJSI': _0x345cef(0x32a), 'rOMVW': function (_0x33a129, _0x44dea1) { return _0x33a129 + _0x44dea1; }, 'BZMJa': function (_0xe0e215, _0x5beca9) { return _0xe0e215 + _0x5beca9; }, 'vzFzo': _0x345cef(0x371), 'cHbIc': _0x345cef(0x522), 'AIdlw': function (_0x582307, _0x2f9563) { return _0x582307(_0x2f9563); }, 'uYDCA': function (_0x260457, _0x180976) { return _0x260457 === _0x180976; }, 'qKqeL': function (_0x34c56c, _0xbf7eb8) { return _0x34c56c(_0xbf7eb8); }, 'mCZzD': function (_0x5bda91, _0x45aece) { return _0x5bda91 === _0x45aece; }, 'NzLxn': function (_0x17815f, _0x41ab5d) { return _0x17815f + _0x41ab5d; }, 'CGFek': function (_0x4d9be8, _0x1766ed) { return _0x4d9be8(_0x1766ed); }, 'ewbqZ': function (_0xf1f57a, _0x5abe0c) { return _0xf1f57a + _0x5abe0c; }, 'gXOpI': _0x345cef(0x46d), 'ADWSS': 'fallback', 'oRhaC': _0x345cef(0x1f0), 'xFuOW': _0x345cef(0x2bc), 'LMzYk': 'profile', 'hlXMU': _0x345cef(0x2a2), 'WzCsA': function (_0x3735e7, _0x47c1b2) { return _0x3735e7 === _0x47c1b2; }, 'AAYXL': _0x345cef(0x425), 'hougP': _0x345cef(0x3db), 'TtRAO': function (_0xe995e, _0x49121b) { return _0xe995e !== _0x49121b; }, 'eLcRl': _0x345cef(0x2ed), 'KONVR': function (_0x74052e, _0x409945) { return _0x74052e(_0x409945); } }, _0x56f152 = createSettingsHandler(_0xa8f586, SETTINGS_PAGE); if (typeof module !== _0x345cef(0x4f7) && module[_0x345cef(0x17a)])
                    module['exports'] = Object[_0x345cef(0x1ad)]({}, _0xa8f586, { 'handleSettingsRequest': _0x56f152, 'SETTINGS_PAGE': SETTINGS_PAGE }); if (typeof $done !== _0x345cef(0x211))
                    return; const _0x53889d = typeof $request !== _0x345cef(0x4f7) ? $request : null, _0x377e7f = createWeiboClientRuntime({ 'prefs': typeof $prefs !== _0x345cef(0x4f7) ? $prefs : null, 'task': typeof $task !== _0x345cef(0x4f7) ? $task : null, 'store': typeof $persistentStore !== _0x345cef(0x4f7) ? $persistentStore : null, 'http': typeof $httpClient !== 'undefined' ? $httpClient : null, 'loon': typeof $loon !== 'undefined' ? $loon : undefined, 'rocket': typeof $rocket !== _0x345cef(0x4f7) ? $rocket : undefined, 'surge': typeof $environment !== _0x345cef(0x4f7) ? $environment?.[_0x345cef(0x1bf)] : undefined, 'done': _0x4bd2e4 => $done(_0x4bd2e4) }), _0x1b975e = _0x377e7f[_0x345cef(0x429)], _0x4ffd42 = _0x53889d && typeof _0x53889d[_0x345cef(0x204)] === _0x345cef(0x3db) ? _0x53889d['url'] : ''; if (_0x4ffd42[_0x345cef(0x1f9)](_0xa8f586['SETTINGS_URL'])) {
                    const _0x1728b8 = _0x56f152(_0x53889d, _0x1b975e);
                    _0x377e7f[_0x345cef(0x252)](_0x1728b8);
                    return;
                } const { VERSION: _0xd226a5, USER_CONFIG: _0x21a92d, mergeConfig: _0x5469fc, readConfig: _0x509885, rewriteResponse: _0x26791a } = _0xa8f586, _0x3f5cb7 = _0x5469fc(_0x21a92d, _0x509885(_0x1b975e)), _0x172c63 = _0x42e3c2[_0x345cef(0x4f2)](typeof $response, _0x345cef(0x4f7)) && $response ? $response[_0x345cef(0x160)] : undefined, _0x53b010 = _0x1141fa => { const _0x29924e = _0x345cef, _0x337543 = { 'Azqrt': _0x42e3c2['iBtUn'], 'mXDZr': function (_0x341aab, _0x27b639) { return _0x341aab === _0x27b639; }, 'kLbqr': _0x42e3c2[_0x29924e(0x1f3)], 'lwNAH': _0x42e3c2['ivmGD'], 'bJozG': function (_0x301f51, _0x295d6c) { return _0x301f51 !== _0x295d6c; }, 'NNYid': function (_0x315bf1, _0x443226) { const _0x1cf22a = _0x29924e; return _0x42e3c2[_0x1cf22a(0x4d2)](_0x315bf1, _0x443226); }, 'xeSXF': function (_0x561941, _0x4514d1) { return _0x561941 > _0x4514d1; }, 'BMenX': function (_0x38a67f) { return _0x38a67f(); }, 'xPxVC': function (_0x31d14a, _0x2d4f43) { return _0x31d14a + _0x2d4f43; }, 'BJmuN': function (_0x35dee4, _0x2e5180) { return _0x35dee4(_0x2e5180); }, 'HRHls': _0x42e3c2[_0x29924e(0x1e5)], 'eYlfM': _0x29924e(0x326) }, _0x37753c = _0x26791a(_0x4ffd42, _0x172c63, _0x3f5cb7, _0x1141fa); try {
                    let _0xaa7611 = '', _0x1dbeb7 = '', _0x5ecc50 = '';
                    if (_0x3f5cb7[_0x29924e(0x31b)] && ['feed', _0x29924e(0x1c4), _0x29924e(0x157), _0x29924e(0x4eb)][_0x29924e(0x41b)](_0x37753c[_0x29924e(0x3e6)])) {
                        const _0x21f8d0 = _0x3503cf => { const _0xcf4e3a = _0x29924e; try {
                            const _0xd14c18 = JSON['parse'](_0x3503cf);
                            if (!Array[_0xcf4e3a(0x439)](_0xd14c18?.[_0xcf4e3a(0x1a2)]))
                                return _0xcf4e3a(0x326);
                            let _0x1b7557 = 0x0;
                            const _0xf285f8 = _0x179512 => { const _0xb2a511 = _0xcf4e3a; for (const _0x500835 of _0x179512) {
                                if (_0x500835?.['category'] === _0x337543['Azqrt'] && _0x337543[_0xb2a511(0x4c8)](_0x500835[_0xb2a511(0x1e0)], _0xb2a511(0x14a)) && _0x500835[_0xb2a511(0x264)] === _0x337543['kLbqr'] && _0x337543[_0xb2a511(0x4c8)](_0x500835[_0xb2a511(0x3b0)], _0xb2a511(0x312)) && Array['isArray'](_0x500835[_0xb2a511(0x1a2)]) && _0x500835[_0xb2a511(0x1a2)][_0xb2a511(0x247)] > 0x0 && _0x500835[_0xb2a511(0x1a2)][_0xb2a511(0x4d8)](_0x3aec65 => _0x3aec65?.[_0xb2a511(0x468)] === 'card' && _0x3aec65[_0xb2a511(0x44e)]?.['card_type'] === 0x3d && _0x3aec65[_0xb2a511(0x44e)][_0xb2a511(0x269)] !== null && typeof _0x3aec65[_0xb2a511(0x44e)]['user'] === 'object' && !Array[_0xb2a511(0x439)](_0x3aec65[_0xb2a511(0x44e)][_0xb2a511(0x269)])))
                                    _0x1b7557++;
                                if (Array[_0xb2a511(0x439)](_0x500835?.[_0xb2a511(0x1a2)]))
                                    _0xf285f8(_0x500835[_0xb2a511(0x1a2)]);
                            } };
                            return _0xf285f8(_0xd14c18['items']), _0x1b7557;
                        }
                        catch (_0x392f5c) {
                            return _0xcf4e3a(0x460);
                        } };
                        _0x5ecc50 = _0x42e3c2[_0x29924e(0x32c)](_0x42e3c2[_0x29924e(0x1d2)](_0x42e3c2[_0x29924e(0x32c)](_0x42e3c2['vzFzo'] + _0x3f5cb7[_0x29924e(0x3a3)] + _0x42e3c2[_0x29924e(0x2d6)] + _0x3f5cb7[_0x29924e(0x1a3)], _0x29924e(0x3a4)), _0x42e3c2[_0x29924e(0x271)](_0x21f8d0, _0x172c63)) + '->', _0x21f8d0(_0x37753c[_0x29924e(0x160)]));
                    }
                    if (_0x3f5cb7[_0x29924e(0x31b)] && _0x42e3c2[_0x29924e(0x184)](_0x37753c[_0x29924e(0x3e6)], _0x29924e(0x220))) {
                        const _0x4d32b6 = _0x549e63 => { const _0x264efb = _0x29924e; try {
                            const _0x356966 = JSON[_0x264efb(0x33f)](_0x549e63);
                            return _0x337543[_0x264efb(0x4c8)](_0x356966['code'], 0x186a0) && Array[_0x264efb(0x439)](_0x356966['data']) ? _0x356966[_0x264efb(0x44e)][_0x264efb(0x247)] : _0x264efb(0x326);
                        }
                        catch (_0x4e2dad) {
                            return _0x337543['lwNAH'];
                        } };
                        _0xaa7611 = _0x29924e(0x371) + _0x3f5cb7[_0x29924e(0x3a3)] + _0x29924e(0x294) + _0x3f5cb7[_0x29924e(0x53a)] + _0x29924e(0x237) + _0x4d32b6(_0x172c63) + '->' + _0x42e3c2[_0x29924e(0x351)](_0x4d32b6, _0x37753c[_0x29924e(0x160)]);
                    }
                    if (_0x3f5cb7[_0x29924e(0x31b)] && _0x42e3c2[_0x29924e(0x145)](_0x37753c[_0x29924e(0x3e6)], _0x29924e(0x1c0))) {
                        const _0x5cd909 = _0xe558e => { const _0x3ffe2a = _0x29924e, _0x1d5f27 = { 'qlyEJ': '实时上升热点', 'lIfvI': function (_0x5f5881, _0x582d7f) { return _0x5f5881(_0x582d7f); } }; if (_0x3ffe2a(0x519) === 'iSvEh')
                            try {
                                if (_0x337543[_0x3ffe2a(0x1df)] === _0x3ffe2a(0x32a)) {
                                    const _0x4fa4da = JSON[_0x3ffe2a(0x33f)](_0xe558e)?.[_0x3ffe2a(0x436)]?.[_0x3ffe2a(0x1c0)];
                                    return Array[_0x3ffe2a(0x439)](_0x4fa4da) ? _0x4fa4da['length'] : _0x337543[_0x3ffe2a(0x3ce)];
                                }
                                else {
                                    if (_0x240171 || _0x337543[_0x3ffe2a(0x307)](_0x160fe3, 0xc8) || _0x337543[_0x3ffe2a(0x225)](typeof _0x21ab26, _0x3ffe2a(0x3db)) || _0x337543['xeSXF'](_0x125ec8[_0x3ffe2a(0x247)], 0x20000)) {
                                        _0x337543['BMenX'](_0xfb90ca);
                                        return;
                                    }
                                    const _0x1fa664 = _0x1ae20c[_0x3ffe2a(0x33f)](_0x309fac)?.[_0x3ffe2a(0x118)]?.[0x0];
                                    if (typeof _0x1fa664?.[_0x3ffe2a(0x32e)] !== _0x3ffe2a(0x3db) || !/^\/th\?id=OHR\.[a-z0-9_-]+$/i[_0x3ffe2a(0x1de)](_0x1fa664[_0x3ffe2a(0x32e)])) {
                                        _0x145f86();
                                        return;
                                    }
                                    const _0x14877e = _0x337543[_0x3ffe2a(0x1fc)](_0x3ffe2a(0x4d3), _0x1fa664[_0x3ffe2a(0x32e)]) + _0x3ffe2a(0x1d1);
                                    _0x337543[_0x3ffe2a(0x13e)](_0xa40778, { 'day': _0x428efb, 'timestamp': _0x19eea0, 'imageUrl': _0x14877e }), _0x41d282({ 'imageUrl': _0x14877e, 'now': _0x1fb8f7 });
                                }
                            }
                            catch (_0x241d86) {
                                return _0x3ffe2a(0x460);
                            }
                        else {
                            const _0x591cc4 = { 'Zznsd': _0x3ffe2a(0x289), 'EbbVh': _0x1d5f27[_0x3ffe2a(0x29b)], 'ekvZm': function (_0xc57814, _0x466231) { return _0xc57814 === _0x466231; }, 'ywBLO': function (_0x206d96, _0x29ab91) { return _0x1d5f27['lIfvI'](_0x206d96, _0x29ab91); } };
                            _0x5ac2dc[_0x3ffe2a(0x1a2)] = _0x171726[_0x3ffe2a(0x1a2)][_0x3ffe2a(0x39c)]((_0x33019a, _0x55ba27, _0x5c4dd3) => { const _0x2b73b9 = _0x3ffe2a, _0x4f1d23 = _0x11ef84 => { const _0x1085dd = ddgksf2021_0x2175, _0x325ffa = _0x5c4dd3[_0x11ef84], _0xc6c3f1 = _0x5c4dd3[_0x11ef84 + 0x1], _0x312643 = _0xc6c3f1?.[_0x1085dd(0x1a2)]?.[_0xc6c3f1['items'][_0x1085dd(0x247)] - 0x1]?.['data']; return _0x325ffa?.[_0x1085dd(0x468)] === _0x591cc4[_0x1085dd(0x42d)] && _0x325ffa[_0x1085dd(0x1e0)] === _0x1085dd(0x2f8) && _0x325ffa[_0x1085dd(0x2f8)]?.[_0x1085dd(0x350)] === _0x591cc4[_0x1085dd(0x24d)] && _0xc6c3f1?.['category'] === _0x1085dd(0x3af) && _0xc6c3f1[_0x1085dd(0x1e0)] === _0x1085dd(0x3cd) && _0x458a09['isArray'](_0xc6c3f1[_0x1085dd(0x1a2)]) && (_0xc6c3f1[_0x1085dd(0x1a2)]['length'] > 0x0 && _0xc6c3f1[_0x1085dd(0x1a2)]['every'](_0x3a1b72 => _0x3a1b72?.['category'] === _0x1085dd(0x4da) && _0x3a1b72[_0x1085dd(0x44e)]?.[_0x1085dd(0x199)] === 0x4 && _0x3a1b72[_0x1085dd(0x44e)][_0x1085dd(0x2c5)] === _0x1085dd(0x2c6)) || _0x312643?.['card_type'] === 0x6 && _0x312643[_0x1085dd(0x4f6)] === _0x1085dd(0x295) && _0x591cc4[_0x1085dd(0x47e)](typeof _0x312643[_0x1085dd(0x4e4)], _0x1085dd(0x3db)) && /^sinaweibo:\/\/pageinfo\?/[_0x1085dd(0x1de)](_0x312643['scheme']) && /(?:[?&])containerid=(?:106003_-_type(?::|%3[Aa])25_-_filter_type(?::|%3[Aa])(?:minespot|realtimespot|funspot)|100103)(?:&|$)/['test'](_0x312643[_0x1085dd(0x4e4)])); }; return !_0x591cc4[_0x2b73b9(0x200)](_0x4f1d23, _0x55ba27) && !(_0x55ba27 > 0x0 && _0x4f1d23(_0x55ba27 - 0x1)); }), _0x21b20f[_0x3ffe2a(0x1a2)] = _0x2b550f(_0x106274[_0x3ffe2a(0x1a2)]);
                        } };
                        _0x1dbeb7 = _0x42e3c2[_0x29924e(0x3a7)](_0x42e3c2[_0x29924e(0x1d2)](_0x29924e(0x371) + _0x3f5cb7[_0x29924e(0x3a3)] + _0x29924e(0x16a) + [_0x3f5cb7[_0x29924e(0x165)], _0x3f5cb7[_0x29924e(0x365)], _0x3f5cb7[_0x29924e(0x262)]]['join']('/'), _0x29924e(0x290)) + _0x42e3c2['CGFek'](_0x5cd909, _0x172c63), '->') + _0x5cd909(_0x37753c[_0x29924e(0x160)]);
                    }
                    if (_0x3f5cb7[_0x29924e(0x31b)] && typeof console !== _0x29924e(0x4f7))
                        console[_0x29924e(0x249)](_0x42e3c2[_0x29924e(0x3a7)](_0x42e3c2[_0x29924e(0x3a7)](_0x42e3c2['ewbqZ'](_0x42e3c2[_0x29924e(0x31d)] + _0xd226a5 + ']\x20', _0x37753c[_0x29924e(0x3e6)] || 'unmatched') + ':\x20', _0x37753c[_0x29924e(0x1cf)] ? _0x42e3c2['ADWSS'] : _0x37753c[_0x29924e(0x1f0)] ? _0x42e3c2['oRhaC'] : _0x42e3c2[_0x29924e(0x537)]), _0x37753c[_0x29924e(0x3e6)] === _0x42e3c2[_0x29924e(0x3c5)] ? _0x29924e(0x130) + (_0x37753c[_0x29924e(0x20f)] || _0x42e3c2[_0x29924e(0x3ad)]) : '') + _0xaa7611 + _0x1dbeb7 + _0x5ecc50);
                }
                catch (_0xdce32c) { } _0x377e7f['complete'](_0x42e3c2[_0x29924e(0x2f9)](_0x37753c[_0x29924e(0x3e6)], _0x42e3c2['AAYXL']) && !_0x37753c['changed'] ? {} : _0x42e3c2[_0x29924e(0x2f9)](typeof _0x172c63, _0x42e3c2[_0x29924e(0x4f1)]) ? { 'body': _0x37753c['body'] } : {}); }; let _0x4a2658 = ![]; if (_0x3f5cb7[_0x345cef(0x3a3)] && _0x3f5cb7[_0x345cef(0x12b)] === _0x42e3c2[_0x345cef(0x277)] && _0xa8f586[_0x345cef(0x34a)](_0x4ffd42) === 'boot' && typeof _0x172c63 === _0x42e3c2[_0x345cef(0x4f1)])
                    try {
                        _0x4a2658 = _0x42e3c2['KONVR'](Boolean, _0xa8f586[_0x345cef(0x153)](JSON[_0x345cef(0x33f)](_0x172c63)));
                    }
                    catch (_0x15b0e6) { } if (!_0x4a2658) {
                    _0x53b010(null);
                    return;
                } createStartupImageResolver()(_0x1b975e, _0x377e7f[_0x345cef(0x19b)], _0x53b010); }(WeiboCore));
            }).call(this);
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done), Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request), Object.prototype.hasOwnProperty.call(__rtScope, "$prefs") ? __rtScope["$prefs"] : (typeof $prefs === 'undefined' ? undefined : $prefs), Object.prototype.hasOwnProperty.call(__rtScope, "$task") ? __rtScope["$task"] : (typeof $task === 'undefined' ? undefined : $task), Object.prototype.hasOwnProperty.call(__rtScope, "$persistentStore") ? __rtScope["$persistentStore"] : (typeof $persistentStore === 'undefined' ? undefined : $persistentStore), Object.prototype.hasOwnProperty.call(__rtScope, "$httpClient") ? __rtScope["$httpClient"] : (typeof $httpClient === 'undefined' ? undefined : $httpClient), Object.prototype.hasOwnProperty.call(__rtScope, "$loon") ? __rtScope["$loon"] : (typeof $loon === 'undefined' ? undefined : $loon), Object.prototype.hasOwnProperty.call(__rtScope, "$environment") ? __rtScope["$environment"] : (typeof $environment === 'undefined' ? undefined : $environment), Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response));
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
        const binaryBody = value => { const field = "body", alternate = field === 'body' ? 'bodyBytes' : 'body'; return binary(value[field]) ? value[field] : binary(value[alternate]) ? value[alternate] : undefined; };
        const status = value => {
            if (typeof value === 'number' && Number.isInteger(value) && value >= 100 && value <= 599)
                return value;
            const m = typeof value === 'string' && /^HTTP\/[\d.]+\s+(\d{3})(?:\s.*)?$/.exec(value);
            if (m)
                return status(Number(m[1]));
            return fail('invalid HTTP status');
        };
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
        const headerView = value => headers(Array.isArray(value) ? Object.fromEntries(trailers(value).map(row => [row.field, row.value])) : value);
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
            if (requestRole && true && originalRequest) {
                if (!own(result, 'scheme'))
                    result.scheme = originalRequest[1].toLowerCase();
                if (!own(result, 'path'))
                    result.path = rawPath(originalRequest);
            }
            if (!own(result, 'sessionIndex') && host.request && typeof host.request.id === 'string') {
                result.sessionIndex = host.request.id;
            }
            if (requestRole && false && false && !own(result, 'id') && host.request && typeof host.request.sessionIndex === 'string') {
                result.id = host.request.sessionIndex;
            }
            const nativeHeaders = value.headers;
            if (nativeHeaders !== undefined)
                result.headers = headerView(nativeHeaders);
            if (!requestRole)
                trailerView(result, null, "trailers", config.phase === 'response' && config.responseBody);
            if (own(value, "status")) {
                result["statusCode"] = status(value["status"]);
                delete result["status"];
            }
            const data = binaryBody(value);
            {
                if (data !== undefined) {
                    result.bodyBytes = buffer(data);
                    if (typeof result.body !== 'string')
                        delete result.body;
                }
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
            if (!synthetic && config.phase === 'request' && true && own(out, 'path')) {
                if (typeof out.path !== 'string' || !out.path.startsWith('/') || /[\r\n]/.test(out.path))
                    fail('QX request path must be an absolute request path');
                {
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
                out.status = status(out.status);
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
                out.body = bytes(out.body);
            }
            {
                if (config.phase === 'response' && !config.responseBody && !synthetic)
                    delete out.body;
                if (own(out, 'h2_trailers') && false && config.phase === 'response' && config.responseBody && !synthetic)
                    out.trailers = out.h2_trailers;
                for (const key of ['h2_trailers', 'node', 'policy'])
                    delete out[key];
                if (own(out, 'trailers')) {
                    if (config.phase === 'response' && config.responseBody && !synthetic && out.trailers !== undefined)
                        out.trailers = trailers(out.trailers);
                    else
                        delete out.trailers;
                }
            }
            for (const key of Object.keys(out))
                if (!['url', 'headers', 'body', 'bodyBytes', 'status', 'abort', ...([]), ...([]), ...(['trailers'])].includes(key)) {
                    fail('unmapped completion field: ' + key);
                }
            ;
            ;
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
                for (const k of ['url', 'headers', 'body', 'bodyBytes', 'h2_trailers', ...([]), ...(config.phase === 'request' ? ['path'] : []), "statusCode"])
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
            else if (config.phase === 'echo' && (true))
                synthetic = true;
            const out = message(payload, synthetic);
            if (synthetic) {
                ;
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
                    req["body"] = bytes(requestBody);
                else
                    req.body = requestBody;
            }
            const mapped = {};
            for (const semantic of ['redirect', 'cookie', 'tls'])
                mapped[target.http[semantic]] = own(options, http[semantic]) ? options[http[semantic]] : http.defaults[semantic];
            if (own(options, http.policy)) {
                const policyValue = options[http.policy];
                if (policyValue === http.directPolicy)
                    mapped["policy"] = "DIRECT";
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
                req["body"] = data;
            }
            ;
            Object.assign(req, mapped);
            if (http.timeoutMs !== null && true && own(input, 'timeout'))
                req.timeout = input.timeout * http.timeoutMs / 1000;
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
                    const out = { statusCode: status(native["status"]), headers: headerView(native.headers || {}) };
                    if (binary(data)) {
                        out.bodyBytes = buffer(data);
                        {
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
                    const fn = host.http && host.http[plan.verb];
                    if (typeof fn !== 'function') {
                        reject(new TypeError('Native HTTP method unavailable'));
                        return;
                    }
                    try {
                        fn.call(host.http, plan.req, (error, r, data) => {
                            if (error) {
                                reject({ error });
                                return;
                            }
                            try {
                                normalize(r, data);
                            }
                            catch (e) {
                                reject(e);
                            }
                        });
                    }
                    catch (error) {
                        reject(error);
                    }
                }
            });
        }
        const http = {};
        for (const method of config.apiPlan.methods)
            http[method] = (input, callback) => {
                if (typeof callback !== 'function')
                    return fail('HTTP callback required');
                const plan = transport(input, 'callback', method);
                {
                    const fn = host.http && host.http[method];
                    if (typeof fn !== 'function')
                        return fail('native HTTP method unavailable');
                    return fn.call(host.http, plan.req, (error, r, data) => {
                        if (error)
                            return callback(error, r, data);
                        if (!r)
                            return callback('HTTP transport returned no response', r, data);
                        const result = Object.assign({}, r, { headers: headerView(r.headers || {}) });
                        trailerView(result, null, "trailers", true);
                        result.status = status(r["status"]);
                        return callback(null, result, data);
                    });
                }
                return host.task.fetch(plan.req).then(r => {
                    if (!r)
                        return callback('HTTP transport returned no response', undefined, undefined);
                    return callback(null, { status: status(r.statusCode), headers: headers(r.headers || {}) }, input && input['binary-mode'] && own(r, 'bodyBytes') ? bytes(r.bodyBytes) : r.body);
                }, e => callback(e && e.error || e, undefined, undefined));
            };
        const nativeStore = host.store;
        const storageKey = key => {
            if (key === undefined) {
                const name = "weibo_json.js";
                if (!name)
                    return fail('source storage default key needs source script name');
                return name;
            }
            if (typeof key !== 'string')
                return fail('storage key must be String');
            return key;
        };
        const store = { read: key => nativeStore["read"](storageKey(key)), write: (value, key) => {
                key = storageKey(key);
                if (value === null || (value === undefined && false))
                    return nativeStore["write"](null, key);
                if (typeof value !== 'string')
                    return fail('storage value must be String or deletion marker');
                return nativeStore["write"](value, key);
            } };
        store.remove = () => { ; ; return; };
        const prefKey = key => typeof key === 'string' ? key : fail('QX storage requires an explicit String key');
        const prefs = { valueForKey: key => store.read(prefKey(key)), setValueForKey: (value, key) => {
                key = prefKey(key);
                if (typeof value !== 'string')
                    return fail('QX storage value must be String');
                return store.write(value, key);
            }, removeValueForKey: key => nativeStore["write"](null, prefKey(key)) };
        prefs.removeAllValues = () => undefined;
        ;
        ;
        ;
        const environment = Object.assign({}, host.environment);
        const overlay = {
            $request: request, $response: response, $done: done,
            $task: { fetch: taskFetch }, $httpClient: http,
            $prefs: prefs, $persistentStore: store,
            $environment: environment, $loon: undefined
        };
        ;
        ;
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
