import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.js";

const origin = "https://cineorder-v3-staging.cineorder-top.workers.dev";
test("homepage placeholder is not indexable or cacheable", async () => {
  const response = worker.fetch(new Request(origin));
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "Cineorder V3 staging — placeholder only");
  assert.equal(response.headers.get("X-Robots-Tag"), "noindex, nofollow");
  assert.equal(response.headers.get("Cache-Control"), "no-store");
});
test("health identifies staging", async () => {
  const response = worker.fetch(new Request(origin + "/health"));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {status: "ok", environment: "staging"});
});
test("unknown path returns 404", () => {
  assert.equal(worker.fetch(new Request(origin + "/missing")).status, 404);
});
