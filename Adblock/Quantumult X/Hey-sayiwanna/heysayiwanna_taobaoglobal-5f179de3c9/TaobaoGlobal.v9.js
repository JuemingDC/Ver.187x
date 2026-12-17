/* SPDX-License-Identifier: GPL-3.0-only; ScriptHub derivative. */
(function () {
    const __rtTarget = "qx";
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
        })((undefined), { TextDecoder: typeof TextDecoder === 'undefined' ? undefined : TextDecoder }), response: typeof $response === 'undefined' ? undefined : $response, done: $done, prefs: typeof $prefs === 'undefined' ? undefined : $prefs, environment: typeof $environment === 'undefined' ? undefined : $environment, global: globalThis };
    const __rtContexts = { "request": { "qx": { "apiPlan": { "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" } }, "phase": "request", "responseBody": false, "name": "TaobaoGlobal.v9.js" } }, "response": { "qx": { "apiPlan": { "target": { "responseStatus": "statusCode", "responseTrailers": null, "scriptStartTime": "absent", "binaryField": "bodyBytes", "store": { "style": "prefs", "read": "valueForKey", "write": "setValueForKey", "remove": "removeValueForKey", "undefinedDeletes": false }, "http": { "responseTrailers": null, "style": "promise", "root": "$task.fetch", "optionsRoot": "opts", "redirect": "redirection", "cookie": "auto-cookie", "tls": "skip-cert-verify", "policy": "policy", "timeoutMs": null, "directPolicy": "direct", "defaults": { "redirect": true, "cookie": false, "tls": false } }, "notification": { "root": "$notify", "open": "open-url", "media": "media-url", "action": null, "openAction": null, "stringLink": false, "delay": false }, "completion": { "statusEncoding": "line", "synthetic": "flat" }, "argument": "absent" } }, "phase": "response", "responseBody": true, "name": "淘宝Global首页与设置入口" } } }, __rtConfig = __rtContexts[__rtHost.response === undefined ? 'request' : 'response']?.[__rtTarget];
    if (!__rtConfig)
        throw new Error('Unregistered HTTP source/target declaration');
    const __rtRunSource = (0, function (__rtScope) {
        return (function ($request, $persistentStore, $done, $response) {
            function heyGlobal() {
                const url = (typeof $request !== "undefined" && $request && $request.url) || "";
                const SET_KEY = "TaobaoGlobal_settings", POOL_KEY = "TaobaoGlobal_icon_pool", TAB_POOL_KEY = "TaobaoGlobal_tab_pool", MTB_POOL_KEY = "TaobaoGlobal_mtb_pool";
                const ADSET = "去广告设置", ADSET_ICON = "https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/TaobaoGlobal/adset.png";
                const PAGE = "https://guide-acs.m.taobao.com/heyglobal/settings";
                const rStore = (k) => { try {
                    return $persistentStore.read(k);
                }
                catch (_) {
                    return null;
                } };
                const wStore = (v, k) => { try {
                    return $persistentStore.write(v, k);
                }
                catch (_) {
                    return false;
                } };
                const echo = (status, type, body) => $done({ response: { status, headers: { "Content-Type": type, "Cache-Control": "no-store" }, body } });
                const OK = ["SUCCESS::调用成功"];
                const DEF = { tab_mode: "all", tab_list: [], banner: false, box: false, icon_mode: "all", icon_list: [], mtb_mode: "all", mtb_list: [], cart_coupon: true, hotsearch: true };
                function getCfg() {
                    const c = JSON.parse(JSON.stringify(DEF));
                    try {
                        const s = JSON.parse(rStore(SET_KEY) || "null");
                        if (s && typeof s === "object") {
                            for (const k of ["banner", "box", "cart_coupon", "hotsearch"])
                                if (typeof s[k] === "boolean")
                                    c[k] = s[k];
                            if (s.mtb_mode === "custom" || s.mtb_mode === "none")
                                c.mtb_mode = s.mtb_mode;
                            if (Array.isArray(s.mtb_list))
                                c.mtb_list = s.mtb_list.map((x) => String(x || "").trim()).filter(Boolean).slice(0, 30);
                            if (c.mtb_mode === "custom" && !c.mtb_list.length)
                                c.mtb_mode = "none";
                            if (s.tab_mode === "custom")
                                c.tab_mode = "custom";
                            if (Array.isArray(s.tab_list))
                                c.tab_list = s.tab_list.map((x) => String(x || "").trim()).filter((x) => x && x !== "推荐").slice(0, 30);
                            if (s.icon_mode === "custom" || s.icon_mode === "none")
                                c.icon_mode = s.icon_mode;
                            if (Array.isArray(s.icon_list))
                                c.icon_list = s.icon_list.map((x) => String(x || "").trim()).filter(Boolean).slice(0, 30);
                            if (c.icon_mode === "custom" && !c.icon_list.length)
                                c.icon_mode = "none";
                        }
                    }
                    catch (_) { }
                    return c;
                }
                if (typeof $response === "undefined") {
                    if (url.indexOf("/heyglobal/") >= 0)
                        return settingsPage();
                    let reqText = url;
                    try {
                        reqText += " " + decodeURIComponent(String(($request && $request.body) || "").replace(/\+/g, " "));
                    }
                    catch (_) {
                        reqText += " " + String(($request && $request.body) || "");
                    }
                    if (/mtop\.alsc\.upp\.tbet\.floatrodassetquery/.test(url)) {
                        const qh = ($request && $request.headers) || {};
                        let isTB = reqText.indexOf("TAOBAO_WAIMAI") >= 0;
                        for (const hk of Object.keys(qh))
                            if (/^x-appkey$/i.test(hk) && String(qh[hk]).trim() === "21380790")
                                isTB = true;
                        if (!isTB)
                            return $done({});
                        return echo(200, "application/json;charset=UTF-8", JSON.stringify({
                            api: "mtop.alsc.upp.tbet.floatrodassetquery",
                            data: { canRetry: false, resultObj: { consumeRightSendDTOS: [], downUnifiedResults: [], upUnifiedResults: [], rightSendDTOS: [], timeOutFreeOrderRightSendDTOS: [], extInfo: {}, status: "SUCCESS" }, systemTimestamp: Date.now() },
                            ret: OK, v: "1.0"
                        }));
                    }
                    if (/mtop\.ovs\.compass\.cn\.page\.ultron\.get/.test(url) && reqText.indexOf("mtbSecScreen") >= 0) {
                        return echo(200, "application/json;charset=UTF-8", JSON.stringify({
                            api: "mtop.ovs.compass.cn.page.ultron.get",
                            data: {
                                container: { data: [] },
                                data: { htaofeeds: { type: "dinamicx$mtb_ovs_feeds_container", fields: { ultronSubCardVOS: [] } } },
                                endpoint: { osVersion: "iphone", page: "517209", protocolVersion: "3.0", ultronage: "true" },
                                global: { echo: { end: "true", pageNo: "1", itemLastCount: "0", pageTotal: "0" }, aurora: "true" },
                                hierarchy: { root: "body_1", structure: { mytbExtendBlock_10001: [] } },
                                linkage: { common: { compress: "false" } },
                                reload: "true"
                            },
                            ret: OK, v: "1.0"
                        }));
                    }
                    const rcm = /mtop\.taobao\.wireless\.home\.awesome\.recommend/.test(url) && reqText.match(/recommend_(?:cart|orderlist)\w*/);
                    if (rcm) {
                        const cid = rcm[0], ct = {};
                        ct[cid] = {
                            base: {
                                clientCache: {}, containerDataType: cid + "_base", containerId: cid,
                                dataChange: true, dataType: "base", expTimeInterval: 3600000,
                                ext: { starkErrorMsg: "no_error", pageSceneCode: "stark_s_" + cid, isStark: true },
                                extSections: {}, globalExt: {}, homePagePopDatas: [], insertSections: [], newfacePage0TimeOut: false,
                                pageParams: { itemLastCount: 0, pageTotal: 0, isLastPage: "y", pageNum: 0 },
                                passParams: {}, rangerParams: {}, sections: [], starkTracks: {}, stayTimeParams: {}, success: true
                            }
                        };
                        return echo(200, "application/json;charset=UTF-8", JSON.stringify({
                            api: "mtop.taobao.wireless.home.awesome.recommend",
                            data: {
                                containers: ct,
                                currentPageParams: {}, currentUTParams: {}, ext: {}, globalUTParams: {}
                            },
                            ret: OK, v: "1.0"
                        }));
                    }
                    return $done({});
                }
                const body = $response && $response.body;
                if (!body || typeof body !== "string")
                    return $done({});
                if (/mtop\.taobao\.mclaren\.menue\.get/.test(url)) {
                    let obj;
                    try {
                        obj = JSON.parse(body);
                    }
                    catch (_) {
                        return $done({});
                    }
                    const items = obj && obj.data && obj.data.settingItems;
                    if (!Array.isArray(items) || items.some((g) => g && Array.isArray(g.items) && g.items.some((it) => it && it.key === "hey_global")))
                        return $done({});
                    items.unshift({
                        groupTitle: "去广告",
                        items: [{
                                key: "hey_global", style: "linkStyle", title: "去广告设置",
                                subTitle: "首页、购物车、我的淘宝，也能跳到淘宝闪购的设置",
                                showRedPoint: "false", linkStyle: { url: PAGE }
                            }]
                    });
                    return $done({ body: JSON.stringify(obj) });
                }
                if (/mtop\.taobao\.reborn\.mclaren(?:\.pageback)?\//.test(url)) {
                    let obj;
                    try {
                        obj = JSON.parse(body);
                    }
                    catch (_) {
                        return $done({});
                    }
                    const d = obj && obj.data;
                    const dm = d && (d.hierarchy || d.container) ? d.data : d;
                    if (!dm || typeof dm !== "object")
                        return $done({});
                    const cfg = getCfg(), drop = [];
                    let ch = 0;
                    for (const k of Object.keys(dm)) {
                        if (!dm[k] || typeof dm[k] !== "object")
                            continue;
                        const tag = String(dm[k].tag || k.replace(/_\d+$/, ""));
                        if (/^(?:promotionCardModule|newBannerModule)/.test(tag))
                            drop.push(k);
                        else if (/^appModule/.test(tag) && dm[k] && dm[k].fields && Array.isArray(dm[k].fields.list)) {
                            if (cfg.mtb_mode === "none") {
                                drop.push(k);
                                continue;
                            }
                            const am = dm[k], ev = am.events && typeof am.events === "object" ? am.events : (am.events = {});
                            const items = am.fields.list.map((g) => (g && g["0"]) || null).filter((x) => x && typeof x === "object");
                            const tOf = (it) => String(it.title || "").trim();
                            try {
                                const pool = JSON.parse(rStore(MTB_POOL_KEY) || "[]"), seen = Array.isArray(pool) ? pool.slice() : [];
                                let dirty = false;
                                for (const it of items) {
                                    const t = tOf(it);
                                    if (t && t !== ADSET && seen.indexOf(t) < 0) {
                                        seen.push(t);
                                        dirty = true;
                                    }
                                }
                                if (dirty)
                                    wStore(JSON.stringify(seen.slice(-40)), MTB_POOL_KEY);
                            }
                            catch (_) { }
                            const mine = { eventCode: "heyAdSet_0", spm: "a2141.7631743.999.99", bizCode: "heyAdSet", icon: ADSET_ICON, title: ADSET, url: PAGE, utParam: {} };
                            const mineEv = [{ tag: "openUrl", type: "openUrl", fields: { pageType: "H5", method: "GET", url: PAGE } }];
                            const evOf = new Map();
                            for (const it of items) {
                                const c = it.eventCode;
                                if (c && Array.isArray(ev[c]))
                                    evOf.set(it, ev[c]);
                            }
                            const base = items.filter((it) => it.bizCode !== "heyAdSet");
                            let keep;
                            if (cfg.mtb_mode === "custom") {
                                keep = [];
                                for (const name of cfg.mtb_list) {
                                    const hit = name === ADSET ? mine : base.find((it) => tOf(it) === name);
                                    if (hit && keep.indexOf(hit) < 0)
                                        keep.push(hit);
                                }
                                if (!keep.length) {
                                    drop.push(k);
                                    continue;
                                }
                            }
                            else
                                keep = [mine].concat(base);
                            for (const key of Object.keys(ev))
                                if (/^open\d+_0$/.test(key) || key === "heyAdSet_0")
                                    delete ev[key];
                            am.fields.list = keep.map((it, i) => {
                                const code = "open" + i + "_0", evs = it === mine ? mineEv : evOf.get(it);
                                it.eventCode = code;
                                it.index = String(i);
                                if (evs)
                                    ev[code] = evs;
                                return { "0": it };
                            });
                            ch++;
                        }
                    }
                    for (const k of drop)
                        delete dm[k];
                    const st = d.hierarchy && d.hierarchy.structure;
                    if (st && typeof st === "object")
                        for (const pk of Object.keys(st)) {
                            if (Array.isArray(st[pk])) {
                                const b = st[pk].filter((x) => drop.indexOf(x) < 0);
                                if (b.length !== st[pk].length) {
                                    st[pk] = b;
                                    ch++;
                                }
                            }
                        }
                    for (const k of drop)
                        if (st && k in st)
                            delete st[k];
                    return ch || drop.length ? $done({ body: JSON.stringify(obj) }) : $done({});
                }
                if (/mtop\.relationrecommend\.wirelessrecommend\.recommend\//.test(url)) {
                    if (body.indexOf('"searchdoor"') < 0 || body.indexOf("nt_hotsearch") < 0 || getCfg().hotsearch)
                        return $done({});
                    let obj;
                    try {
                        obj = JSON.parse(body);
                    }
                    catch (_) {
                        return $done({});
                    }
                    const rs = obj && obj.data && obj.data.result;
                    let ch = 0;
                    if (Array.isArray(rs))
                        for (const r of rs) {
                            if (!r || !Array.isArray(r.searchdoor))
                                continue;
                            const b = r.searchdoor.filter((x) => !(x && (x.traceBizType === "nt_hotsearch" || x.from === "nt_hotsearch" || x.module === "mainSearchFind")));
                            if (b.length !== r.searchdoor.length) {
                                r.searchdoor = b;
                                ch++;
                            }
                        }
                    return ch ? $done({ body: JSON.stringify(obj) }) : $done({});
                }
                if (/mtop\.trade\.(?:query|update)\.bag\//.test(url)) {
                    if (body.indexOf("cartTimePromotion") < 0 && body.indexOf("topAdBanner") < 0)
                        return $done({});
                    let obj;
                    try {
                        obj = JSON.parse(body);
                    }
                    catch (_) {
                        return $done({});
                    }
                    const d = obj && obj.data, dm = d && d.data;
                    if (!dm || typeof dm !== "object")
                        return $done({});
                    const cfg = getCfg(), drop = [];
                    let ch = 0;
                    for (const k of Object.keys(dm)) {
                        const tag = String((dm[k] && dm[k].tag) || "");
                        if (tag === "cartTimePromotion")
                            drop.push(k);
                        else if (tag === "topAdBanner" && !cfg.cart_coupon)
                            drop.push(k);
                    }
                    const inp = (d.linkage && Array.isArray(d.linkage.input)) ? d.linkage.input : [];
                    for (const k of drop)
                        if (inp.indexOf(k) < 0)
                            delete dm[k];
                    const st = d.hierarchy && d.hierarchy.structure;
                    if (st && typeof st === "object" && drop.length)
                        for (const pk of Object.keys(st)) {
                            if (Array.isArray(st[pk])) {
                                const b = st[pk].filter((x) => drop.indexOf(x) < 0);
                                if (b.length !== st[pk].length)
                                    st[pk] = b;
                            }
                        }
                    return ch || drop.length ? $done({ body: JSON.stringify(obj) }) : $done({});
                }
                if (!/newface\.awesome\.(?:get|newget)/.test(url) || body.indexOf("_intl") < 0)
                    return $done({});
                let obj;
                try {
                    obj = JSON.parse(body);
                }
                catch (_) {
                    return $done({});
                }
                const cs = obj && obj.data && obj.data.containers;
                if (!cs || typeof cs !== "object")
                    return $done({});
                const cfg = getCfg();
                const CODE = "hey_shangou";
                const CHANNEL_INFO = "%7B%22channel%22%3A%22miniapp%22%2C%22subChannel%22%3A%22miniapp.taobao%22%2C%22subSubChannel%22%3A%22miniapp.taobao.et%22%7D";
                const TAB_URL = "https://tb.ele.me/app/TBTakeout/et-home/home?wh_weex=true&weex_mode=dom&tms_force=true&from=miniapp.taobao&channelInfo=" + CHANNEL_INFO + "&alsc_exsrc=ES0006258436&wx_snapshot_key=wx-etHome-cache";
                const numKeys = (d) => Object.keys(d).filter((k) => /^\d+$/.test(k)).sort((x, y) => x - y);
                const collect = (root, test) => {
                    const out = [], stack = [[root, 0]];
                    while (stack.length) {
                        const [o, dep] = stack.pop();
                        if (!o || typeof o !== "object" || dep > 40)
                            continue;
                        if (test(o))
                            out.push(o);
                        for (const k in o) {
                            const v = o[k];
                            if (v && typeof v === "object")
                                stack.push([v, dep + 1]);
                        }
                    }
                    return out;
                };
                let changed = 0;
                function fixTabs(container) {
                    collect(container, (o) => o.tabBar && o.tabBar.item && typeof o.tabBar.item === "object" && !Array.isArray(o.tabBar.item)).forEach((o) => {
                        const items = o.tabBar.item, ks = numKeys(items);
                        if (!ks.length)
                            return;
                        const orig = ks.map((k) => items[k]);
                        const titleOf = (it) => String((it && it.content && it.content.title) || "").trim();
                        const isHome = (it) => { const c = (it && it.content) || {}; return c.title === "推荐" || c.bizCode === "tab_tuijian" || c.bizCode === "tuijian"; };
                        try {
                            const pool = JSON.parse(rStore(TAB_POOL_KEY) || "[]"), seen = Array.isArray(pool) ? pool.slice() : [];
                            let dirty = false;
                            for (const it of orig) {
                                const t = titleOf(it);
                                if (t && t !== "推荐" && t !== "闪购" && seen.indexOf(t) < 0) {
                                    seen.push(t);
                                    dirty = true;
                                }
                            }
                            if (dirty)
                                wStore(JSON.stringify(seen.slice(-40)), TAB_POOL_KEY);
                        }
                        catch (_) { }
                        let arr = orig.slice();
                        const wantShangou = cfg.tab_mode !== "custom" || cfg.tab_list.indexOf("闪购") >= 0;
                        if (wantShangou && !arr.some((it) => { const c = it && it.content; return c && (c.bizCode === CODE || c.title === "闪购"); })) {
                            const tpl = arr[arr.length > 1 ? 1 : 0];
                            if (tpl && tpl.content && tpl.content.title) {
                                const it = JSON.parse(JSON.stringify(tpl)), c = it.content;
                                c.title = "闪购";
                                c.selectTitle = "闪购";
                                c.bizCode = CODE;
                                c.scm = CODE;
                                c.bgImage = "";
                                if (typeof c.type === "string")
                                    c.type = /_\d+$/.test(c.type) ? c.type.replace(/_\d+$/, "_88") : c.type + "_88";
                                c.targetUrl = TAB_URL;
                                it.itemBizCode = CODE;
                                it.targetUrl = TAB_URL + "&spm=a2141.8294655.dxnewallsearchbar.1_" + CODE;
                                for (const p of [it.clickParam, it.exposureParam]) {
                                    if (p && p.args && typeof p.args.spm === "string")
                                        p.args.spm = p.args.spm.replace(/\.[^.]*$/, ".1_" + CODE);
                                    if (p && p.args && "nIds" in p.args)
                                        p.args.nIds = CODE;
                                    if (p && "itemId" in p)
                                        p.itemId = CODE;
                                }
                                let pos = 1;
                                arr.forEach((x, i) => { if (isHome(x))
                                    pos = i + 1; });
                                arr.splice(Math.min(pos, arr.length), 0, it);
                            }
                        }
                        if (cfg.tab_mode === "custom") {
                            const home = arr.filter(isHome), out = home.slice();
                            for (const name of cfg.tab_list) {
                                const hit = arr.find((it) => !isHome(it) && titleOf(it) === name && out.indexOf(it) < 0);
                                if (hit)
                                    out.push(hit);
                            }
                            if (out.length)
                                arr = out;
                        }
                        if (arr.length === orig.length && arr.every((it, i) => it === orig[i]))
                            return;
                        ks.forEach((k) => delete items[k]);
                        arr.forEach((v, i) => { items[String(i)] = v; });
                        changed++;
                    });
                }
                function fixIcons(sec) {
                    const subKeys = numKeys(sec.subSection), all = [], caps = [];
                    subKeys.forEach((k) => {
                        const s = sec.subSection[k], ik = s && s.item ? numKeys(s.item) : [];
                        caps.push(ik.length);
                        ik.forEach((i) => all.push(s.item[i]));
                    });
                    const titleOf = (it) => String((it && it.smartContent && it.smartContent.title) || "").trim();
                    const base = all.filter((it) => !(it && it.smartContent && it.smartContent.bizCode === CODE));
                    try {
                        const pool = JSON.parse(rStore(POOL_KEY) || "[]"), seen = Array.isArray(pool) ? pool.slice() : [];
                        let dirty = false;
                        for (const it of base) {
                            const t = titleOf(it);
                            if (t && seen.indexOf(t) < 0) {
                                seen.push(t);
                                dirty = true;
                            }
                        }
                        if (dirty)
                            wStore(JSON.stringify(seen.slice(-40)), POOL_KEY);
                    }
                    catch (_) { }
                    let keep = base;
                    if (cfg.icon_mode === "custom") {
                        keep = [];
                        for (const name of cfg.icon_list) {
                            const hit = base.find((it) => titleOf(it) === name && keep.indexOf(it) < 0);
                            if (hit)
                                keep.push(hit);
                        }
                        if (!keep.length)
                            return "empty";
                    }
                    if (keep.length === all.length && keep.every((it, i) => it === all[i]))
                        return "same";
                    if (!keep.length)
                        return "empty";
                    let p = 0;
                    subKeys.forEach((k, si) => {
                        const s = sec.subSection[k];
                        const cap = si === subKeys.length - 1 ? keep.length - p : Math.min(caps[si], keep.length - p);
                        const part = keep.slice(p, p + cap);
                        p += part.length;
                        if (!part.length) {
                            delete sec.subSection[k];
                            return;
                        }
                        const ni = {};
                        part.forEach((it, i) => { ni[String(i)] = it; });
                        s.item = ni;
                    });
                    return "changed";
                }
                function fixSections(container) {
                    collect(container, (o) => Array.isArray(o.sections) && o.sections.some((s) => s && typeof s.sectionBizCode === "string")).forEach((holder) => {
                        const before = holder.sections.length;
                        holder.sections = holder.sections.filter((s) => {
                            const code = s && typeof s.sectionBizCode === "string" ? s.sectionBizCode : "";
                            if (code === "bigsales" && !cfg.banner)
                                return false;
                            if (code === "newbox" && !cfg.box)
                                return false;
                            if (code.indexOf("icon_convert_slide") === 0 && s.subSection) {
                                if (cfg.icon_mode === "none")
                                    return false;
                                const r = fixIcons(s);
                                if (r === "empty")
                                    return false;
                                if (r === "changed")
                                    changed++;
                            }
                            return true;
                        });
                        changed += before - holder.sections.length;
                    });
                }
                for (const name of Object.keys(cs)) {
                    if (!/_intl$/.test(name))
                        continue;
                    fixTabs(cs[name]);
                    fixSections(cs[name]);
                }
                return changed ? $done({ body: JSON.stringify(obj) }) : $done({});
                function settingsPage() {
                    if (/\/heyglobal\/reset/.test(url)) {
                        wStore("", SET_KEY);
                        return echo(200, "application/json; charset=utf-8", '{"ok":true}');
                    }
                    if (/\/heyglobal\/save/.test(url)) {
                        let rawP = "";
                        const qm = url.match(/[?&]d=([^&#]+)/);
                        if (qm && qm[1]) {
                            try {
                                rawP = decodeURIComponent(qm[1]);
                            }
                            catch (_) { }
                        }
                        let inc;
                        try {
                            inc = JSON.parse(rawP || "{}");
                        }
                        catch (_) {
                            return echo(400, "application/json; charset=utf-8", '{"ok":false}');
                        }
                        const mode = inc.icon_mode === "custom" || inc.icon_mode === "none" ? inc.icon_mode : "all";
                        const list = Array.isArray(inc.icon_list) ? Array.from(new Set(inc.icon_list.map((x) => String(x || "").trim()).filter(Boolean))).slice(0, 30) : [];
                        const mmode = inc.mtb_mode === "custom" || inc.mtb_mode === "none" ? inc.mtb_mode : "all";
                        const mlist = Array.isArray(inc.mtb_list) ? Array.from(new Set(inc.mtb_list.map((x) => String(x || "").trim()).filter(Boolean))).slice(0, 30) : [];
                        const tlist = Array.isArray(inc.tab_list) ? Array.from(new Set(inc.tab_list.map((x) => String(x || "").trim()).filter((x) => x && x !== "推荐"))).slice(0, 30) : [];
                        wStore(JSON.stringify({
                            tab_mode: inc.tab_mode === "custom" ? "custom" : "all", tab_list: inc.tab_mode === "custom" ? tlist : [],
                            banner: inc.banner === true, box: inc.box === true,
                            icon_mode: mode === "custom" && !list.length ? "none" : mode, icon_list: mode === "custom" ? list : [],
                            cart_coupon: inc.cart_coupon !== false, hotsearch: inc.hotsearch !== false,
                            mtb_mode: mmode === "custom" && !mlist.length ? "none" : mmode, mtb_list: mmode === "custom" ? mlist : []
                        }), SET_KEY);
                        return echo(200, "application/json; charset=utf-8", '{"ok":true}');
                    }
                    const cfg = getCfg();
                    const names = [], seen = {};
                    const addN = (t) => { t = String(t || "").trim(); if (t && !seen[t]) {
                        seen[t] = 1;
                        names.push(t);
                    } };
                    ["TopPicks", "神店榜", "看短剧", "淘金币", "飞猪旅行", "物流中心", "支付中心", "88VIP", "大牌补贴", "女装", "运动户外", "家具", "潮玩", "3C数码"].forEach(addN);
                    try {
                        const pool = JSON.parse(rStore(POOL_KEY) || "[]");
                        if (Array.isArray(pool))
                            pool.forEach(addN);
                    }
                    catch (_) { }
                    cfg.icon_list.forEach(addN);
                    const tnames = [], tseen = {};
                    const addT = (t) => { t = String(t || "").trim(); if (t && t !== "推荐" && !tseen[t]) {
                        tseen[t] = 1;
                        tnames.push(t);
                    } };
                    ["闪购", "穿搭", "家具", "运动户外", "3C数码", "潮玩", "清单"].forEach(addT);
                    try {
                        const pool = JSON.parse(rStore(TAB_POOL_KEY) || "[]");
                        if (Array.isArray(pool))
                            pool.forEach(addT);
                    }
                    catch (_) { }
                    cfg.tab_list.forEach(addT);
                    const mnames = [], mseen = {};
                    const addM = (t) => { t = String(t || "").trim(); if (t && !mseen[t]) {
                        mseen[t] = 1;
                        mnames.push(t);
                    } };
                    [ADSET, "飞猪", "Bonus", "淘金币", "AI陪你逛", "短剧", "芭芭农场", "火爆连连消", "淘宝省钱卡", "贪吃苹果蛇", "小流浪旅舍", "淘宝人生", "更多頻道"].forEach(addM);
                    try {
                        const pool = JSON.parse(rStore(MTB_POOL_KEY) || "[]");
                        if (Array.isArray(pool))
                            pool.forEach(addM);
                    }
                    catch (_) { }
                    cfg.mtb_list.forEach(addM);
                    const D = JSON.stringify({ cur: cfg, options: names, tabs: tnames, mtbs: mnames }).replace(/</g, "\\u003c");
                    const html = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>去广告设置</title><style>' +
                        ':root{--bg:#f2f2f7;--card:#fff;--fg:#1c1c1e;--sub:#8e8e93;--line:#e5e5ea;--acc:#ff5000;--pill:#f2f2f7;--sel:#ff5000}' +
                        '@media(prefers-color-scheme:dark){:root{--bg:#000;--card:#1c1c1e;--fg:#f2f2f7;--sub:#98989f;--line:#38383a;--pill:#2c2c2e}}' +
                        '*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}body{margin:0;background:var(--bg);color:var(--fg);font:16px -apple-system,"PingFang SC",sans-serif;padding:12px 16px calc(96px + env(safe-area-inset-bottom))}' +
                        '.sec{font-size:13px;color:var(--sub);margin:18px 4px 8px}.sec:first-child{margin-top:6px}.card{background:var(--card);border-radius:12px;overflow:hidden}' +
                        '.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 16px}.row+.row{border-top:1px solid var(--line)}.row span{font-size:15px}.row small{display:block;font-size:12px;color:var(--sub);margin-top:3px;line-height:1.4}' +
                        '.sw{position:relative;flex:none;width:51px;height:31px;border-radius:16px;background:var(--line);transition:background .2s}.sw:after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.2);transition:transform .2s}.sw.on{background:#34c759}.sw.on:after{transform:translateX(20px)}' +
                        '.seg{display:flex;gap:6px;padding:12px 16px}.seg button{flex:1;height:38px;border:1px solid var(--line);border-radius:9px;background:var(--pill);color:var(--fg);font-size:14px;font-weight:500}' +
                        '.seg button.on{background:var(--sel);border-color:var(--sel);color:#fff;font-weight:600}.box{padding:0 16px 14px;border-top:1px solid var(--line)}' +
                        '.desc{font-size:13px;color:var(--sub);padding:0 16px 13px;line-height:1.45}.tip{font-size:12px;color:var(--sub);padding:10px 0 8px;line-height:1.45}.chips{display:flex;flex-wrap:wrap;gap:8px}' +
                        '.chip{padding:7px 11px;border-radius:8px;background:var(--pill);color:var(--fg);font-size:13px;border:1px solid transparent;display:inline-flex;align-items:center;gap:5px;user-select:none}' +
                        '.chip.on{background:rgba(255,80,0,.12);border-color:var(--sel);color:var(--sel);font-weight:600}.chip b{display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:var(--sel);color:#fff;font-size:11px}' +
                        '.tools{display:flex;gap:8px;margin-top:12px}.tools button{height:30px;padding:0 10px;border-radius:7px;border:1px solid var(--line);background:transparent;color:var(--sub);font-size:12px}' +
                        '.bar{position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:var(--bg);border-top:.5px solid var(--line)}' +
                        '.bar button{flex:1;height:46px;border:0;border-radius:12px;font-size:16px;font-weight:600}.save{background:var(--acc);color:#fff}.reset{background:var(--card);color:var(--fg)}' +
                        '.note{font-size:12px;color:var(--sub);margin:12px 4px;line-height:1.5}#toast{position:fixed;left:50%;top:42%;transform:translateX(-50%);background:rgba(0,0,0,.82);color:#fff;padding:10px 18px;border-radius:10px;font-size:14px;display:none;z-index:99;white-space:nowrap}' +
                        '.link{display:flex;flex-wrap:wrap;align-items:center;padding:13px 16px;margin-bottom:6px;color:var(--fg);text-decoration:none}.link span{flex:1;font-size:15px}.link i{font-style:normal;color:var(--sub);font-size:20px}.link small{order:3;width:100%;font-size:12px;color:var(--sub);margin-top:3px}' +
                        '</style></head><body>' +
                        '<a class="card link" href="https://shopping.ele.me/tbpure/settings"><span>闪购频道的去广告设置</span><small>闪购顶部那排按钮、我的闪购等（需要装 Hey淘宝闪购！）</small><i>›</i></a>' +
                        '<div class="sec">首页顶栏频道（地区选「全球」时）</div><div class="card"><div class="seg" id="tseg">' +
                        '<button type="button" data-m="all">全部显示</button><button type="button" data-m="custom">自选显示</button>' +
                        '</div><div id="tDesc" class="desc"></div><div id="tBox" class="box" style="display:none"><div id="tTip" class="tip"></div><div class="chips" id="tChips"></div>' +
                        '<div class="tools"><button type="button" id="tClear">清空重选</button></div></div></div>' +
                        '<div class="sec">首页</div><div class="card">' +
                        '<div class="row" id="bannerRow"><div><span>顶部活动横幅</span><small>搜索框下面的大促活动那一大块（现在是「双旦礼遇季」）</small></div><div class="sw" id="bannerSw"></div></div>' +
                        '<div class="row" id="boxRow"><div><span>秒杀 · 直播 · 大牌补贴 · 新品</span><small>活动横幅下面那一栏</small></div><div class="sw" id="boxSw"></div></div></div>' +
                        '<div class="sec">首页图标栏（TopPicks / 神店榜 / 飞猪旅行…）</div><div class="card"><div class="seg" id="seg">' +
                        '<button type="button" data-m="all">全部显示</button><button type="button" data-m="custom">自选显示</button><button type="button" data-m="none">全部去除</button>' +
                        '</div><div id="modeDesc" class="desc"></div><div id="iconBox" class="box" style="display:none"><div id="orderTip" class="tip"></div><div class="chips" id="chips"></div>' +
                        '<div class="tools"><button type="button" id="clearAll">清空重选</button></div></div></div>' +
                        '<div class="sec">搜索</div><div class="card"><div class="row" id="hotRow"><div><span>猜你想搜</span><small>点搜索框进去后，历史搜索下面那一块</small></div><div class="sw" id="hotSw"></div></div></div>' +
                        '<div class="sec">购物车</div><div class="card"><div class="row" id="couponRow"><div><span>「N 张消费券待使用」提醒条</span><small>购物车顶部、商品列表上面那一条</small></div><div class="sw" id="couponSw"></div></div></div>' +
                        '<div class="sec">我的淘宝 · 订单下面那排图标（飞猪 / 淘金币…）</div><div class="card"><div class="seg" id="mseg">' +
                        '<button type="button" data-m="all">全部显示</button><button type="button" data-m="custom">自选显示</button><button type="button" data-m="none">全部去除</button>' +
                        '</div><div id="mDesc" class="desc"></div><div id="mBox" class="box" style="display:none"><div id="mTip" class="tip"></div><div class="chips" id="mChips"></div>' +
                        '<div class="tools"><button type="button" id="mClear">清空重选</button></div></div></div>' +
                        '<div class="note">开关打开 = 显示。一直去掉的：购物车、订单列表、我的淘宝底部的商品推荐；购物车底部「加购商品降价啦」条；我的淘宝的「双旦礼遇季」这类促销卡；闪购频道底部的外卖红包条和悬浮红包。保存后把淘宝从后台划掉重新打开生效；「恢复默认」= 顶栏全部显示（含闪购）、首页图标栏全部显示、横幅和秒杀栏去掉、猜你想搜和消费券提醒条保留、我的淘宝图标全部显示。</div>' +
                        '<div class="bar"><button type="button" class="reset" id="reset">恢复默认</button><button type="button" class="save" id="save">保存</button></div><div id="toast"></div>' +
                        '<script>var D=' + D + ',S={tab_mode:D.cur.tab_mode==="custom"?"custom":"all",tab_list:(D.cur.tab_list||[]).slice(),banner:D.cur.banner===true,box:D.cur.box===true,icon_mode:D.cur.icon_mode||"all",icon_list:(D.cur.icon_list||[]).slice(),cart_coupon:D.cur.cart_coupon!==false,hotsearch:D.cur.hotsearch!==false,mtb_mode:D.cur.mtb_mode||"all",mtb_list:(D.cur.mtb_list||[]).slice()};' +
                        'function $(i){return document.getElementById(i)}' +
                        'function chips(el,tip,list,opts,emptyTip,prefix){el.innerHTML="";var n=list.length;tip.textContent=n?("已按顺序选 "+n+" 个："+prefix+list.join(" → ")):emptyTip;' +
                        'opts.forEach(function(nm){var idx=list.indexOf(nm),c=document.createElement("div");c.className=idx>=0?"chip on":"chip";' +
                        'if(idx>=0){var b=document.createElement("b");b.textContent=String(idx+1);c.appendChild(b)}var sp=document.createElement("span");sp.textContent=nm;c.appendChild(sp);' +
                        'c.onclick=function(){var p=list.indexOf(nm);if(p>=0)list.splice(p,1);else list.push(nm);chips(el,tip,list,opts,emptyTip,prefix)};el.appendChild(c)})}' +
                        'var tsegs=document.querySelectorAll("#tseg button");' +
                        'function rT(){for(var i=0;i<tsegs.length;i++)tsegs[i].className=tsegs[i].getAttribute("data-m")===S.tab_mode?"on":"";' +
                        'if(S.tab_mode==="custom"){$("tDesc").style.display="none";$("tBox").style.display="block";chips($("tChips"),$("tTip"),S.tab_list,D.tabs,"「推荐」固定在最前面；按想要的顺序点选后面要显示的频道（一个都不选 = 只留推荐）","推荐 → ")}' +
                        'else{$("tBox").style.display="none";$("tDesc").style.display="block";$("tDesc").textContent="推荐 · 闪购 · 其余频道按淘宝原样排。"}}' +
                        'for(var i=0;i<tsegs.length;i++)tsegs[i].onclick=function(){S.tab_mode=this.getAttribute("data-m");if(S.tab_mode==="custom"&&!S.tab_list.length)S.tab_list.push("闪购","穿搭","家具");rT()};' +
                        '$("tClear").onclick=function(){S.tab_list.length=0;rT()};' +
                        'var segs=document.querySelectorAll("#seg button");' +
                        'function rSeg(){for(var i=0;i<segs.length;i++)segs[i].className=segs[i].getAttribute("data-m")===S.icon_mode?"on":"";' +
                        'if(S.icon_mode==="custom"){$("modeDesc").style.display="none";$("iconBox").style.display="block";chips($("chips"),$("orderTip"),S.icon_list,D.options,"按想要的顺序点选要留下的图标（一个都不选直接保存 = 全部去除）","")}' +
                        'else{$("iconBox").style.display="none";$("modeDesc").style.display="block";$("modeDesc").textContent=S.icon_mode==="none"?"整排图标去掉，下面直接是推荐商品。":"图标栏保持原样。"}}' +
                        'for(var i=0;i<segs.length;i++)segs[i].onclick=function(){S.icon_mode=this.getAttribute("data-m");if(S.icon_mode==="custom"&&!S.icon_list.length)S.icon_list.push("淘金币","飞猪旅行","物流中心");rSeg()};' +
                        '$("clearAll").onclick=function(){S.icon_list.length=0;rSeg()};' +
                        'function tg(row,sw,k){var e=$(sw);function r(){e.className=S[k]?"sw on":"sw"}$(row).onclick=function(){S[k]=!S[k];r()};r()}' +
                        'tg("bannerRow","bannerSw","banner");tg("boxRow","boxSw","box");tg("couponRow","couponSw","cart_coupon");tg("hotRow","hotSw","hotsearch");' +
                        'var msegs=document.querySelectorAll("#mseg button");' +
                        'function rM(){for(var i=0;i<msegs.length;i++)msegs[i].className=msegs[i].getAttribute("data-m")===S.mtb_mode?"on":"";' +
                        'if(S.mtb_mode==="custom"){$("mDesc").style.display="none";$("mBox").style.display="block";chips($("mChips"),$("mTip"),S.mtb_list,D.mtbs,"按想要的顺序点选要留下的图标（一个都不选直接保存 = 全部去除）","")}' +
                        'else{$("mBox").style.display="none";$("mDesc").style.display="block";$("mDesc").textContent=S.mtb_mode==="none"?"整排图标去掉（去广告设置还能从 设置 页最上面进）。":"全部显示，最前面是「去广告设置」。"}}' +
                        'for(var i=0;i<msegs.length;i++)msegs[i].onclick=function(){S.mtb_mode=this.getAttribute("data-m");if(S.mtb_mode==="custom"&&!S.mtb_list.length)S.mtb_list.push("去广告设置","淘金币","飞猪");rM()};' +
                        '$("mClear").onclick=function(){S.mtb_list.length=0;rM()};' +
                        'function toast(m){var t=$("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none"},1700)}' +
                        'function req(u,cb){try{var x=new XMLHttpRequest();x.open("GET",u,true);x.timeout=8000;x.onload=function(){var j=null;try{j=JSON.parse(x.responseText)}catch(e){}cb(j)};x.onerror=x.ontimeout=function(){cb(null)};x.send()}catch(e){cb(null)}}' +
                        '$("save").onclick=function(){var p={tab_mode:S.tab_mode,tab_list:S.tab_mode==="custom"?S.tab_list:[],banner:S.banner,box:S.box,icon_mode:S.icon_mode==="custom"&&!S.icon_list.length?"none":S.icon_mode,icon_list:S.icon_mode==="custom"?S.icon_list:[],cart_coupon:S.cart_coupon,hotsearch:S.hotsearch,mtb_mode:S.mtb_mode==="custom"&&!S.mtb_list.length?"none":S.mtb_mode,mtb_list:S.mtb_mode==="custom"?S.mtb_list:[]};' +
                        'req("/heyglobal/save?d="+encodeURIComponent(JSON.stringify(p))+"&t="+Date.now(),function(j){toast(j&&j.ok?"已保存，划掉淘宝重开生效":"保存失败：代理软件没接管这个页面");if(j&&j.ok){S.icon_mode=p.icon_mode;S.mtb_mode=p.mtb_mode;rSeg();rM()}})};' +
                        'var armed=0;$("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}' +
                        'req("/heyglobal/reset?t="+Date.now(),function(j){toast(j&&j.ok?"已恢复默认":"恢复失败：代理软件没接管这个页面");if(j&&j.ok)setTimeout(function(){location.reload()},800)})};' +
                        'rT();' +
                        'rSeg();rM();</script></body></html>';
                    return echo(200, "text/html; charset=utf-8", html);
                }
            }
            try {
                heyGlobal();
            }
            catch (_) {
                $done({});
            }
        }).call(this, Object.prototype.hasOwnProperty.call(__rtScope, "$request") ? __rtScope["$request"] : (typeof $request === 'undefined' ? undefined : $request), Object.prototype.hasOwnProperty.call(__rtScope, "$persistentStore") ? __rtScope["$persistentStore"] : (typeof $persistentStore === 'undefined' ? undefined : $persistentStore), Object.prototype.hasOwnProperty.call(__rtScope, "$done") ? __rtScope["$done"] : (typeof $done === 'undefined' ? undefined : $done), Object.prototype.hasOwnProperty.call(__rtScope, "$response") ? __rtScope["$response"] : (typeof $response === 'undefined' ? undefined : $response));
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
                trailerView(result, "h2_trailers", null, config.phase === 'response' && config.responseBody);
            if (own(value, "statusCode")) {
                result["status"] = status(value["statusCode"]);
                delete result["statusCode"];
            }
            const data = binaryBody(value);
            {
                if (data !== undefined && (typeof result.body !== 'string')) {
                    const body = bytes(data);
                    result.body = (config.phase === (requestRole ? 'request' : 'response') || requestRole && config.phase === 'echo')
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
            if (!synthetic && config.phase === 'request' && false && own(out, 'path')) {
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
                if (!['url', 'headers', 'body', 'bodyBytes', 'status', 'abort', ...(config.phase === 'request' && !synthetic ? ['path'] : []), ...([]), ...([])].includes(key)) {
                    delete out[key];
                }
            delete out.abort;
            if (!synthetic && config.phase === 'response' && own(out, 'headers') && !own(out, 'body') && !own(out, 'bodyBytes') && config.responseBody) {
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
            if (['task', 'network', 'generic'].includes(config.phase))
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
            else if (config.phase === 'echo' && (value && typeof value === 'object' && (own(value, 'status') || own(value, 'statusCode'))))
                synthetic = true;
            const out = message(payload, synthetic);
            if (synthetic) {
                {
                    if (config.phase !== 'echo')
                        fail('QX synthetic response requires an echo declaration');
                    return finish(out);
                }
                return finish({ response: out });
            }
            return finish(out);
        }
        const nativeStore = host.prefs;
        const storageKey = key => {
            if (key === undefined) {
                const name = config.name || (false);
                if (!name)
                    return fail('source storage default key needs source script name');
                return name;
            }
            if (typeof key !== 'string')
                return fail('storage key must be String');
            return key;
        };
        const store = { read: key => nativeStore["valueForKey"](storageKey(key)), write: (value, key) => {
                key = storageKey(key);
                if (value === null || (value === undefined && true))
                    return nativeStore["removeValueForKey"](key);
                if (typeof value !== 'string')
                    return fail('storage value must be String or deletion marker');
                return nativeStore["setValueForKey"](value, key);
            } };
        store.remove = () => {
            ;
            {
                host.prefs.removeAllValues();
                return;
            }
            return;
        };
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
            $request: request, $response: response, $done: done,
            $persistentStore: store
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
