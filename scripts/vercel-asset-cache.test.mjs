import assert from "node:assert/strict";
import { test } from "node:test";
import { fixAssetCaching } from "./vercel-asset-cache.mjs";

// What Nitro's vercel preset writes today.
const NITRO_CONFIG = {
  version: 3,
  routes: [
    { headers: { "cache-control": "public, max-age=31536000, immutable" }, src: "/assets/(.*)" },
    { handle: "filesystem" },
    { src: "/(.*)", dest: "/__server" },
  ],
};

test("long cache applies only to files that exist; missing assets are a no-store 404", () => {
  const { routes } = fixAssetCaching(NITRO_CONFIG);
  assert.deepEqual(routes, [
    { handle: "filesystem" },
    { src: "/assets/(.*)", status: 404, headers: { "cache-control": "no-store" } },
    { src: "/(.*)", dest: "/__server" },
    { handle: "hit" },
    { src: "/assets/(.*)", headers: { "cache-control": "public, max-age=31536000, immutable" }, continue: true },
  ]);
});

test("the missing-asset 404 is matched before the app server catch-all", () => {
  const { routes } = fixAssetCaching(NITRO_CONFIG);
  const miss = routes.findIndex((r) => r.status === 404);
  const server = routes.findIndex((r) => r.dest === "/__server");
  assert.ok(miss >= 0 && miss < server);
});

test("is idempotent and does not mutate its input", () => {
  const copy = structuredClone(NITRO_CONFIG);
  const once = fixAssetCaching(NITRO_CONFIG);
  assert.deepEqual(NITRO_CONFIG, copy);
  assert.equal(fixAssetCaching(once), once);
});

test("leaves a config without a filesystem phase alone", () => {
  const config = { version: 3, routes: [{ src: "/(.*)", dest: "/__server" }] };
  assert.equal(fixAssetCaching(config), config);
});
