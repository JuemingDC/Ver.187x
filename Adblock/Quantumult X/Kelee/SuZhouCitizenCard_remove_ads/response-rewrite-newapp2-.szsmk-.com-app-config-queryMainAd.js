const __rtContentType = "application/json";
const __rtBody = "{\"message\":\"操作成功\",\"main_ad_list\":[],\"code\":\"000000\"}";
const headers = { "Content-Type": __rtContentType };
const output = { status: "HTTP/1.1 200 OK", headers };
output.body = __rtBody;
$done(output);
