const __rtContentType = "application/json";
const __rtBody = "{\"imgIndex\":\"0\",\"adv\":{\"startup_adv\":{\"advCntList\":[],\"buttonList\":[]}},\"respCode\":\"0000\"}";
const headers = { "Content-Type": __rtContentType };
const output = { status: "HTTP/1.1 200 OK", headers };
output.body = __rtBody;
$done(output);
