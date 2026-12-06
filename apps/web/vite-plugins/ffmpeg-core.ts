import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
import type { Plugin } from "vite";

/**
 * EduProstir: serves the ffmpeg.wasm core under `ffmpeg-core/` from the app itself, so the media import fallback
 * never downloads code from a CDN. Fetched only when a file needs the fallback (packages/core/src/media/ffmpeg-fallback.ts).
 */
export const FFMPEG_CORE_FILES = ["ffmpeg-core.js", "ffmpeg-core.wasm"] as const;

const MIME: Record<string, string> = { ".wasm": "application/wasm", ".js": "text/javascript" };

function coreDir(root: string): string {
  const require = createRequire(join(root, "..", "..", "packages", "core", "package.json"));
  return dirname(require.resolve("@ffmpeg/core/dist/esm/ffmpeg-core.js"));
}

export function ffmpegCorePlugin(isDesktop: boolean): Plugin {
  let dir = "";
  return {
    name: "edu-ffmpeg-core",
    configResolved(config) {
      dir = coreDir(config.root);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = (req.url ?? "").split("?")[0].replace(/^\/ffmpeg-core\//, "");
        if (!req.url?.startsWith("/ffmpeg-core/") || !(FFMPEG_CORE_FILES as readonly string[]).includes(name)) return next();
        res.setHeader("Content-Type", MIME[name.slice(name.lastIndexOf("."))] ?? "application/octet-stream");
        res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
        res.end(readFileSync(join(dir, name)));
      });
    },
    generateBundle() {
      if (isDesktop) return;
      for (const name of FFMPEG_CORE_FILES) this.emitFile({ type: "asset", fileName: `ffmpeg-core/${name}`, source: readFileSync(join(dir, name)) });
    },
  };
}
