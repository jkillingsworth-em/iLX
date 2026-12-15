#!/usr/bin/env node
/**
 * Post-build fix for the Vercel routing config Nitro writes
 * (.vercel/output/config.json). Runs as part of `npm run build`.
 *
 * Nitro marks every `/assets/*` URL "public, max-age=31536000, immutable"
 * *before* Vercel checks whether the file exists. A request for a script that
 * isn't in this deployment (an old tab asking for the previous release's
 * files) falls through to the app server, comes back as a 404 HTML page — and
 * still carries the one-year immutable header. Browsers keep that cached
 * error, so the app stays dead on that machine until a hard refresh.
 *
 * This moves the long cache header into Vercel's `hit` phase (only files that
 * exist get it) and answers missing `/assets/*` with a plain 404 that must not
 * be stored.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isMainModule, projectRoot } from "./with-app-env.mjs";

export const CONFIG_REL_PATH = ".vercel/output/config.json";
const IMMUTABLE = "public, max-age=31536000, immutable";

const isLongCache = (value) => typeof value === "string" && /immutable/i.test(value);

function cacheHeaderOf(route) {
  if (!route?.headers) return undefined;
  const key = Object.keys(route.headers).find((k) => k.toLowerCase() === "cache-control");
  return key ? route.headers[key] : undefined;
}

/** Returns a new config; never mutates the input. Idempotent. */
export function fixAssetCaching(config, assetsPrefix = "/assets/") {
  const routes = Array.isArray(config?.routes) ? config.routes : [];
  const src = `${assetsPrefix}(.*)`;
  const fsIndex = routes.findIndex((r) => r.handle === "filesystem");
  if (fsIndex < 0 || routes.some((r) => r.handle === "hit")) return config;

  // Drop the pre-filesystem "cache everything under /assets forever" rules.
  const before = routes
    .slice(0, fsIndex)
    .filter((r) => !(r.src === src && isLongCache(cacheHeaderOf(r)) && !r.dest && !r.status));
  const after = routes.slice(fsIndex + 1);

  const missRoute = {
    src,
    status: 404,
    headers: { "cache-control": "no-store" },
  };
  const hitRoutes = [{ handle: "hit" }, { src, headers: { "cache-control": IMMUTABLE }, continue: true }];

  return {
    ...config,
    routes: [...before, { handle: "filesystem" }, missRoute, ...after, ...hitRoutes],
  };
}

function main() {
  const path = join(projectRoot(), CONFIG_REL_PATH);
  if (!existsSync(path)) {
    console.log(`[vercel-asset-cache] ${CONFIG_REL_PATH} not found — nothing to fix.`);
    return;
  }
  const config = JSON.parse(readFileSync(path, "utf8"));
  const fixed = fixAssetCaching(config);
  if (fixed === config) {
    console.log("[vercel-asset-cache] already fixed or no filesystem phase — unchanged.");
    return;
  }
  writeFileSync(path, `${JSON.stringify(fixed, null, 2)}\n`);
  console.log("[vercel-asset-cache] /assets/* is cached long only when the file exists.");
}

if (isMainModule(import.meta.url)) main();
