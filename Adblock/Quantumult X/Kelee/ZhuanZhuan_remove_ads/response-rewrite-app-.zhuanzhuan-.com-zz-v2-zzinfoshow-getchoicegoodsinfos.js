const __rtContentType = "application/json";
const __rtBody = "{\"respCode\":0,\"respData\":{},\"errorMsg\":\"\",\"errMsg\":\"\"}";
const headers = { "Content-Type": __rtContentType };
const output = { status: "HTTP/1.1 200 OK", headers };
output.body = __rtBody;
$done(output);
