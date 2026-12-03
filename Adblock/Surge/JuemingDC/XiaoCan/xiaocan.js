(function () {
    "use strict";
    function finish(value) { $done(value || {}); }
    function object(value) {
        return value !== null && typeof value === "object" && !Array.isArray(value);
    }
    function header(headers, name) {
        if (Array.isArray(headers)) {
            for (var i = 0; i < headers.length; i++) {
                var h = headers[i];
                if (!h || typeof h !== "object")
                    continue;
                var field = h.field || h.name || h.key;
                if (typeof field === "string" && field.toLowerCase() === name)
                    return h.value;
            }
        }
        else if (object(headers)) {
            var keys = Object.keys(headers);
            for (var j = 0; j < keys.length; j++) {
                if (keys[j].toLowerCase() === name)
                    return headers[keys[j]];
            }
        }
    }
    function keepPromotionCard(card, slug) {
        if (!object(card) || typeof card.content !== "string")
            return true;
        var content;
        try {
            content = JSON.parse(card.content);
        }
        catch (_) {
            return true;
        }
        if (!object(content))
            return true;
        var fields = slug === "XC_JG" ? ["title_a"] : slug === "MEMBER_COMMERCIAL_BENEFIT" ? ["rights_maintitle"] : slug === "SECOND_TAB" || slug === "HOME_TAB" ? ["tab_name"] : ["title"];
        var unwanted = {
            "抖音隐藏券": true, "抖音神券": true, "抖音 5 折券": true,
            "购物返现": true, "内部福利群": true, "2折爆品": true,
            "低价出行": true, "特价团购": true, "猫超5折券": true,
            "大牌补贴": true, "零食特惠": true, "水饮特惠": true,
            "百元打车券": true, "抖音补贴": true, "爆品好价": true
        };
        for (var i = 0; i < fields.length; i++) {
            var label = content[fields[i]];
            if (typeof label === "string" && Object.prototype.hasOwnProperty.call(unwanted, label.trim()))
                return false;
        }
        return true;
    }
    var result = {};
    try {
        if (typeof $request === "undefined" || typeof $response === "undefined") {
            return finish();
        }
        if (!/^https:\/\/gw\.xiaocantech\.com(?::443)?\/rpc(?:\?|$)/i.test(String($request.url || ""))) {
            return finish();
        }
        if (String($request.method || "").toUpperCase() !== "POST")
            return finish();
        var method = header($request.headers, "methodname");
        if (method !== "PlacementMatchService.BatchMatchPlacement" && method !== "AdMobileService.MatchPlacement") {
            return finish();
        }
        var status = $response.statusCode === undefined ? $response.status : $response.statusCode;
        if (status !== undefined && !/^(?:HTTP\/\S+\s+)?200(?:\s|$)/i.test(String(status)))
            return finish();
        if (typeof $response.body !== "string" || !$response.body)
            return finish();
        var data = JSON.parse($response.body);
        if (!object(data) || !object(data.status) || data.status.code !== 0)
            return finish();
        var changed = false;
        if (method === "PlacementMatchService.BatchMatchPlacement" && Array.isArray(data.resources)) {
            var hidden = {
                DOUYIN_BANNER: true,
                USERCENTER_AD: true,
                BQT_BANNER_AD: true,
                OPS_POPUP: true,
                POPUP_NEW: true,
                MEMBER_CENTER_POPUP: true,
                MEMBER_FLOATING_WINDOW: true,
                USERCENTER_FLOATING_WINDOW: true,
                MYPAGE_LEFT_FLOATING: true,
                MEMBER_CUBEBANNER: true,
                VIP_BANNER: true,
                GAME_ENTRANCE: true,
                DRAMA_POSTER: true,
                USER_BAIDU_CPS: true,
                FULI_MODEL: true,
                FULI_MODEL_TWO: true,
                FULI_MODEL_THREE: true
            };
            data.resources.forEach(function (resource) {
                if (!object(resource) || typeof resource.resource_slug !== "string")
                    return;
                if (!Array.isArray(resource.value) || resource.value.length === 0)
                    return;
                if (Object.prototype.hasOwnProperty.call(hidden, resource.resource_slug)) {
                    resource.value = [];
                    changed = true;
                }
                else if (["XC_JG", "MEMBER_COMMERCIAL_BENEFIT", "MYPAGE_SHORTCUTS", "SECOND_TAB", "HOME_TAB"].indexOf(resource.resource_slug) !== -1) {
                    var kept = resource.value.filter(function (card) { return keepPromotionCard(card, resource.resource_slug); });
                    if (kept.length !== resource.value.length) {
                        resource.value = kept;
                        changed = true;
                    }
                }
            });
        }
        else if (method === "AdMobileService.MatchPlacement" && object(data.data)) {
            ["android_ad_id", "android_slot_id", "ios_ad_id", "ios_slot_id", "harmony_ad_id", "harmony_slot_id", "ad_photo"].forEach(function (key) {
                if (typeof data.data[key] === "string" && data.data[key] !== "") {
                    data.data[key] = "";
                    changed = true;
                }
            });
            ["ad_type", "ad_source"].forEach(function (key) {
                if (Object.prototype.hasOwnProperty.call(data.data, key) && data.data[key] !== null) {
                    data.data[key] = null;
                    changed = true;
                }
            });
        }
        if (changed)
            result = { body: JSON.stringify(data) };
    }
    catch (_) {
        result = {};
    }
    finish(result);
})();
