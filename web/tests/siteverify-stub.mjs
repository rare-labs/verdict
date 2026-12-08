// Stands in for Cloudflare's Siteverify in tests, with the documented test-key behaviour:
// the "always passes" secret accepts the dummy token, everything else fails.
import http from "node:http";

const PASS_SECRET = "1x0000000000000000000000000000000AA";
const DUMMY_TOKEN = "XXXX.DUMMY.TOKEN.XXXX";

http
  .createServer(async (req, res) => {
    if (req.method === "GET") return res.end("ok");
    const form = await new Request("http://x", {
      method: "POST",
      headers: req.headers,
      body: req,
      duplex: "half",
    }).formData();
    const success = form.get("secret") === PASS_SECRET && form.get("response") === DUMMY_TOKEN;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ success, "error-codes": success ? [] : ["invalid-input-response"] }));
  })
  .listen(8788, "127.0.0.1");
