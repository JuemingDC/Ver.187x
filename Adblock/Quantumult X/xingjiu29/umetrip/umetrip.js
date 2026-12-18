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
        return (function ($request, $response, $done, TextDecoder) {
            const req = $request || {};
            const res = $response || {};
            const headers = req.headers || {};
            function rpidFromUrl(url) {
                const matched = /[?&]rpid=([^&]+)/i.exec(String(url || ""));
                return matched ? decodeURIComponent(matched[1]) : "";
            }
            const rpid = String(headers.rpid || headers.Rpid || "").trim() || rpidFromUrl(req.url);
            const EMPTY_PAYLOAD_RESPONSE = ["1000019", "1420002", "1370286", "1430064"];
            const HOME_KEEP_GROUPS = [
                10277, 10691, 111358, 111411, 111352, 111406, 111407, 111365, 111448
            ];
            const HOME_SIGNATURE = [10277, 10691, 111358, 111352, 111411, 111406, 111407];
            const TARGET_GROUPS = [111353, 111435, 111357, 111442, 10673];
            const TARGET_NAMES = /无行程机票直销卡片|发现目的地|本地服务标题|新人券包/;
            const REMOVE_ADVERT_SECTIONS = true;
            const MY_PAGE_GROUPS = [111402, 111403, 111404];
            const DEBUG = true;
            function log(message) {
                if (DEBUG)
                    console.log("UMETRIP " + message);
            }
            const isUmetripNative = /\/gateway\/api\/umetrip\/native/i.test(String(req.url || ""));
            const bodySize = res.body && res.body.length ? res.body.length : 0;
            if (!isUmetripNative && EMPTY_PAYLOAD_RESPONSE.indexOf(rpid) < 0) {
                $done({});
            }
            else if (bodySize > 300000) {
                log("skip large body: " + rpid + " " + bodySize);
                $done({});
            }
            else {
                const body = res.body;
                if (!(body instanceof Uint8Array)) {
                    log("body is not Uint8Array (" + typeof body + "); passthrough");
                    $done({});
                }
                else {
                    const decoder = new TextDecoder("utf-8");
                    function readVarint(bytes, pos) {
                        let value = 0;
                        let shift = 0;
                        while (pos < bytes.length && shift < 53) {
                            const byte = bytes[pos++];
                            value += (byte & 0x7f) * Math.pow(2, shift);
                            if ((byte & 0x80) === 0)
                                return [value, pos];
                            shift += 7;
                        }
                        throw new Error("Invalid Protobuf varint");
                    }
                    function writeVarint(value) {
                        const out = [];
                        while (value > 127) {
                            out.push((value & 0x7f) | 0x80);
                            value = Math.floor(value / 128);
                        }
                        out.push(value);
                        return out;
                    }
                    function parseFields(bytes) {
                        const fields = [];
                        let pos = 0;
                        while (pos < bytes.length) {
                            const start = pos;
                            let tag;
                            [tag, pos] = readVarint(bytes, pos);
                            const fieldNo = Math.floor(tag / 8);
                            const wireType = tag & 7;
                            if (fieldNo <= 0)
                                throw new Error("Invalid field number");
                            let value;
                            let payloadStart;
                            let payloadEnd;
                            if (wireType === 0) {
                                [value, pos] = readVarint(bytes, pos);
                            }
                            else if (wireType === 1) {
                                pos += 8;
                            }
                            else if (wireType === 2) {
                                let length;
                                [length, pos] = readVarint(bytes, pos);
                                payloadStart = pos;
                                pos += length;
                                payloadEnd = pos;
                            }
                            else if (wireType === 5) {
                                pos += 4;
                            }
                            else {
                                throw new Error("Unsupported Protobuf wire type: " + wireType);
                            }
                            if (pos > bytes.length)
                                throw new Error("Truncated Protobuf field");
                            fields.push({
                                fieldNo,
                                wireType,
                                value,
                                start,
                                end: pos,
                                payloadStart,
                                payloadEnd
                            });
                        }
                        return fields;
                    }
                    function concat(parts) {
                        let total = 0;
                        for (const part of parts)
                            total += part.length;
                        const out = new Uint8Array(total);
                        let offset = 0;
                        for (const part of parts) {
                            out.set(part, offset);
                            offset += part.length;
                        }
                        return out;
                    }
                    function wrapLengthField(fieldNo, payload) {
                        return concat([
                            new Uint8Array(writeVarint(fieldNo * 8 + 2)),
                            new Uint8Array(writeVarint(payload.length)),
                            payload
                        ]);
                    }
                    function payloadOf(bytes, field) {
                        return bytes.subarray(field.payloadStart, field.payloadEnd);
                    }
                    function emptyPage() {
                        return concat([
                            wrapLengthField(1, new Uint8Array(0)),
                            new Uint8Array([0x10, 0x00]),
                            new Uint8Array([0x20, 0x00])
                        ]);
                    }
                    function emptyPayload(bytes) {
                        const kept = [];
                        const page = emptyPage();
                        for (const field of parseFields(bytes)) {
                            if (field.fieldNo === 7 && field.wireType === 2) {
                                kept.push(wrapLengthField(7, page));
                            }
                            else {
                                kept.push(bytes.subarray(field.start, field.end));
                            }
                        }
                        return concat(kept);
                    }
                    function parseSection(bytes) {
                        let fields;
                        try {
                            fields = parseFields(bytes);
                        }
                        catch (error) {
                            return null;
                        }
                        let groupId = -1;
                        let hasCard = false;
                        let advert = false;
                        for (const field of fields) {
                            if (field.fieldNo === 2 && field.wireType === 0)
                                groupId = field.value;
                            if ((field.fieldNo === 8 || field.fieldNo === 32) &&
                                field.wireType === 2) {
                                hasCard = true;
                            }
                            if (REMOVE_ADVERT_SECTIONS &&
                                field.fieldNo === 37 &&
                                field.wireType === 2 &&
                                decoder.decode(payloadOf(bytes, field)).trim() === "ADVERT") {
                                advert = true;
                            }
                        }
                        if (!hasCard)
                            return null;
                        return { groupId, advert, fields };
                    }
                    function sectionIsTarget(bytes) {
                        const info = parseSection(bytes);
                        if (!info)
                            return false;
                        if (TARGET_GROUPS.indexOf(info.groupId) >= 0)
                            return true;
                        if (info.advert)
                            return true;
                        return TARGET_NAMES.test(decoder.decode(bytes));
                    }
                    function cleanSectionList(bytes, stats) {
                        const fields = parseFields(bytes);
                        const items = [];
                        for (const field of fields) {
                            const isSection = field.fieldNo === 5 && field.wireType === 2;
                            const section = isSection ? payloadOf(bytes, field) : null;
                            const info = isSection ? parseSection(section) : null;
                            if (info) {
                                stats.total++;
                                if (stats.gids.length < 12)
                                    stats.gids.push(info.groupId);
                                if (HOME_SIGNATURE.indexOf(info.groupId) >= 0)
                                    stats.signature++;
                            }
                            items.push({ field: field, section: section, info: info, isSection: isSection });
                        }
                        const isHome = stats.signature >= 2;
                        const kept = [];
                        for (const item of items) {
                            if (!item.isSection || !item.info) {
                                kept.push(bytes.subarray(item.field.start, item.field.end));
                                continue;
                            }
                            const info = item.info;
                            let remove;
                            if (isHome) {
                                remove =
                                    HOME_KEEP_GROUPS.indexOf(info.groupId) < 0 ||
                                        (REMOVE_ADVERT_SECTIONS && info.advert);
                            }
                            else {
                                remove =
                                    TARGET_GROUPS.indexOf(info.groupId) >= 0 ||
                                        (REMOVE_ADVERT_SECTIONS && info.advert) ||
                                        TARGET_NAMES.test(decoder.decode(item.section));
                            }
                            if (remove) {
                                stats.removed++;
                                continue;
                            }
                            kept.push(bytes.subarray(item.field.start, item.field.end));
                        }
                        stats.isHome = isHome;
                        return concat(kept);
                    }
                    function cleanPageData(bytes, stats) {
                        const kept = [];
                        for (const field of parseFields(bytes)) {
                            if (field.fieldNo === 2 && field.wireType === 2) {
                                const list = cleanSectionList(payloadOf(bytes, field), stats);
                                kept.push(wrapLengthField(2, list));
                            }
                            else {
                                kept.push(bytes.subarray(field.start, field.end));
                            }
                        }
                        return concat(kept);
                    }
                    function cleanHomeOuter(bytes, stats) {
                        const kept = [];
                        for (const field of parseFields(bytes)) {
                            if (field.fieldNo === 1 && field.wireType === 2) {
                                const pageData = cleanPageData(payloadOf(bytes, field), stats);
                                kept.push(wrapLengthField(1, pageData));
                            }
                            else {
                                kept.push(bytes.subarray(field.start, field.end));
                            }
                        }
                        return concat(kept);
                    }
                    function deepClean(bytes, depth) {
                        const kept = [];
                        let removed = 0;
                        for (const field of parseFields(bytes)) {
                            if (field.wireType !== 2) {
                                kept.push(bytes.subarray(field.start, field.end));
                                continue;
                            }
                            const payload = payloadOf(bytes, field);
                            if (payload.length > 80 && sectionIsTarget(payload)) {
                                removed++;
                                continue;
                            }
                            let sub = 0;
                            let newPayload = payload;
                            if (depth > 0 && payload.length > 80) {
                                const head = payload[0];
                                if (head !== 0x7b && head !== 0x5b && head !== 0x68 && head !== 0x20) {
                                    try {
                                        const result = deepClean(payload, depth - 1);
                                        if (result[1] > 0) {
                                            newPayload = result[0];
                                            sub = result[1];
                                        }
                                    }
                                    catch (error) {
                                        sub = 0;
                                    }
                                }
                            }
                            if (sub > 0) {
                                kept.push(wrapLengthField(field.fieldNo, newPayload));
                                removed += sub;
                            }
                            else {
                                kept.push(bytes.subarray(field.start, field.end));
                            }
                        }
                        return [concat(kept), removed];
                    }
                    function moduleShouldBeRemoved(record) {
                        const text = decoder.decode(record);
                        for (const gid of MY_PAGE_GROUPS) {
                            if (text.indexOf('"groupId":' + gid) >= 0)
                                return true;
                            if (text.indexOf('"groupId": ' + gid) >= 0)
                                return true;
                        }
                        return (text.indexOf("会员卡片") >= 0 ||
                            (text.indexOf("我的页") >= 0 && text.indexOf("腰部") >= 0));
                    }
                    function myPageInner(bytes, stats) {
                        const kept = [];
                        for (const field of parseFields(bytes)) {
                            if (field.fieldNo === 5 && field.wireType === 2) {
                                const record = payloadOf(bytes, field);
                                if (moduleShouldBeRemoved(record)) {
                                    stats.removed++;
                                    continue;
                                }
                            }
                            kept.push(bytes.subarray(field.start, field.end));
                        }
                        return concat(kept);
                    }
                    function cleanMyPageList(bytes, stats) {
                        const kept = [];
                        for (const field of parseFields(bytes)) {
                            if (field.fieldNo === 11 && field.wireType === 2) {
                                const list = myPageInner(payloadOf(bytes, field), stats);
                                kept.push(wrapLengthField(11, list));
                            }
                            else {
                                kept.push(bytes.subarray(field.start, field.end));
                            }
                        }
                        return concat(kept);
                    }
                    function cleanMyPageOuter(bytes, stats) {
                        const kept = [];
                        for (const field of parseFields(bytes)) {
                            if (field.fieldNo === 1 && field.wireType === 2) {
                                const inner = cleanMyPageList(payloadOf(bytes, field), stats);
                                kept.push(wrapLengthField(1, inner));
                            }
                            else {
                                kept.push(bytes.subarray(field.start, field.end));
                            }
                        }
                        return concat(kept);
                    }
                    function isRelevant(bytes) {
                        if (rpid === "1000002" || rpid === "1100001")
                            return true;
                        const text = decoder.decode(bytes);
                        if (TARGET_NAMES.test(text))
                            return true;
                        if (REMOVE_ADVERT_SECTIONS && text.indexOf("ADVERT") >= 0)
                            return true;
                        const ids = TARGET_GROUPS.concat(MY_PAGE_GROUPS);
                        for (const id of ids) {
                            if (text.indexOf(String(id)) >= 0)
                                return true;
                        }
                        return false;
                    }
                    if (EMPTY_PAYLOAD_RESPONSE.indexOf(rpid) >= 0) {
                        try {
                            const stripped = emptyPayload(body);
                            log("emptied payload: " + rpid + " " + body.length + " -> " + stripped.length);
                            $done({ body: stripped });
                        }
                        catch (error) {
                            log("empty payload failed; passthrough: " + error);
                            $done({});
                        }
                    }
                    else if (!isRelevant(body)) {
                        $done({});
                    }
                    else {
                        try {
                            const stats = { total: 0, removed: 0, gids: [], signature: 0, isHome: false };
                            const kept = [];
                            let changed = false;
                            let usedDeep = false;
                            for (const field of parseFields(body)) {
                                if (field.fieldNo === 7 && field.wireType === 2) {
                                    const payload = payloadOf(body, field);
                                    const isMyPage = rpid === "1100001";
                                    let newPayload = isMyPage
                                        ? cleanMyPageOuter(payload, stats)
                                        : cleanHomeOuter(payload, stats);
                                    if (!isMyPage && stats.removed === 0) {
                                        const result = deepClean(payload, 4);
                                        if (result[1] > 0) {
                                            newPayload = result[0];
                                            stats.removed = result[1];
                                            usedDeep = true;
                                        }
                                    }
                                    if (stats.removed > 0) {
                                        kept.push(wrapLengthField(7, newPayload));
                                        changed = true;
                                    }
                                    else {
                                        kept.push(body.subarray(field.start, field.end));
                                    }
                                }
                                else {
                                    kept.push(body.subarray(field.start, field.end));
                                }
                            }
                            if (changed || rpid === "1000002" || rpid === "1100001") {
                                log((rpid === "1100001" ? "my page" : "page " + (rpid || "?")) +
                                    ": sections=" +
                                    stats.total +
                                    (stats.isHome ? " (home)" : "") +
                                    " removed=" +
                                    stats.removed +
                                    (usedDeep ? " (deep)" : "") +
                                    (stats.removed === 0 && stats.gids.length
                                        ? " gids=" + stats.gids.join(",")
                                        : ""));
                            }
                            if (changed) {
                                $done({ body: concat(kept) });
                            }
                            else {
                                $done({});
                            }
                        }
                        catch (error) {
                            log("parse failed; passthrough: " + error);
                            $done({});
                        }
                    }
                }
            }
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request), Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done), Object.prototype.hasOwnProperty.call(__rtScope, "TextDecoder") ? __rtScope["TextDecoder"] : (typeof TextDecoder === 'undefined' ? undefined : TextDecoder));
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
        ;
        const overlay = {
            $request: request, $response: response, $done: done
        };
        overlay.TextDecoder = host.codecs.TextDecoder;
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
