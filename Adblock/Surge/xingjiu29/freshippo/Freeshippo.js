/* SPDX-License-Identifier: GPL-3.0-only; ScriptHub derivative. */
(function () {
    const __rtHost = { request: typeof $request === 'undefined' ? undefined : $request, response: typeof $response === 'undefined' ? undefined : $response, done: $done, argument: typeof $argument === 'undefined' ? undefined : $argument, global: globalThis };
    if ((__rtHost.response === undefined ? 'request' : 'response') !== "response")
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtConfig = { "apiPlan": { "target": { "responseStatus": "status", "responseTrailers": "trailers", "scriptStartTime": "epoch-seconds", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": false }, "http": { "responseTrailers": "trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "policy", "timeoutMs": 1000, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": false } }, "notification": { "root": "$notification.post", "open": "url", "media": "media-url", "action": "action", "openAction": "open-url", "stringLink": false, "delay": false }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "string" } } };
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($request, $response, $argument, $done) {
            var url = $request.url;
            var body = $response.body || "";
            var text = typeof body === "string" ? body : "";
            function toBool(v, def) {
                if (v === undefined || v === null || v === "")
                    return def;
                if (typeof v === "boolean")
                    return v;
                var s = String(v).toLowerCase().trim();
                return s === "true" || s === "1" || s === "yes" || s === "on";
            }
            function getArg(name, def) {
                try {
                    if (typeof $argument === "undefined" || $argument === null)
                        return def;
                    if (Array.isArray($argument)) {
                        for (var i = 0; i < $argument.length; i++) {
                            var item = $argument[i];
                            if (item && typeof item === "object" && name in item) {
                                return toBool(item[name], def);
                            }
                            if (typeof item === "string") {
                                var am = item.match(new RegExp('"' + name + '"\\s*:\\s*"?([^",}]+)"?'));
                                if (am)
                                    return toBool(am[1], def);
                            }
                        }
                        return def;
                    }
                    if (typeof $argument === "object" && name in $argument) {
                        return toBool($argument[name], def);
                    }
                    if (typeof $argument === "string") {
                        var m = $argument.match(new RegExp('"' + name + '"\\s*:\\s*"?([^",}]+)"?'));
                        if (m)
                            return toBool(m[1], def);
                    }
                }
                catch (e) { }
                return def;
            }
            var hideMemberCard = getArg("mine_hide_member_card", true);
            var hideToolbar = getArg("mine_hide_toolbar", true);
            var j;
            try {
                j = JSON.parse(text);
            }
            catch (e) {
                $done({});
                throw new Error("parse");
            }
            var BLOCK_TITLES = [
                "新人商品2023",
                "新人三单券2023",
                "搜索底纹",
                "文字搜索发现",
                "搜索热榜",
                "互动专区1",
                "三排圈",
                "一拖四",
                "广告",
                "推广"
            ];
            if (hideMemberCard)
                BLOCK_TITLES.push("会员中心入口");
            if (hideToolbar)
                BLOCK_TITLES.push("常用工具栏");
            var BLOCK_INNER = ["双12", "今日疯抢", "轻松下厨房"];
            var SPLASH_BIZ = ["poweron_ad", "powerOnAd", "startup", "explosion_screen"];
            var AD_FEED_TYPES = ["3"];
            var removed = 0;
            var handled = false;
            function matchAny(t, list) {
                if (typeof t !== "string")
                    return false;
                for (var i = 0; i < list.length; i++) {
                    if (t.indexOf(list[i]) >= 0)
                        return true;
                }
                return false;
            }
            function isAdFeedScene(sc) {
                try {
                    var cs = sc.content;
                    if (!Array.isArray(cs))
                        return false;
                    for (var i = 0; i < cs.length; i++) {
                        var t = String(cs[i].feedStreamType || "");
                        if (matchAny(t, AD_FEED_TYPES))
                            return true;
                    }
                }
                catch (e) { }
                return false;
            }
            function innerHit(o) {
                try {
                    var s = JSON.stringify(o);
                    if (s.length > 60000)
                        return false;
                    return matchAny(s, BLOCK_INNER);
                }
                catch (e) { }
                return false;
            }
            function dropFromArray(arr) {
                var n = 0;
                for (var i = arr.length - 1; i >= 0; i--) {
                    var el = arr[i];
                    if (!el || typeof el !== "object")
                        continue;
                    if (matchAny(el.title, BLOCK_TITLES) || (el.title && matchAny(String(el.title), BLOCK_INNER))) {
                        arr.splice(i, 1);
                        n++;
                        continue;
                    }
                    if (el.bizCode === "bottom_feed_stream" && isAdFeedScene(el)) {
                        arr.splice(i, 1);
                        n++;
                        continue;
                    }
                    if (Array.isArray(el.subScenes)) {
                        for (var k = el.subScenes.length - 1; k >= 0; k--) {
                            if (innerHit(el.subScenes[k])) {
                                el.subScenes.splice(k, 1);
                                n++;
                            }
                        }
                    }
                }
                return n;
            }
            if (url.indexOf("querysinglepage") >= 0) {
                var scenes = (j.data || {}).scenes;
                if (Array.isArray(scenes)) {
                    for (var s = scenes.length - 1; s >= 0; s--) {
                        var code = "";
                        try {
                            code = String(scenes[s].bizCode || "");
                        }
                        catch (e) { }
                        if (matchAny(code, SPLASH_BIZ)) {
                            scenes.splice(s, 1);
                            removed++;
                        }
                    }
                }
                handled = true;
                console.log("HEMA_SPLASH removed=" + removed);
            }
            if (!handled && url.indexOf("querytabfeedstream") >= 0) {
                var pageName = "";
                try {
                    pageName = String((j.data || {}).pageName || "");
                }
                catch (e) { }
                if ((pageName.indexOf("购物车") >= 0 || pageName.indexOf("我的") >= 0) && Array.isArray((j.data || {}).scenes)) {
                    removed = j.data.scenes.length;
                    j.data.scenes = [];
                    handled = true;
                    console.log("HEMA_FEED cleared=" + pageName + "|" + removed);
                }
            }
            if (!handled && url.indexOf("querynoshopbanner") >= 0) {
                try {
                    if (j.data && j.data.model && Array.isArray(j.data.model.banners)) {
                        removed = j.data.model.banners.length;
                        j.data.model.banners = [];
                        j.data.empty = "true";
                        j.data.successAndHasData = "false";
                    }
                }
                catch (e) { }
                handled = true;
                console.log("HEMA_NOSHOP removed=" + removed);
            }
            if (!handled && url.indexOf("querychannelfeedstream") >= 0) {
                try {
                    if (j.data && Array.isArray(j.data.scenes)) {
                        removed = j.data.scenes.length;
                        j.data.scenes = [];
                    }
                }
                catch (e) { }
                handled = true;
                console.log("HEMA_CHANNEL_FEED cleared=" + removed);
            }
            if (!handled) {
                (function walk(o, depth) {
                    if (!o || typeof o !== "object" || depth > 10)
                        return;
                    if (Array.isArray(o)) {
                        removed += dropFromArray(o);
                        for (var i = 0; i < o.length; i++)
                            walk(o[i], depth + 1);
                        return;
                    }
                    for (var key in o)
                        walk(o[key], depth + 1);
                })(j, 0);
                console.log("HEMA_REMOVE removed=" + removed + " url=" + url.slice(0, 50));
            }
            $done({ body: JSON.stringify(j) });
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request), Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response), Object.prototype.hasOwnProperty.call(__rtScope, "$argument") ? __rtScope["$argument"] : (typeof $argument === 'undefined' ? undefined : $argument), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done));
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
                if (data !== undefined && (typeof result.body !== 'string')) {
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
        ;
        const overlay = {
            $request: request, $response: response, $done: done,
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
