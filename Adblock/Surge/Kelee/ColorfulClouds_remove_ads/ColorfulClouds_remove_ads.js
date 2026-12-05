/* SPDX-License-Identifier: GPL-3.0-only */
(function () {
    if ((typeof $response === 'undefined') !== false)
        throw new Error('Unregistered HTTP source/target declaration');
    function __rtRunSource($request, $response, $done) {
        const url = $request.url;
        let obj = JSON.parse($response.body);
        if (url.includes("/api.caiyunapp.com/v1/activity")) {
            if (url.includes("&type_id=A03&")) {
                if (obj?.interval) {
                    obj.interval = 2592000;
                }
                if (obj?.activities?.length > 0) {
                    for (let item of obj.activities) {
                        if (item?.name && item?.type && item?.feature) {
                            item.feature = false;
                        }
                    }
                }
            }
            else {
                obj = { status: "ok", activities: [{ items: [] }] };
            }
        }
        else if (url.includes("/wrapper.cyapi.cn/v1/activity")) {
            if (["&type_id=A03&"]?.includes(url)) {
                if (obj?.interval) {
                    obj.interval = 2592000;
                }
                if (obj?.activities?.length > 0) {
                    obj.activities = [];
                }
            }
            else {
                obj = { status: "ok", activities: [{ items: [] }] };
            }
        }
        $done({ body: JSON.stringify(obj) });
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
