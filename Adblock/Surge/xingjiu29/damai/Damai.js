/* SPDX-License-Identifier: GPL-3.0-only; ScriptHub derivative. */
(function () {
    const __rtHost = { request: typeof $request === 'undefined' ? undefined : $request, response: typeof $response === 'undefined' ? undefined : $response, done: $done, argument: typeof $argument === 'undefined' ? undefined : $argument, global: globalThis };
    if ((__rtHost.response === undefined ? 'request' : 'response') !== "response")
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtConfig = { "apiPlan": { "target": { "responseStatus": "status", "responseTrailers": "trailers", "scriptStartTime": "epoch-seconds", "binaryField": "body", "store": { "style": "store", "read": "read", "write": "write", "remove": null, "undefinedDeletes": false }, "http": { "responseTrailers": "trailers", "style": "callback", "root": "$httpClient", "optionsRoot": null, "redirect": "auto-redirect", "cookie": "auto-cookie", "tls": "insecure", "policy": "policy", "timeoutMs": 1000, "directPolicy": "DIRECT", "defaults": { "redirect": true, "cookie": true, "tls": false } }, "notification": { "root": "$notification.post", "open": "url", "media": "media-url", "action": "action", "openAction": "open-url", "stringLink": false, "delay": false }, "completion": { "statusEncoding": "number", "synthetic": "response" }, "argument": "string" } }, "argumentSchema": { "kind": "object", "enumValues": {}, "fields": { "hide_home_hotitem": "boolean", "hide_home_hotshow": "boolean", "hide_home_movie_coming": "boolean" } } };
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($response, $done, $request, $argument) {
            (function () {
                const isRequestPhase = typeof $response === "undefined" || !$response;
                if (isRequestPhase) {
                    $done({});
                    return;
                }
                if (!$response.body) {
                    $done({});
                    return;
                }
                let root;
                try {
                    root = JSON.parse($response.body);
                }
                catch (e) {
                    $done({});
                    return;
                }
                const url = ($request && $request.url) ? $request.url : "";
                const data = root && root.data;
                let changed = false;
                const ARG_KEYS = ["hide_home_hotitem", "hide_home_hotshow", "hide_home_movie_coming"];
                function toBool(v, def) {
                    if (v === undefined || v === null || v === "")
                        return def;
                    if (typeof v === "boolean")
                        return v;
                    const s = String(v).toLowerCase().trim();
                    return s === "true" || s === "1" || s === "yes" || s === "on";
                }
                function parseArgs() {
                    const cfg = {};
                    for (let i = 0; i < ARG_KEYS.length; i++)
                        cfg[ARG_KEYS[i]] = true;
                    if (typeof $argument === "undefined" || $argument === null)
                        return cfg;
                    if (Array.isArray($argument)) {
                        for (let i = 0; i < ARG_KEYS.length && i < $argument.length; i++) {
                            cfg[ARG_KEYS[i]] = toBool($argument[i], true);
                        }
                        return cfg;
                    }
                    if (typeof $argument === "object") {
                        for (let i = 0; i < ARG_KEYS.length; i++) {
                            const k = ARG_KEYS[i];
                            if (k in $argument)
                                cfg[k] = toBool($argument[k], true);
                        }
                        return cfg;
                    }
                    if (typeof $argument === "string") {
                        const t = $argument.trim();
                        if (t.charAt(0) === "[" && t.charAt(t.length - 1) === "]") {
                            const parts = t.slice(1, -1).split(",");
                            for (let i = 0; i < ARG_KEYS.length && i < parts.length; i++) {
                                cfg[ARG_KEYS[i]] = toBool(parts[i].trim().replace(/^["']|["']$/g, ""), true);
                            }
                            return cfg;
                        }
                        if (t.indexOf("=") >= 0) {
                            const pairs = t.split("&");
                            for (let i = 0; i < pairs.length; i++) {
                                const idx = pairs[i].indexOf("=");
                                if (idx > 0) {
                                    const k = decodeURIComponent(pairs[i].slice(0, idx).trim());
                                    const v = decodeURIComponent(pairs[i].slice(idx + 1).trim());
                                    if (k in cfg)
                                        cfg[k] = toBool(v, true);
                                }
                            }
                        }
                    }
                    return cfg;
                }
                const CFG = parseArgs();
                function dropArray(obj, key) {
                    if (obj && Array.isArray(obj[key]) && obj[key].length > 0) {
                        obj[key] = [];
                        changed = true;
                    }
                }
                if (url.indexOf("mtop.damai.wireless.home.welcome") >= 0) {
                    if (data && data.adList) {
                        delete data.adList;
                        changed = true;
                    }
                }
                if (url.indexOf("mtop.damai.mec.popup.get") >= 0) {
                    if (data && data.show) {
                        delete data.show;
                        changed = true;
                    }
                }
                if (url.indexOf("mtop.alibaba.emas.publish.update.get") >= 0) {
                    let isDamai = false;
                    if (data && Array.isArray(data.updateInfo)) {
                        for (let i = 0; i < data.updateInfo.length; i++) {
                            const it = data.updateInfo[i] || {};
                            if (String(it.applicationId) === "60529" || String(it.productId) === "133") {
                                isDamai = true;
                                break;
                            }
                        }
                    }
                    if (isDamai) {
                        if (data.hasUpdate !== false) {
                            data.hasUpdate = false;
                            changed = true;
                        }
                        if (data.updateInfo) {
                            delete data.updateInfo;
                            changed = true;
                        }
                    }
                }
                if (url.indexOf("mtop.damai.wireless.user.my.content.get") >= 0) {
                    if (data) {
                        if (data.banner) {
                            delete data.banner;
                            changed = true;
                        }
                        if (data.performFilmVip) {
                            delete data.performFilmVip;
                            changed = true;
                        }
                    }
                }
                if (url.indexOf("mtop.damai.wireless.mypage.feed") >= 0) {
                    if (data) {
                        if (data.feedCard) {
                            delete data.feedCard;
                            changed = true;
                        }
                        if (data.hasNext !== false) {
                            data.hasNext = false;
                            changed = true;
                        }
                    }
                }
                if (url.indexOf("mtop.damai.wireless.content.my.list") >= 0) {
                    if (data && data.card) {
                        delete data.card;
                        changed = true;
                    }
                }
                if (url.indexOf("mtop.damai.search.pioneer.page.get") >= 0) {
                    if (data) {
                        if (data.mightLike) {
                            delete data.mightLike;
                            changed = true;
                        }
                        if (data.rankInfo) {
                            delete data.rankInfo;
                            changed = true;
                        }
                    }
                }
                if (url.indexOf("mtop.damai.search.tips.get") >= 0) {
                    if (data && data.result) {
                        delete data.result;
                        changed = true;
                    }
                }
                if (url.indexOf("mtop.damai.wireless.ai.pageconfig") >= 0) {
                    if (data) {
                        if (data.enable !== "false") {
                            data.enable = "false";
                            changed = true;
                        }
                        if (data.aiLottieUrl) {
                            delete data.aiLottieUrl;
                            changed = true;
                        }
                    }
                }
                if (url.indexOf("mtop.damai.mec.aristotle.get") >= 0) {
                    const pageData = data && data.data;
                    if (pageData && pageData.top && typeof pageData.top === "object") {
                        if (pageData.top.aiUrl) {
                            delete pageData.top.aiUrl;
                            changed = true;
                        }
                        if (pageData.top.aiLottieUrl) {
                            delete pageData.top.aiLottieUrl;
                            changed = true;
                        }
                        if (pageData.top.aiLottieAmbientUrl) {
                            delete pageData.top.aiLottieAmbientUrl;
                            changed = true;
                        }
                        if (Array.isArray(pageData.top.keywords)) {
                            delete pageData.top.keywords;
                            changed = true;
                        }
                    }
                    const BLACK = {
                        dm_pioneer_home_pf_broadcast_with_wantcount: 1,
                        dm_pioneer_function_area_with_city_rank: 1,
                        dm_home_supper_banner: 1,
                        dm_pioneer_home_feed: 1,
                        dm_channel_member_profit: 1,
                        dm_channel_commom_banner: 1,
                        dm_pioneer_category_task: 1,
                        dm_pioneer_banner_card: 1,
                        dm_pier_movie_marketing_card: 1,
                        dm_pier_movie_recommend_card: 1,
                        dm_pier_movie_preview: 1,
                        dm_pier_movie_feed: 1,
                        dm_artiste_feed: 1
                    };
                    if (CFG.hide_home_hotitem)
                        BLACK.pioneer_home_hotitem_v2 = 1;
                    if (CFG.hide_home_hotshow) {
                        BLACK.pioneer_home_hotshow_v2 = 1;
                        BLACK.dm_hkmo_hot_movie = 1;
                    }
                    if (CFG.hide_home_movie_coming)
                        BLACK.dm_pier_movie_recommmend_show = 1;
                    function prune(list) {
                        const out = [];
                        for (let i = 0; i < (list || []).length; i++) {
                            const node = list[i];
                            if (!node || typeof node !== "object") {
                                out.push(node);
                                continue;
                            }
                            const comp = node.data && node.data.componentId;
                            if (comp && BLACK[comp]) {
                                changed = true;
                                continue;
                            }
                            if (Array.isArray(node.nodes)) {
                                node.nodes = prune(node.nodes);
                                if (node.nodes.length === 0 && !(node.data && node.data.componentId)) {
                                    changed = true;
                                    continue;
                                }
                            }
                            out.push(node);
                        }
                        return out;
                    }
                    if (data && Array.isArray(data.nodes)) {
                        data.nodes = prune(data.nodes);
                    }
                }
                if (url.indexOf("mtop.film.") >= 0) {
                    if (data && typeof data === "object") {
                        dropArray(data, "adList");
                        dropArray(data, "advList");
                        dropArray(data, "preloadAdvList");
                    }
                }
                $done(changed ? { body: JSON.stringify(root) } : {});
            })();
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done), Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request), Object.prototype.hasOwnProperty.call(__rtScope, "$argument") ? __rtScope["$argument"] : (typeof $argument === 'undefined' ? undefined : $argument));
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
        if (config.argumentSchema && true && typeof argument === 'string')
            argument = JSON.parse(argument);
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
