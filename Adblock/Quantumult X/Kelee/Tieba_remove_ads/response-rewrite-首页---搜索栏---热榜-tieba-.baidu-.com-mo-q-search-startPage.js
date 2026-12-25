const __rtContentType = "application/json";
const __rtBody = "{\"no\":0,\"error\":\"success\"}";
const headers = { "Content-Type": __rtContentType };
const output = { status: "HTTP/1.1 200 OK", headers };
output.body = __rtBody;
$done(output);
