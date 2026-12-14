/* SPDX-License-Identifier: GPL-3.0-only; ScriptHub derivative. */
(function () {
    const __rtHost = { request: typeof $request === 'undefined' ? undefined : $request, response: typeof $response === 'undefined' ? undefined : $response, done: $done, argument: typeof $argument === 'undefined' ? undefined : $argument, global: globalThis };
    if ((__rtHost.response === undefined ? 'request' : 'response') !== "response")
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtConfig = { "apiPlan": { "target": { "responseStatus": "status", "responseTrailers": "trailers", "scriptStartTime": "epoch-seconds", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": false }, "http": { "responseTrailers": "trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "policy", "timeoutMs": 1000, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": false } }, "notification": { "root": "$notification.post", "open": "url", "media": "media-url", "action": "action", "openAction": "open-url", "stringLink": false, "delay": false }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "string" } }, "argumentSchema": { "kind": "object", "enumValues": {}, "fields": { "home_hide_feed": "boolean" } } };
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($argument, $done, $response) {
            (function () {
                'use strict';
                function toBool(v, dflt) {
                    if (v === undefined || v === null)
                        return dflt;
                    if (typeof v === 'boolean')
                        return v;
                    if (typeof v === 'number')
                        return v !== 0;
                    var s = String(v).toLowerCase();
                    if (s === 'true' || s === '1' || s === 'yes' || s === 'on')
                        return true;
                    if (s === 'false' || s === '0' || s === 'no' || s === 'off')
                        return false;
                    return dflt;
                }
                var enabled = true;
                if (typeof $argument !== 'undefined' && $argument !== null) {
                    if (Array.isArray($argument))
                        enabled = toBool($argument[0], true);
                    else if (typeof $argument === 'object')
                        enabled = toBool($argument.home_hide_feed, true);
                    else
                        enabled = toBool($argument, true);
                }
                if (!enabled) {
                    $done({});
                    return;
                }
                console.log("DP_FEED start enabled=" + enabled);
                var BODY_B64 = 'e7nflApdNgDjuSiEyu0/JpedI7bb9PBxbf1hlhnTAazDpq1knFijwl2VDGDlyRNKqysGu98uXeRTGvj+ac76qyWtINDTS8aq' +
                    '4h5lNPrzSs9Q0/fISeJjkDgHdBX9uJ58kWWhBazXiG4VLYV92BxKvZw0zk04J7gNSgq8xtYHI67mwRC8RsdwYSe8yVvfNTYw' +
                    'YZi1Epr3n/Tc36UhaIRqwZmkcEAN0zgXKl+o3YtUlGNk2QR9/0Pu8seJBgjQYwyIwLLzwT+EKOCnSaDBhoVb2wmMjFJVvUO0' +
                    'jB5xbmn2grGpSmkrDATkiAZ6ILi88mnWgtOA1nnYhD8NM1UaBeSD2rcH04IC3gP9SyZGzcXz4P6KSDldWR9yRMeNcTYKejwa' +
                    'G+gToRcU3Wnw9qACnibbVZqN/SFA9B/+GHnPQFgQf8GKtShOADZP0U2CLm6x3X3FPAUR/MxvRfNF0Lo9vP33GyXLZB3gUY3Z' +
                    'iN9aCvd6D+19FktHDkO+4e7f2bypBtmzjYLPSQI+0xzpiegjBk4GGez4ZOZekth1osF17ghDRe/kQDDoi1TxJeSaFThwlLjN' +
                    'CzpO3XFwosbBp//hVNEHbkegkTmPsU15cIrXJFG0DVmr6hZLCHwbjFWNvYshuN2wpnpqi1U0V8hHWBXz6xlZYyllQY94W0Cr' +
                    'VtLBiH0gEJDyVGfUFCPe7jLj/NgX4CNIl+TgLzjjl/4wV6yRY87KRvE60RA9wFpHmO7Nmsc+k3nG1uwMgsEmP8e0P+xBpCSL' +
                    'YVCi/9e6OnEmFvfGKAMX+G/Kt55QxhP5kJJ398Gl/+OMCxjosV+sHe1zAjQ+0WHUaR7wipH004LimA+YSvd7iZkmRrdC/syp' +
                    '/A5xnSAL5iJUDMNt7UQKtFiGjP/0Y9nNk9PKeeIV5jPIKxqvaaK35KcNLZY1RJK21nfpuc3ndYs9MR1rvigaJgiqAehWZOXf' +
                    'ZyBOgp6Dwn1bVmVlTBsKjBMEcADri+vJN7L4bpwt5rKrDLrkMZ7dXUdyEp9N8aREJ6kBxyHvk1pv/D8CoSJdrBV8PaTjpn+D' +
                    'm/HTOGXuLThZ6IFboMWXRXYoUmKp2fgJX/ka6a5TJepjChb1xStcQlowN+7Va3LOGjnWlzNpZsTNFqWli41shJrJHnFguSQa' +
                    'T5pGErfCICb9FjPZaZRBywdS+xxp7XBjlu3CcdXYOIg/csulGNX+xnoIb4zbg9c4bn0Ra8V0QCncXNnJaGwBJy/cAPwBOXjZ' +
                    'LSKeoZIrQ2iFvjVMZ8xJLTLEYbhne4mdYoCEx8oInhRlxli9rAbYZ1Zf9ADztD/9MyqX20k8C5eawGb/kMb//AixhBP1n3mU' +
                    'BlEF0B9hVS4GHV6tykoMHxqXRtu9O3lJvVRcaIGwPr0NSVNgH1HF45mt30NLRA28sYYuYfT/o+BHdBOGnDz4lRAYyri/R0eo' +
                    'K8uDkGmxmOx4l71gOdph/b1JWcQ/NmHasH2AWYEyOZ/k7rugeXrTjei++4QXcxJ6Ja6TUjc9Q93/4Y62jur3otGh/EbzfYt8' +
                    'NwNV3vqXcp7YbdErHwaRpUxO4VKyITDmtTvTsknuJ1o2/bxtwzKRU15Tr5fzS7Au4e/ldMchxZ/P+LdbMoyWvFLSEY2pgqw4' +
                    'KAiP83seZ0upSmD3EjSO4YTK0k/FC1/nOH9LFtNjMu7dNBX5dn6P3on8ocFNiwlSK+l685Rtgmup3/4UKrcf0x4dJPiZkbX5' +
                    'Yfaojd+o4LOZYvLn3eVX707tJ8bza6PpWfPxVZpWXTE=';
                function b64decode(s) {
                    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
                    var out = [], buf = 0, bits = 0;
                    for (var i = 0; i < s.length; i++) {
                        var c = s.charAt(i);
                        if (c === '=')
                            break;
                        var v = chars.indexOf(c);
                        if (v < 0)
                            continue;
                        buf = (buf << 6) | v;
                        bits += 6;
                        if (bits >= 8) {
                            bits -= 8;
                            out.push((buf >> bits) & 0xff);
                        }
                    }
                    return new Uint8Array(out);
                }
                var headers = {};
                var src = ($response && $response.headers) || {};
                Object.keys(src).forEach(function (k) {
                    var lk = k.toLowerCase();
                    if (lk === 'zstd-v' || lk === 'content-length' || lk === 'content-encoding')
                        return;
                    headers[k] = src[k];
                });
                Object.keys(headers).forEach(function (k) {
                    var lk = k.toLowerCase();
                    if (lk === 'pragma-compress' || lk === 'pragma-enc' || lk === 'pragma-ser')
                        delete headers[k];
                });
                headers['pragma-compress'] = 'gzip';
                headers['pragma-enc'] = 'aes';
                headers['pragma-ser'] = 'dpobject';
                console.log("DP_FEED done body=" + b64decode(BODY_B64).length);
                $done({ status: 200, headers: headers, body: b64decode(BODY_B64) });
            })();
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$argument") ? __rtScope["$argument"] : (typeof $argument === 'undefined' ? undefined : $argument), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done), Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response));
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
            if (requestRole && false && originalRequest) {
                if (!own(result, 'scheme'))
                    result.scheme = originalRequest[1].toLowerCase();
                if (!own(result, 'path'))
                    result.path = rawPath(originalRequest);
            }
            ;
            if (requestRole && false && false && !own(result, 'id') && host.request && typeof host.request.sessionIndex === 'string') {
                result.id = host.request.sessionIndex;
            }
            const nativeHeaders = value.headers;
            if (nativeHeaders !== undefined)
                result.headers = headerView(nativeHeaders);
            if (!requestRole)
                trailerView(result, "h2_trailers", "trailers", true);
            if (own(value, "status")) {
                result["status"] = status(value["status"]);
                ;
            }
            const data = binaryBody(value);
            {
                if (data !== undefined && (true)) {
                    const body = bytes(data);
                    result.body =
                        body;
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
                ;
                return finish({ response: out });
            }
            return finish(out);
        }
        ;
        ;
        let argument = host.argument;
        ;
        if (config.argumentSchema && true && typeof argument === 'string')
            argument = JSON.parse(argument);
        const overlay = {
            $response: response, $done: done,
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
