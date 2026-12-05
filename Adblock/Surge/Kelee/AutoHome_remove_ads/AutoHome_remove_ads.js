/* SPDX-License-Identifier: GPL-3.0-only */
(function () {
    if ((typeof $response === 'undefined') !== false)
        throw new Error('Unregistered HTTP source/target declaration');
    function __rtRunSource($request, $response, $done) {
        let url = $request.url;
        try {
            let obj = JSON.parse($response.body);
            if (/\/news_v\d+(?:\.\d+){2}\/news\/homenavigation/.test(url)) {
                delete obj.result.leftops;
            }
            if (/\/club_v\d+(?:\.\d+){2}\/club\/index\/businessv\d+/.test(url)) {
                delete obj.result.bannerlist;
            }
            if (url.includes("/carstreaming/selectcarportal/reclist")) {
                delete obj.result.liveinfo;
            }
            if (/\/platform\/carserver\/carcard\/mycardv\d+/.test(url)) {
                delete obj.result.nocartext;
            }
            if (/\/platform\/carserver\/carcard\/cards/.test(url)) {
                delete obj.result.list[0];
            }
            function removeItemsWithKeywords(objc, keyword) {
                var otherlist = objc["result"]["otherlist"];
                if (Array.isArray(otherlist)) {
                    otherlist = otherlist.filter(function (ol) {
                        var lists = ol["list"];
                        if (Array.isArray(lists)) {
                            for (let index in lists) {
                                var item = lists[index];
                                if (item["title"] === keyword) {
                                    return false;
                                }
                            }
                        }
                        return true;
                    });
                }
                objc["result"]["otherlist"] = otherlist;
                return objc;
            }
            if (url.includes("/carstreaming/selectcarportal/seriestopwithtagscard")) {
                obj = removeItemsWithKeywords(obj, "直播中");
                obj = removeItemsWithKeywords(obj, "报价中");
            }
            if (/\/apic\/v\d+\/gethomepagefeed/.test(url)) {
                obj = removeItemsWithKeywords(obj, "车抵贷");
            }
            if (/\/platform\/carserver\/((usercenter\/getservicecards)|(carcard\/allcard))/.test(url)) {
                obj = removeItemsWithKeywords(obj, "低息借钱");
                obj = removeItemsWithKeywords(obj, "分期购车");
                obj = removeItemsWithKeywords(obj, "车主贷");
                obj = removeItemsWithKeywords(obj, "测贷款额度");
                obj = removeItemsWithKeywords(obj, "测贷款额");
            }
            console.log(JSON.stringify(obj));
            $done({ body: JSON.stringify(obj) });
        }
        catch (e) {
            console.error(e);
            $done({ body: $response.body });
        }
    }
    function __rtBinary(value) {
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
    function __rtBytes(value) {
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
        throw new TypeError('Converter API: binary body requires BufferSource');
    }
    function __rtView(value) {
        if (value === undefined)
            return undefined;
        const result = Object.assign({}, value);
        if (typeof value.body !== 'string') {
            const data = __rtBinary(value.body) ? value.body : value.bodyBytes;
            if (__rtBinary(data)) {
                const body = __rtBytes(data);
                result.body = body;
            }
        }
        delete result.bodyBytes;
        return result;
    }
    function __rtMapResult(value) {
        const result = value == null ? {} : Object.assign({}, value);
        if (__rtBinary(result.body)) {
            const data = __rtBytes(result.body);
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
    })($done, __rtGuardDone => __rtRunSource.call(globalThis, __rtView(typeof $request === 'undefined' ? undefined : $request), __rtView(typeof $response === 'undefined' ? undefined : $response), value => __rtGuardDone(value, __rtMapResult)));
})();
