/* SPDX-License-Identifier: GPL-3.0-only; ScriptHub derivative. */
(function () {
    const __rtHost = { request: typeof $request === 'undefined' ? undefined : $request, response: typeof $response === 'undefined' ? undefined : $response, done: $done, store: typeof $persistentStore === 'undefined' ? undefined : $persistentStore, global: globalThis, argument: typeof $argument === 'undefined' ? undefined : $argument };
    if ((__rtHost.response === undefined ? 'request' : 'response') !== "request")
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtConfig = { "apiPlan": { "target": { "responseStatus": "status", "responseTrailers": "trailers", "scriptStartTime": "epoch-seconds", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": false }, "http": { "responseTrailers": "trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "policy", "timeoutMs": 1000, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": false } }, "notification": { "root": "$notification.post", "open": "url", "media": "media-url", "action": "action", "openAction": "open-url", "stringLink": false, "delay": false }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "string" } } };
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
        return (function ($request, $done, $prefs) {
            (() => {
                const CONFIG_KEY = "YouTubeConfig";
                const QUALITY_KEY = "YouTubeQuality";
                function qxRequestBytes() {
                    const input = $request.bodyBytes;
                    if (input instanceof ArrayBuffer)
                        return new Uint8Array(input);
                    if (input instanceof Uint8Array)
                        return input;
                    if (ArrayBuffer.isView(input))
                        return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
                    return null;
                }
                function qxBodyBytes(bytes) {
                    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
                }
                function qxRequestResult(bytes) {
                    return bytes && bytes.length ? { bodyBytes: qxBodyBytes(bytes) } : {};
                }
                function main() {
                    const path = $request.url.split("?")[0], platform = platformKey($request), requestBytes = qxRequestBytes();
                    try {
                        let result = {};
                        if (path.endsWith("/player/ad_break"))
                            result = {};
                        else if (path.endsWith("/log_event"))
                            result = prepareLogEvent($request.headers, platform);
                        else if (path.endsWith("/initplayback") && requestBytes)
                            result = preparePlayback(requestBytes, platform);
                        else if (path.endsWith("/youtubei/v1/player") && readOptions().nativeDownload === true && requestBytes)
                            result = qxRequestResult(prepareOfflineDownload(requestBytes));
                        else if (path.endsWith("/videoplayback")) {
                            const options = readOptions();
                            if (options.autoHd !== false && requestBytes?.length)
                                result = qxRequestResult(forceHighestQuality(requestBytes, $request.url));
                        }
                        $done(result);
                    }
                    catch (error) {
                        console.log("YouTube request: " + error);
                        if (path.endsWith("/initplayback"))
                            clearKeys(platform);
                        $done({});
                    }
                }
                function prepareLogEvent(requestHeaders, platform) {
                    const headers = { ...requestHeaders };
                    if (!readConfig()[platform]?.clientKey)
                        for (const name of Object.keys(headers))
                            if (name.toLowerCase() === "x-youtube-hot-hash-data")
                                delete headers[name];
                    return { headers };
                }
                function preparePlayback(body, platform) {
                    const key = readConfig()[platform]?.encryptKey;
                    const encrypted = body instanceof Uint8Array && bytesField(body, 3);
                    const clientKey = encrypted && bytesField(encrypted, 5);
                    if (key && clientKey && sameBytes(clientKey, decodeBase64(key)))
                        return {};
                    clearKeys(platform);
                    return {};
                }
                function prepareOfflineDownload(body) {
                    if (!(body instanceof Uint8Array) || !body.length)
                        return;
                    const fields = wireFields(body), offline = fields.filter((field) => field.no === 8), params = fields.filter((field) => field.no === 12), video = fields.filter((field) => field.no === 2);
                    if (offline.length !== 1 ||
                        offline[0].wire !== 0 ||
                        offline[0].data.length !== 1 ||
                        offline[0].data[0] !== 1 ||
                        video.length !== 1 ||
                        video[0].wire !== 2 ||
                        video[0].data.length !== 11 ||
                        !/^[A-Za-z0-9_-]{11}$/.test(String.fromCharCode.apply(null, video[0].data)) ||
                        params.length > 1 ||
                        (params.length === 1 && (params[0].wire !== 2 || params[0].data.length !== 0)))
                        return;
                    return concatBytes(fields.map((field) => field === offline[0] ? concatBytes([varint(64), varint(0)]) : field.raw));
                }
                function setQuality(bytes, quality) {
                    const values = new Map(quality
                        ? [
                            [13, 0],
                            [14, 2],
                            [16, quality.height],
                            [21, quality.height],
                            [26, 3],
                            [30, 0]
                        ]
                        : [
                            [16, 4320],
                            [26, 1]
                        ]), seen = new Set(), chunks = [];
                    for (const field of wireFields(bytes)) {
                        if (field.wire === 0 && values.has(field.no)) {
                            chunks.push(varint(field.no * 8), varint(values.get(field.no)));
                            seen.add(field.no);
                        }
                        else
                            chunks.push(field.raw);
                    }
                    for (const [no, value] of values)
                        if (!seen.has(no))
                            chunks.push(varint(no * 8), varint(value));
                    return concatBytes(chunks);
                }
                function selectQuality(fields, url) {
                    try {
                        const match = /[?&]id=([^&]+)/.exec(url);
                        if (!match)
                            return;
                        const quality = readConfig(QUALITY_KEY)?.[decodeURIComponent(match[1])];
                        if (!Number.isInteger(quality?.height) ||
                            quality.height <= 0 ||
                            quality.height > 0x7fffffff ||
                            !Array.isArray(quality.itags))
                            return;
                        const config = fields.find((field) => field.no === 5 && field.wire === 2);
                        const signed = config && bytesField(config.data, 1);
                        if (!signed)
                            return;
                        const formats = wireFields(signed)
                            .filter((field) => {
                            if (field.no !== 6 || field.wire !== 2)
                                return false;
                            const itag = wireFields(field.data).find((field) => field.no === 1 && field.wire === 0);
                            if (!itag)
                                return false;
                            let value = 0, scale = 1;
                            for (const byte of itag.data) {
                                value += (byte & 127) * scale;
                                scale *= 128;
                            }
                            return quality.itags.includes(value);
                        })
                            .map((field) => field.data);
                        return formats.length ? { height: quality.height, formats } : undefined;
                    }
                    catch {
                        return undefined;
                    }
                }
                function forceHighestQuality(bytes, url) {
                    const fields = wireFields(bytes), quality = selectQuality(fields, url);
                    const chunks = [];
                    let found = false;
                    for (const field of fields) {
                        if (field.no === 1 && field.wire === 2) {
                            const state = setQuality(field.data, quality);
                            chunks.push(varint(10), varint(state.length), state);
                            found = true;
                        }
                        else if (quality && field.no === 17 && field.wire === 2) {
                            continue;
                        }
                        else
                            chunks.push(field.raw);
                    }
                    if (!found) {
                        const state = setQuality(new Uint8Array(), quality);
                        chunks.push(varint(10), varint(state.length), state);
                    }
                    if (quality)
                        for (const format of quality.formats)
                            chunks.push(varint(17 * 8 + 2), varint(format.length), format);
                    return concatBytes(chunks);
                }
                function readOptions(defaults = {}) {
                    return {
                        ...defaults,
                        autoHd: true,
                        nativeDownload: true
                    };
                }
                function parseArguments() {
                    return {};
                }
                function coerceValues(values) {
                    return values;
                }
                function platformKey(request) {
                    return Object.entries(request.headers ?? {}).some(([name, value]) => name.toLowerCase() === "user-agent" && /music/i.test(value))
                        ? "youtubeMusic"
                        : "youtube";
                }
                function readConfig(key = CONFIG_KEY) {
                    try {
                        return JSON.parse($prefs.valueForKey(key) || "{}");
                    }
                    catch {
                        return {};
                    }
                }
                function writeConfig(config) {
                    $prefs.setValueForKey(JSON.stringify(config), CONFIG_KEY);
                }
                function clearKeys(platform) {
                    const config = readConfig();
                    if (config[platform]) {
                        delete config[platform];
                        writeConfig(config);
                    }
                }
                function bytesField(bytes, number) {
                    return wireFields(bytes).find((field) => field.no === number && field.wire === 2)?.data;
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
                        bytes.push(value % 128 | (value > 127 ? 128 : 0));
                        value = Math.floor(value / 128);
                    } while (value);
                    return new Uint8Array(bytes);
                }
                function wireFields(bytes) {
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
                        fields.push({
                            no,
                            wire,
                            data: bytes.subarray(payloadStart, offset),
                            raw: bytes.subarray(start, offset)
                        });
                    }
                    return fields;
                }
                function decodeBase64(value) {
                    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
                    let buffer = 0, bits = 0;
                    const output = [];
                    for (const character of value.replace(/-/g, "+").replace(/_/g, "/")) {
                        if (/\s|=/.test(character))
                            continue;
                        const index = alphabet.indexOf(character);
                        if (index < 0)
                            throw new Error("Invalid base64 key");
                        buffer = (buffer << 6) | index;
                        bits += 6;
                        if (bits >= 8) {
                            bits -= 8;
                            output.push((buffer >>> bits) & 255);
                        }
                    }
                    return new Uint8Array(output);
                }
                main();
            })();
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done), Object.prototype.hasOwnProperty.call(__rtScope, "$prefs") ? __rtScope["$prefs"] : (typeof $prefs === 'undefined' ? undefined : $prefs));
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
                trailerView(result, null, "trailers", false);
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
            if (!synthetic && true && true && own(out, 'path')) {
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
                ;
                if (own(out, 'h2_trailers') && false && false && true && !synthetic)
                    out.trailers = out.h2_trailers;
                for (const key of ['h2_trailers', 'node', 'policy'])
                    delete out[key];
                if (own(out, 'trailers')) {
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
            if (['task', 'network', 'generic'].includes("request"))
                return finish(value ?? {});
            if (value === undefined || value === null)
                return finish({});
            if (value === response || value === request) {
                const out = {};
                for (const k of ['url', 'headers', 'body', 'bodyBytes', 'h2_trailers', ...([]), ...(['path']), "statusCode"])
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
                ;
                return finish({ response: out });
            }
            return finish(out);
        }
        const nativeStore = host.store;
        const storageKey = key => {
            if (key === undefined) {
                const name = "yt-auto-request.js";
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
        const overlay = {
            $request: request, $done: done,
            $prefs: prefs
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
