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

test("report endpoint serves reports and rejects path traversal", async () => {
  const server = app.listen(0);
  try {
    const ok = await request(server, "GET", "/api/report?name=madrid-014.txt");
    assert.strictEqual(ok.status, 200);
    const missing = await request(server, "GET", "/api/report?name=nope.txt");
    assert.strictEqual(missing.status, 404);
    for (const name of ["../package.json", "..%2Fpackage.json", "%2Fetc%2Fpasswd", "..%2Freports%2F..%2Fpackage.json"]) {
      const res = await request(server, "GET", "/api/report?name=" + name);
      assert.strictEqual(res.status, 400, name);
    }
    // Normalizes back inside the reports directory, so it is legitimately served.
    const inDir = await request(server, "GET", "/api/report?name=..%2Freports%2Fmadrid-014.txt");
    assert.strictEqual(inDir.status, 200);
    assert.strictEqual((await request(server, "GET", "/api/report")).status, 400);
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
