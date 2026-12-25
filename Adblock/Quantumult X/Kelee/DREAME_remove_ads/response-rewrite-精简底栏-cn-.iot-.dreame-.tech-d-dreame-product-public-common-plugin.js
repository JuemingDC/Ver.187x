const __rtContentType = "application/json";
const __rtBody = "{\"code\":0,\"success\":true,\"data\":{\"version\":1144,\"appVer\":20,\"url\":\"http://10.0.0.5:3100/isous/ProxyResource/raw/branch/main/Resource/Zip/DREAME/d6996fee95380affdf740ee44a85fbe9___UNI__EDB922E.zip\",\"md5\":\"e0cc9cb77d9e0cf275e41e73dba3f988\",\"validDate\":\"\",\"changeLog\":\"\",\"status\":\"\"},\"msg\":\"操作成功\"}";
const headers = { "Content-Type": __rtContentType };
const output = { status: "HTTP/1.1 200 OK", headers };
output.body = __rtBody;
$done(output);
