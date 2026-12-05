const __rtContentType = "application/json";
const __rtBody = "{\"code\":\"000000\",\"message\":\"操作成功\",\"list\":[]}";
const headers = { "Content-Type": __rtContentType };
const output = { status: "HTTP/1.1 200 OK", headers };
output.body = __rtBody;
$done(output);
