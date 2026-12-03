/* SPDX-License-Identifier: GPL-3.0-only */
(function () {
    if ((typeof $response === 'undefined') !== false)
        throw new Error('Unregistered HTTP source/target declaration');
    function __wayxRunSource($request, $response, $done) {
        const url = $request.url;
        if (!$response.body)
            $done({});
        let obj = JSON.parse($response.body);
        if (url.includes("/feed/detail")) {
            if (obj.data?.hotReplyRows?.length > 0) {
                obj.data.hotReplyRows = obj.data.hotReplyRows.filter((item) => item?.id);
            }
            if (obj.data?.topReplyRows?.length > 0) {
                obj.data.topReplyRows = obj.data.topReplyRows.filter((item) => item?.id);
            }
            const item = ["detailSponsorCard", "include_goods", "include_goods_ids"];
            for (let i of item) {
                if (obj.data?.[i]) {
                    obj.data[i] = [];
                }
            }
        }
        else if (url.includes("/feed/replyList")) {
            if (obj.data?.length > 0) {
                obj.data = obj.data.filter((item) => item?.id);
            }
        }
        else if (url.includes("/main/dataList")) {
            if (obj.data?.length > 0) {
                obj.data = obj.data.filter((item) => !(item?.entityTemplate === "sponsorCard" || item?.title === "精选配件"));
            }
        }
        else if (url.includes("/main/indexV8")) {
            if (obj.data?.length > 0) {
                obj.data = obj.data.filter((item) => !(item?.entityTemplate === "sponsorCard" ||
                    item?.entityId === 8639 ||
                    item?.entityId === 29349 ||
                    item?.entityId === 33006 ||
                    item?.entityId === 32557 ||
                    item?.title?.includes("值得买") ||
                    item?.title?.includes("红包")));
            }
        }
        else if (url.includes("/main/init")) {
            if (obj.data?.length > 0) {
                let newDatas = [];
                for (let item of obj.data) {
                    if ([944, 945, 6390].includes(item?.entityId)) {
                        continue;
                    }
                    else {
                        if (item?.entityId === 20131) {
                            if (item?.entities?.length > 0) {
                                let newEnts = [];
                                for (let i of item.entities) {
                                    if (i?.title === "酷品") {
                                        continue;
                                    }
                                    else {
                                        newEnts.push(i);
                                    }
                                }
                                item.entities = newEnts;
                            }
                        }
                        newDatas.push(item);
                    }
                }
                obj.data = newDatas;
            }
        }
        else if (url.includes("/page/dataList")) {
            if (obj.data?.length > 0) {
                obj.data = obj.data.filter((item) => !(item?.title === "酷安热搜" || item?.entityTemplate === "imageScaleCard" || item?.entityTemplate === "sponsorCard"));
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
