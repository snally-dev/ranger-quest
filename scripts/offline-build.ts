import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite-plus";

export function offlineBuild(): Plugin {
  let output: string;
  let base: string;
  return {
    name: "ranger-quest-offline",
    apply: "build",
    configResolved(config) {
      output = resolve(config.root, config.build.outDir);
      base = config.base;
    },
    async closeBundle() {
      const template = await readFile(
        fileURLToPath(new URL("./service-worker.js", import.meta.url)),
        "utf8",
      );
      const manifestPath = join(output, "branding/manifest.webmanifest");
      const manifest = JSON.parse(await readFile(manifestPath, "utf8")) as Record<string, unknown>;
      await writeFile(
        manifestPath,
        JSON.stringify({ ...manifest, id: base, start_url: base, scope: base }, null, 2) + "\n",
      );
      const entries = await readdir(output, { recursive: true, withFileTypes: true });
      const files = entries
        .filter((entry) => entry.isFile())
        .map((entry) => relative(output, join(entry.parentPath, entry.name)).split(sep).join("/"))
        .filter((path) => path !== "sw.js")
        .sort();
      const hash = createHash("sha256").update(template);
      const integrity: Record<string, string> = {};
      for (const file of files) {
        // Vite copies everything in public/, including ignored local backups.
        // Fail before Pages can upload or the worker can cache an unexpected file.
        if (
          !/^(?:index\.html|NOTICE\.txt|branding\/manifest\.webmanifest|assets\/[\w.-]+\.(?:js|css|woff2)|(?:art|badges|maps|branding)\/[\w-]+\.(?:webp|svg|png))$/.test(
            file,
          )
        )
          throw Error("Unexpected file in public build: " + file);
        const bytes = await readFile(join(output, file));
        integrity[file] = "sha256-" + createHash("sha256").update(bytes).digest("base64");
        hash.update(file).update(integrity[file]);
      }

      await writeFile(
        join(output, "sw.js"),
        `const BUILD_ID = ${JSON.stringify(hash.digest("hex").slice(0, 16))};\n` +
          `const BUILD_FILES = ${JSON.stringify(integrity)};\n` +
          template,
      );
    },
  };
}
