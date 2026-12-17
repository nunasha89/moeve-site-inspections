const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const app = require("../server");

function request(server, method, path, body) {
  return new Promise((resolve, reject) => {
    const { port } = server.address();
    const req = http.request({ port, method, path, headers: { "Content-Type": "application/json" } }, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => resolve({ status: res.statusCode, body: data }));
    });
    req.on("error", reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

test("report endpoint serves valid reports and rejects traversal", async () => {
  const server = app.listen(0);
  try {
    const ok = await request(server, "GET", "/api/report?name=madrid-014.txt");
    assert.strictEqual(ok.status, 200);
    const missing = await request(server, "GET", "/api/report?name=nope.txt");
    assert.strictEqual(missing.status, 404);
    for (const q of [
      "name=../package.json",
      "name=..%2Fpackage.json",
      "name=%2Fetc%2Fpasswd",
      "name=..",
      "name=",
      "name=a%00b",
      "name=a&name=b",
      "",
    ]) {
      const res = await request(server, "GET", "/api/report" + (q ? "?" + q : ""));
      assert.strictEqual(res.status, 400, q);
    }
  } finally {
    server.close();
  }
});

test("health, list and create work", async () => {
  const server = app.listen(0);
  try {
    assert.strictEqual((await request(server, "GET", "/health")).status, 200);
    const list = JSON.parse((await request(server, "GET", "/api/inspections")).body);
    assert.ok(list.length >= 2);
    const bad = await request(server, "POST", "/api/inspections", { site: "x" });
    assert.strictEqual(bad.status, 400);
    const ok = await request(server, "POST", "/api/inspections", { site: "Station 200", inspector: "T. Test" });
    assert.strictEqual(ok.status, 201);
  } finally {
    server.close();
  }
});
