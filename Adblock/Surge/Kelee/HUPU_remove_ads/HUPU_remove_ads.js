/* SPDX-License-Identifier: GPL-3.0-only */
(function () {
    if ((typeof $response === 'undefined') !== false)
        throw new Error('Unregistered HTTP source/target declaration');
    function __wayxRunSource($request, $response, $done) {
        const url = $request.url;
        let obj = JSON.parse($response.body);
        if (url.includes("/buffer/hotList")) {
            delete obj.result.topBanner;
        }
        if (url.includes("/mang/preview/banners")) {
            delete obj.data;
        }
        if (url.includes("/bbsallapi/lego/data")) {
            obj.data.cards.forEach(card => {
                if (card.code === "multiIcon") {
                    const titlesToRemove = ["个性换肤", "专家预测", "邀请好友", "版主中心", "JRs战术板", "草稿箱", "58同城"];
                    if (card.components && card.components.length > 0) {
                        card.components = card.components.filter(component => {
                            return !(component.data && titlesToRemove.includes(component.data.title));
                        });
                    }
                }
            });
        }
        if (obj.data && obj.data.cards) {
            obj.data.cards = obj.data.cards.filter(card => {
                if (card.components && card.components.length > 0) {
                    return !card.components.some(component => component.data && component.data.title === "我的应用");
                }
                return true;
            });
        }
        if (url.includes("/bplapi/user/v1/more")) {
            if (obj.result && obj.result.vipInfo && obj.result.vipInfo.textInfo) {
                delete obj.result.vipInfo.textInfo;
            }
            if (obj.result && obj.result.vipInfo) {
                delete obj.result.vipInfo;
            }
        }
        $done({ body: JSON.stringify(obj) });
    }
    function __wayxBinary(value) {
        if (ArrayBuffer.isView(value))
            return true;
        try {
            Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, 'byteLength').get.call(value);
            return true;
        }
        catch {
            return false;
        }
    }
    function __wayxBytes(value) {
        let length;
        try {
            length = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, 'byteLength').get.call(value);
        }
        catch { }
        if (length !== undefined)
            return new Uint8Array(value, 0, length);
        if (ArrayBuffer.isView(value)) {
            const proto = Object.getPrototypeOf(Uint8Array.prototype);
            const typed = Object.getOwnPropertyDescriptor(proto, Symbol.toStringTag).get.call(value) !== undefined;
            const get = name => Object.getOwnPropertyDescriptor(typed ? proto : DataView.prototype, name).get.call(value);
            return new Uint8Array(get('buffer'), get('byteOffset'), get('byteLength'));
        }
        throw new TypeError('WayX API: binary body requires BufferSource');
    }
    function __wayxView(value) {
        if (value === undefined)
            return undefined;
        const result = Object.assign({}, value);
        if (typeof value.body !== 'string') {
            const data = __wayxBinary(value.body) ? value.body : value.bodyBytes;
            if (__wayxBinary(data)) {
                const body = __wayxBytes(data);
                result.body = body;
            }
        }
        delete result.bodyBytes;
        return result;
    }
    function __wayxMapResult(value) {
        const result = value == null ? {} : Object.assign({}, value);
        if (__wayxBinary(result.body)) {
            const data = __wayxBytes(result.body);
            result.body = data;
        }
        return result;
    }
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
                    console.log('[WayX] HTTP script failed; ' + (attempted ? 'completion already submitted' : 'passing through unchanged'), error);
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
    })($done, __wayxGuardDone => __wayxRunSource.call(globalThis, __wayxView(typeof $request === 'undefined' ? undefined : $request), __wayxView(typeof $response === 'undefined' ? undefined : $response), value => __wayxGuardDone(value, __wayxMapResult)));
})();
