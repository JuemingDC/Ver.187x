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
        })((undefined), { TextDecoder: typeof TextDecoder === 'undefined' ? undefined : TextDecoder }), response: typeof $response === 'undefined' ? undefined : $response, done: $done, prefs: typeof $prefs === 'undefined' ? undefined : $prefs, store: typeof $persistentStore === 'undefined' ? undefined : $persistentStore, argument: typeof $argument === 'undefined' ? undefined : $argument, environment: typeof $environment === 'undefined' ? undefined : $environment, global: globalThis };
    const __rtContexts = { "request": { "qx": { "apiPlan": { "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" } }, "to": "qx" }, "surge": { "apiPlan": { "target": { "responseStatus": "status", "responseTrailers": "trailers", "scriptStartTime": "epoch-seconds", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": false }, "http": { "responseTrailers": "trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "policy", "timeoutMs": 1000, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": false } }, "notification": { "root": "$notification.post", "open": "url", "media": "media-url", "action": "action", "openAction": "open-url", "stringLink": false, "delay": false }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "string" } }, "to": "surge" } } }, __rtConfig = __rtContexts[__rtHost.response === undefined ? 'request' : 'response']?.[__rtTarget];
    if (!__rtConfig)
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($persistentStore, $argument, $request, $done) {
            (() => {
                const CONFIG_KEY = "YouTubeConfig";
                const QUALITY_KEY = "YouTubeQuality";
                function readConfig(key = CONFIG_KEY, limit = Infinity) {
                    const stored = $persistentStore.read(key);
                    if (typeof stored === "string" && stored.length > limit)
                        return {};
                    try {
                        const value = JSON.parse(stored || "{}");
                        return value && typeof value === "object" && !Array.isArray(value) ? value : {};
                    }
                    catch {
                        return {};
                    }
                }
                function writeConfig(config) {
                    return $persistentStore.write(JSON.stringify(config), CONFIG_KEY);
                }
                function concatBytes(chunks) {
                    const result = new Uint8Array(chunks.reduce((n, b) => n + b.length, 0));
                    let offset = 0;
                    for (const bytes of chunks) {
                        result.set(bytes, offset);
                        offset += bytes.length;
                    }
                    return result;
                }
                function sameBytes(a, b) {
                    return a === b || (a.length === b.length && a.every((value, i) => value === b[i]));
                }
                function varint(value) {
                    const bytes = [];
                    do {
                        bytes.push((value % 128) | (value > 127 ? 128 : 0));
                        value = Math.floor(value / 128);
                    } while (value);
                    return new Uint8Array(bytes);
                }
                function wireFields(bytes, fieldNumber) {
                    const fields = [];
                    let offset = 0;
                    function read() {
                        let value = 0, scale = 1;
                        for (let i = 0; i < 5; i++) {
                            if (offset >= bytes.length)
                                throw new Error("Truncated protobuf varint");
                            const byte = bytes[offset++];
                            value += (byte & 127) * scale;
                            if (!(byte & 128)) {
                                if (value > 0xffffffff)
                                    throw new Error("Protobuf length/tag overflow");
                                return value;
                            }
                            scale *= 128;
                        }
                        throw new Error("Invalid protobuf varint");
                    }
                    while (offset < bytes.length) {
                        const start = offset, tag = read(), no = Math.floor(tag / 8), wire = tag % 8;
                        if (!no)
                            throw new Error("Invalid protobuf field");
                        let payloadStart = offset;
                        if (wire === 2) {
                            const length = read();
                            payloadStart = offset;
                            offset += length;
                        }
                        else if (wire === 1)
                            offset += 8;
                        else if (wire === 5)
                            offset += 4;
                        else if (wire === 0) {
                            let count = 0, byte;
                            do {
                                if (offset >= bytes.length || count++ === 10)
                                    throw new Error("Invalid protobuf integer");
                                byte = bytes[offset++];
                                if (count === 10 && byte > 1)
                                    throw new Error("Protobuf integer overflow");
                            } while (byte & 128);
                        }
                        else
                            throw new Error("Unsupported protobuf wire type " + wire);
                        if (offset > bytes.length)
                            throw new Error("Truncated protobuf field");
                        if (fieldNumber !== undefined && no !== fieldNumber)
                            continue;
                        fields.push({
                            no,
                            wire,
                            data: bytes.subarray(payloadStart, offset),
                            raw: bytes.subarray(start, offset),
                        });
                    }
                    return fields;
                }
                function readInteger(bytes) {
                    let value = 0, scale = 1;
                    for (const byte of bytes) {
                        value += (byte & 127) * scale;
                        scale *= 128;
                    }
                    return value;
                }
                function readOptions(defaults = {}) {
                    return { ...defaults, ...parseArguments() };
                }
                function parseArguments() {
                    if (typeof $argument === "string") {
                        const raw = $argument.trim();
                        if (!raw)
                            return {};
                        if (raw.startsWith("{")) {
                            if (raw.includes("{{{"))
                                return {};
                            try {
                                return coerceValues(JSON.parse(raw));
                            }
                            catch {
                                return {};
                            }
                        }
                        const parsed = {};
                        for (const part of raw.split("&")) {
                            const eq = part.indexOf("=");
                            if (eq <= 0)
                                continue;
                            const key = part.slice(0, eq).trim();
                            const value = part.slice(eq + 1).trim();
                            if (!key || value.includes("{{{"))
                                continue;
                            if (value === "true")
                                parsed[key] = true;
                            else if (value === "false")
                                parsed[key] = false;
                        }
                        return parsed;
                    }
                    if ($argument && typeof $argument === "object")
                        return coerceValues({ ...$argument });
                    return {};
                }
                function coerceValues(values) {
                    const result = {};
                    for (const [key, value] of Object.entries(values)) {
                        if (typeof value !== "string") {
                            result[key] = value;
                            continue;
                        }
                        const text = value.trim().toLowerCase();
                        if (text === "true")
                            result[key] = true;
                        else if (text === "false")
                            result[key] = false;
                        else if (text !== "" && !Number.isNaN(Number(text)))
                            result[key] = Number(text);
                        else
                            result[key] = value;
                    }
                    return result;
                }
                function platformKey(request) {
                    return Object.entries(request.headers ?? {}).some(([name, value]) => name.toLowerCase() === "user-agent" && /music/i.test(value))
                        ? "youtubeMusic"
                        : "youtube";
                }
                function keyCandidates(stored) {
                    if (!stored)
                        return [];
                    return [stored, ...(Array.isArray(stored.previous) ? stored.previous.slice(0, 3) : [])].filter((pair) => pair &&
                        typeof pair.clientKey === "string" &&
                        typeof pair.encryptKey === "string" &&
                        pair.clientKey.length > 0 &&
                        pair.clientKey.length <= 5500 &&
                        pair.encryptKey.length > 0 &&
                        pair.encryptKey.length <= 5500);
                }
                function clearKeys(platform, expected, purge = false) {
                    if (platform === undefined || expected === undefined)
                        return;
                    const config = readConfig();
                    if (!Object.hasOwn(config, platform))
                        return;
                    if (JSON.stringify(config[platform]) === JSON.stringify(expected)) {
                        const current = expected;
                        const previous = purge
                            ? []
                            : keyCandidates(current)
                                .slice(0, 3)
                                .map(({ clientKey, encryptKey }) => ({
                                clientKey,
                                encryptKey,
                            }));
                        if (previous.length) {
                            if (current.clientKey === undefined && current.encryptKey === undefined)
                                return;
                            config[platform] = { previous };
                        }
                        else
                            delete config[platform];
                        return writeConfig(config);
                    }
                }
                function bytesField(bytes, number, unique = false) {
                    let first;
                    for (const field of wireFields(bytes, number)) {
                        if (field.wire !== 2)
                            continue;
                        if (!unique)
                            return field.data;
                        if (first)
                            return;
                        first = field.data;
                    }
                    return first;
                }
                function binaryAt(bytes, path) {
                    let current = bytes;
                    for (const no of path) {
                        current = bytesField(current, no, true);
                        if (!current)
                            return;
                    }
                    return current;
                }
                function decodeBase64(value) {
                    const normalized = value.replace(/[-_\s=]/g, (character) => (character === "-" ? "+" : character === "_" ? "/" : ""));
                    const partial = normalized.length % 4 === 1;
                    const bytes = Uint8Array.fromBase64(partial ? normalized + "A" : normalized);
                    return partial ? bytes.subarray(0, -1) : bytes;
                }
                const QUALITY_LIMIT = 64 * 1024;
                function validQuality(value) {
                    const record = value;
                    return !!(record &&
                        typeof record === "object" &&
                        !Array.isArray(record) &&
                        Number.isInteger(record.height) &&
                        record.height > 0 &&
                        record.height <= 0x7fffffff &&
                        Array.isArray(record.itags) &&
                        record.itags.length > 0 &&
                        record.itags.length <= 256 &&
                        record.itags.every((itag) => Number.isInteger(itag) && itag > 0 && itag <= 0xffffffff) &&
                        new Set(record.itags).size === record.itags.length &&
                        (record.premiumItags === undefined ||
                            (Array.isArray(record.premiumItags) &&
                                record.premiumItags.length <= record.itags.length &&
                                new Set(record.premiumItags).size === record.premiumItags.length &&
                                record.premiumItags.every((itag) => record.itags.includes(itag)))));
                }
                function setQuality(bytes, fields, quality) {
                    const values = new Map(quality
                        ? [
                            [13, 0],
                            [14, 2],
                            [16, quality.height],
                            [21, quality.height],
                            [26, 3],
                            [30, 0],
                        ]
                        : [
                            [16, 4320],
                            [26, 1],
                            [30, 0],
                        ]), seen = new Set(), chunks = [];
                    let changed = false;
                    for (const field of fields) {
                        const value = field.wire === 0 ? values.get(field.no) : undefined;
                        if (value !== undefined) {
                            if (readInteger(field.data) === value)
                                chunks.push(field.raw);
                            else {
                                chunks.push(varint(field.no * 8), varint(value));
                                changed = true;
                            }
                            seen.add(field.no);
                        }
                        else
                            chunks.push(field.raw);
                    }
                    for (const [no, value] of values)
                        if (!seen.has(no)) {
                            chunks.push(varint(no * 8), varint(value));
                            changed = true;
                        }
                    return changed ? concatBytes(chunks) : bytes;
                }
                function shouldPreserveQuality(fields) {
                    for (const field of fields) {
                        if (field.wire !== 0)
                            continue;
                        if (field.no === 40 && (readInteger(field.data) & 2) === 0)
                            return true;
                        if (field.no === 34 && readInteger(field.data) === 5)
                            return true;
                    }
                    return false;
                }
                function preferInitialQuality(bytes) {
                    const fields = wireFields(bytes);
                    const states = fields.filter((field) => field.no === 2);
                    const state = states[0];
                    if (states.length !== 1 || state.wire !== 2)
                        return bytes;
                    const abr = wireFields(state.data);
                    if (shouldPreserveQuality(abr))
                        return bytes;
                    const output = setQuality(state.data, abr, undefined);
                    return output === state.data
                        ? bytes
                        : concatBytes(fields.map((field) => (field === state ? concatBytes([varint(18), varint(output.length), output]) : field.raw)));
                }
                function selectQuality(fields, url) {
                    try {
                        const match = /[?&]id=([^&]+)/.exec(url);
                        if (!match)
                            return;
                        const config = fields.find((field) => field.no === 5 && field.wire === 2);
                        if (!config)
                            return;
                        const quality = readConfig(QUALITY_KEY, QUALITY_LIMIT)[decodeURIComponent(match[1])];
                        if (!validQuality(quality))
                            return;
                        const signed = bytesField(config.data, 1, true);
                        if (!signed?.length)
                            return;
                        const formats = [], premium = [];
                        for (const field of wireFields(signed, 6)) {
                            if (field.wire !== 2)
                                continue;
                            const itag = wireFields(field.data, 1).find((f) => f.wire === 0);
                            if (!itag)
                                continue;
                            const id = readInteger(itag.data);
                            if (!quality.itags.includes(id))
                                continue;
                            formats.push(field.data);
                            if (quality.premiumItags?.includes(id))
                                premium.push(field.data);
                        }
                        return formats.length
                            ? {
                                height: quality.height,
                                formats: premium.length ? premium : formats,
                            }
                            : undefined;
                    }
                    catch {
                        return undefined;
                    }
                }
                function forceHighestQuality(bytes, url) {
                    const fields = wireFields(bytes);
                    if (fields.some((field) => field.no === 17 && field.wire === 2))
                        return bytes;
                    const states = fields.filter((field) => field.no === 1);
                    const state = states[0];
                    if (states.length > 1 || (state && state.wire !== 2))
                        return bytes;
                    const stateBytes = state?.data ?? new Uint8Array();
                    const abr = wireFields(stateBytes);
                    if (shouldPreserveQuality(abr))
                        return bytes;
                    const quality = selectQuality(fields, url);
                    const output = setQuality(stateBytes, abr, quality);
                    if (!quality && output === stateBytes)
                        return bytes;
                    const chunks = [];
                    for (const field of fields) {
                        if (field === state && output !== stateBytes)
                            chunks.push(varint(10), varint(output.length), output);
                        else
                            chunks.push(field.raw);
                    }
                    if (!state)
                        chunks.push(varint(10), varint(output.length), output);
                    if (quality)
                        for (const format of quality.formats)
                            chunks.push(varint(17 * 8 + 2), varint(format.length), format);
                    return concatBytes(chunks);
                }
                function requestMain() {
                    try {
                        const path = $request.url.split("?")[0];
                        let result;
                        if (path.endsWith("/player/ad_break"))
                            result = emptyPlayback();
                        else if (path.endsWith("/log_event"))
                            result = prepareLogEvent($request);
                        else if (path.endsWith("/initplayback")) {
                            if ($request.method !== "GET" && $request.method !== "HEAD") {
                                const body = binaryRequestBody($request);
                                const encrypted = body?.length ? bytesField(body, 3) : undefined;
                                const encryptKey = encrypted && bytesField(encrypted, 5);
                                if (body?.length && encryptKey?.length) {
                                    checkPlaybackKey(encryptKey, platformKey($request));
                                    if (readOptions().autoHd !== false) {
                                        const output = preferInitialQuality(body);
                                        if (output !== body)
                                            result = { body: output };
                                    }
                                }
                            }
                        }
                        else if (path.endsWith("/videoplayback")) {
                            const options = readOptions();
                            const body = options.autoHd === false ? undefined : binaryRequestBody($request);
                            if (body?.length) {
                                const output = forceHighestQuality(body, $request.url);
                                if (output !== body)
                                    result = { body: output };
                            }
                        }
                        $done(result ?? {});
                    }
                    catch (error) {
                        console.log("YouTube request: " + error);
                        $done();
                    }
                }
                function binaryRequestBody(request) {
                    const body = request.body;
                    if (ArrayBuffer.isView(body))
                        return new Uint8Array(body.buffer, body.byteOffset, body.byteLength);
                    if (body instanceof ArrayBuffer || Object.prototype.toString.call(body) === "[object ArrayBuffer]")
                        return new Uint8Array(body);
                    if (typeof body === "string" && body.length)
                        throw new Error("YouTube requires binary-body-mode for request bodies");
                    if (body != null && typeof body.length === "number" && body.length > 0)
                        throw new Error("YouTube unsupported request body type: " + Object.prototype.toString.call(body));
                    const length = Object.entries(request.headers ?? {}).find(([name]) => name.toLowerCase() === "content-length")?.[1];
                    if (Number(length) > 0)
                        throw new Error("YouTube request body unavailable; requires-body must be enabled (body=" + typeof body + ")");
                }
                function emptyPlayback() {
                    return {
                        response: {
                            status: 200,
                            headers: { "Content-Type": "application/x-protobuf" },
                            body: new Uint8Array(),
                        },
                    };
                }
                function prepareLogEvent(request) {
                    const names = Object.keys(request.headers ?? {}).filter((name) => name.toLowerCase() === "x-youtube-hot-hash-data");
                    if (!names.length || readConfig()[platformKey(request)]?.clientKey)
                        return;
                    const headers = { ...request.headers };
                    for (const name of names)
                        delete headers[name];
                    return { headers };
                }
                function checkPlaybackKey(encryptKey, platform) {
                    const expected = readConfig()[platform];
                    for (const pair of keyCandidates(expected)) {
                        try {
                            if (sameBytes(encryptKey, decodeBase64(pair.encryptKey)))
                                return true;
                        }
                        catch {
                        }
                    }
                    clearKeys(platform, expected);
                    return false;
                }
                requestMain();
            })();
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$persistentStore") ? __rtScope["$persistentStore"] : (typeof $persistentStore === 'undefined' ? undefined : $persistentStore), Object.prototype.hasOwnProperty.call(__rtScope, "$argument") ? __rtScope["$argument"] : (typeof $argument === 'undefined' ? undefined : $argument), Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done));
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
                trailerView(result, "h2_trailers", target.responseTrailers, false);
            if (own(value, target.responseStatus)) {
                result["status"] = status(value[target.responseStatus]);
                if ("status" !== target.responseStatus)
                    delete result[target.responseStatus];
            }
            const data = binaryBody(value);
            {
                if (data !== undefined && (true)) {
                    const body = bytes(data);
                    result.body = config.to === 'qx' && false && true && ("request" === (requestRole ? 'request' : 'response') || requestRole && false)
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
            if (!synthetic && true && false && own(out, 'path')) {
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
                if (own(out, 'h2_trailers') && true && false && true && !synthetic)
                    out.trailers = out.h2_trailers;
                for (const key of ['h2_trailers', 'node', 'policy'])
                    delete out[key];
                if (own(out, 'trailers')) {
                    delete out.trailers;
                }
            }
            for (const key of Object.keys(out))
                if (!['url', 'headers', 'body', 'bodyBytes', 'status', 'abort', ...(config.to === 'qx' && true && !synthetic ? ['path'] : []), ...(config.to === 'loon' ? ['h2_trailers'] : []), ...(config.to === 'surge' ? ['trailers'] : [])].includes(key)) {
                    if (config.to === 'qx')
                        delete out[key];
                    else
                        fail('unmapped completion field: ' + key);
                }
            if (target.completion.synthetic === 'flat')
                delete out.abort;
            if (target.completion.synthetic === 'flat' && !synthetic && false && own(out, 'headers') && !own(out, 'body') && !own(out, 'bodyBytes') && true) {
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
            if (['task', 'network', 'generic'].includes("request"))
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
        const nativeStore = target.store.style === 'prefs' ? host.prefs : host.store;
        const storageKey = key => {
            if (key === undefined) {
                const name = "request_gholts.js";
                if (!name)
                    return fail('source storage default key needs source script name');
                return name;
            }
            if (typeof key !== 'string')
                return fail('storage key must be String');
            return key;
        };
        const store = { read: key => nativeStore[target.store.read](storageKey(key)), write: (value, key) => {
                key = storageKey(key);
                if (value === null || (value === undefined && true))
                    return target.store.remove ? nativeStore[target.store.remove](key) : nativeStore[target.store.write](null, key);
                if (typeof value !== 'string')
                    return fail('storage value must be String or deletion marker');
                return nativeStore[target.store.write](value, key);
            } };
        store.remove = () => {
            if (config.to === 'loon')
                return host.store.remove();
            if (config.to === 'qx') {
                host.prefs.removeAllValues();
                return;
            }
            return;
        };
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
            $request: request, $done: done,
            $persistentStore: store,
            $argument: argument
        };
        return run.call(host.global, overlay);
    });
    const __rtExecute = () => __rtApplyApis(__rtConfig, __rtHost, __rtRunSource);
    if (({ "request": ["qx", "surge"] }[__rtHost.response === undefined ? 'request' : 'response'] || []).includes(__rtTarget)) {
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
