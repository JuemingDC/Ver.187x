// 2026-12-18 17:17

const url = $request.url;
const isResp = typeof $response !== "undefined";
let body = $response.body;

switch (isResp) {
  // 草榴社区-评论区广告
  case /^https:\/\/2023\.redircdn\.com\/web\/mob_post\.js\?/.test(url):
    try {
      body = body.replace(/spinit\(\)/g, "rucu6()");
    } catch (err) {
      console.log(`草榴社区-评论区广告, 出现异常: ` + err);
    }
    break;

  // 泊链停车缴费-广告接口空响应与广告容器隐藏
  case /^https:\/\/[^\/]+\.bolinkpay\.com\/((nj\/|nw\/)?unionapi\/(index\.html|ad\/(getad|popUpBehavior))|capp\/api\/(information\/(getad|queryWxMotivate)|cappadinfo\/getADInfo))(\?|$)/.test(url):
    try {
      // 被 await 的接口回空数据（REJECT 会被请求封装延迟 5 秒，卡住扫码/支付）；
      // 其余广告接口与知蛛 SDK 由插件 [Rule] 直接 REJECT，不进本分支。
      const emptyBodies = [
        ["/capp/api/information/queryWxMotivate", { status: 0, msg: "成功", data: null }],
        ["/capp/api/information/getad", { status: 0, msg: "成功", data: null }],
        ["/capp/api/cappadinfo/getADInfo", { status: 0, msg: "成功", data: [] }],
        ["/unionapi/ad/getad", { state: 0, data: { adList: [], keyWord: "" } }],
        ["/unionapi/ad/popUpBehavior", { state: 1, data: null }],
      ];
      const empty = emptyBodies.find(([path]) => new RegExp(`${path.replace(/\//g, "\\/")}(?:[?#]|$)`).test(url));
      if (empty) {
        body = JSON.stringify(empty[1]);
      } else if (/\/unionapi\/index\.html(?:\?|$)/.test(url) && body && !body.includes("bolink-ad-hide")) {
        // 广告容器初始 show 或拿到空列表仍 show，注入 CSS 压掉空白壳
        const css = [
          ".ad-marketing-container",
          ".ad-adverting-container",
          ".duty-cycle",
          "#marketingContainer",
          "#advertContainer",
          "#advertInfo",
          ".marketing-item",
          ".adverting-item",
          ".sdk-ad",
          ".img-pos",
          ".img-pos-error",
          ".advert-sdk-pos",
          ".fangxinting-card",
          ".security_warm_tip",
          ".peacePopupContainer",
          ".peacePopInfo",
          ".login-coupon-btn",
          ".coupon-login-popup",
          "#marketing-launch",
        ].join(",");
        const style = `<style id="bolink-ad-hide">${css}{display:none!important}</style>`;
        body = body.includes("</head>") ? body.replace("</head>", `${style}</head>`) : style + body;
      }
    } catch (err) {
      console.log(`泊链停车缴费, 出现异常: ` + err);
    }
    break;

  // 嘀嗒出行-开屏广告
  case /^https:\/\/capis(-?\w*)?\.didapinche\.com\/ad\/cx\/startup\?/.test(url):
    try {
      let obj = JSON.parse(body);
      if (obj.hasOwnProperty("startupPages")) {
        obj.show_time = 1;
        obj.full_screen = 0;
        let startupPages = [];
        obj.startupPages.forEach((element) => {
          element["width"] = 1;
          element["height"] = 1;
          element["page_url"] = "#";
          startupPages.push(element);
        });
        obj.startupPages = startupPages;
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`嘀嗒出行-开屏广告, 出现异常: ` + err);
    }
    break;

  // 多点-开屏广告
  case /^https:\/\/cmsapi\.dmall\.com\/app\/home\/homepageStartUpPic/.test(url):
    try {
      let obj = JSON.parse(body);
      for (let i = 0; i < obj["data"]["welcomePage"].length; i++) {
        obj["data"]["welcomePage"][i]["onlineTime"] = 3815740800000; // Unix 时间戳 2090-12-01 00:00:00
        obj["data"]["welcomePage"][i]["offlineTime"] = 3818419199000; // Unix 时间戳 2090-12-31 23:59:59
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`多点-开屏广告, 出现异常: ` + err);
    }
    break;

  // 联享家-开屏广告
  case /^https:\/\/mi\.gdt\.qq\.com\/gdt_mview\.fcg/.test(url):
    try {
      let obj = JSON.parse(body);
      if (obj?.seq) {
        obj.seq = "0";
      }
      if (obj?.reqinterval) {
        obj.reqinterval = 0;
      }
      if (obj?.last_ads) {
        delete obj.last_ads;
      }
      if (obj?.data) {
        delete obj.data;
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`联享家-开屏广告, 出现异常: ` + err);
    }
    break;

  // 淘宝-开屏视频广告
  case /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.taobao\.cloudvideo\.video\.query/.test(url):
    try {
      let obj = JSON.parse(body);
      if (obj?.data?.duration) {
        obj.data.duration = "0";
      }
      if (obj?.data?.resources?.length > 0) {
        obj.data.resources = [];
      }
      if (obj?.data?.caches?.length > 0) {
        obj.data.caches = [];
      }
      if (obj?.data?.respTimeInMs) {
        obj.data.respTimeInMs = "3818332800000";
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`淘宝-开屏视频广告, 出现异常: ` + err);
    }
    break;

  // 淘宝-开屏图片广告
  case /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.taobao\.wireless\.home\.splash\.awesome\.get/.test(url):
    try {
      let obj = JSON.parse(body);
      if (obj?.data?.containers?.splash_home_base) {
        let splash = obj.data.containers.splash_home_base;
        if (splash?.base?.sections?.length > 0) {
          for (let items of splash.base.sections) {
            if ("taobao-splash" in items.bizData) {
              if (items?.bizData?.["taobao-splash"]?.data?.length > 0) {
                for (let item of items.bizData["taobao-splash"].data) {
                  item.waitTime = "0";
                  item.times = "0";
                  item.hotStart = "false";
                  item.haveVoice = "false";
                  item.hideTBLogo = "false";
                  item.enable4G = "false";
                  item.coldStart = "false";
                  item.waitTime = "0";
                  item.startTime = "3818332800000";
                  item.endTime = "3818419199000";
                  item.gmtStart = "2090-12-31 00:00:00";
                  item.gmtEnd = "2090-12-31 23:59:59";
                  item.gmtStartMs = "3818332800000";
                  item.gmtEndMs = "3818419199000";
                  if (item?.imgUrl) {
                    item.imgUrl = "";
                  }
                  if (item?.videoUrl) {
                    item.videoUrl = "";
                  }
                }
              }
            }
          }
        }
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`淘宝-开屏图片广告, 出现异常: ` + err);
    }
    break;

  // 淘宝-开屏活动
  case /^https:\/\/poplayer\.template\.alibaba\.com\/\w+\.json/.test(url):
    try {
      let obj = JSON.parse(body);
      if (obj?.res?.images?.length > 0) {
        obj.res.images = [];
      }
      if (obj?.res?.videos?.length > 0) {
        obj.res.videos = [];
      }
      if (obj?.enable) {
        obj.enable = false;
      }
      if (obj?.mainRes?.images?.length > 0) {
        obj.mainRes.images = [];
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`淘宝-开屏活动, 出现异常: ` + err);
    }
    break;

  // 小爱音箱-开屏广告
  case /^https:\/\/hd\.mina\.mi\.com\/splashscreen\/alert/.test(url):
    try {
      let obj = JSON.parse(body);
      let data = [];
      for (let i = 0; i < obj.data.length; i++) {
        let ad = obj.data[i];
        ad.start = "3818332800000";
        ad.end = "3818419199000";
        ad.stay = 1;
        ad.maxTimes = 1;
        data.push(ad);
      }
      obj.data = data;
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`小爱音箱-开屏广告, 出现异常: ` + err);
    }
    break;

  // 小米商城-开屏广告
  case /^https:\/\/api\.m\.mi\.com\/v1\/app\/start/.test(url):
    try {
      let obj = JSON.parse(body);
      if (obj?.data?.splash) {
        delete obj.data.splash;
      }
      if (obj?.data?.skip_splash) {
        obj.data.skip_splash = true;
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`小米商城-开屏广告, 出现异常: ` + err);
    }
    break;

  // 迅雷
  case /^https:\/\/api-gateway-pan\.xunlei\.com\/content\/v1\/aggregate\/info\?/.test(url):
    try {
      let obj = JSON.parse(body);
      if (obj?.data?.modules?.length > 0) {
        let newItems = [];
        for (let item of obj.data.modules) {
          if (["backup_switch", "ads", "top_tip"]?.includes(item?.module_id)) {
            continue;
          }
          if (item?.module_id === "search_words") {
            item.data.hot_words = [{ word: "", assistance_description: "搜资源 or 粘贴链接" }];
          }
          newItems.push(item);
        }
        obj.data.modlues = newItems;
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`迅雷-首页广告, 出现异常: ` + err);
    }
    break;

  // JavDB
  case /^https:\/\/api\.hechuangxinxi\.xyz\/api\/v\d\/\w+/.test(url):
    try {
      let obj = JSON.parse(body);
      if (url.includes("/api/v1/ads")) {
        // 首页banner
        if (obj?.data?.ads?.index_top?.length > 0) {
          // 黑名单 移除http外链
          obj.data.ads.index_top = obj.data.ads.index_top.filter((i) => !/https?:\/\//.test(i?.url));
        }
        if (obj?.data?.ads?.web_magnets_top?.length > 0) {
          // 黑名单 移除http外链
          obj.data.ads.web_magnets_top = obj.data.ads.web_magnets_top.filter((i) => !/https?:\/\//.test(i?.url));
        }
      } else if (url.includes("/api/v1/startup")) {
        // 开屏广告
        if (obj?.data?.settings?.NOTICE) {
          delete obj.data.settings.NOTICE; // 首次进入的提示
        }
        if (obj?.data?.splash_ad) {
          obj.data.splash_ad.enabled = false;
          obj.data.splash_ad.overtime = 0;
        }
        if (obj?.data?.feedback) {
          obj.data.feedback = {};
        }
        if (obj?.data?.user) {
          obj.data.user.vip_expired_at = "2090-12-31T23:59:59.000+08:00";
          obj.data.user.is_vip = true;
        }
      } else if (url.includes("/api/v1/users")) {
        // 伪装会员
        if (obj?.data?.user) {
          obj.data.user.vip_expired_at = "2090-12-31T23:59:59.000+08:00";
          obj.data.user.is_vip = true;
        }
      } else if (url.includes("/api/v4/movies/")) {
        // 详情页banner
        if (obj?.data?.show_vip_banner) {
          obj.data.show_vip_banner = false;
        }
      } else {
        $done({});
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`JavDB, 出现异常: ` + err);
    }
    break;

  default:
    $done({});
}

$done({ body });
