import { defineConfig, lazyPlugins } from "vite-plus";
import react from "@vitejs/plugin-react";
import { offlineBuild } from "./scripts/offline-build";

const pagesBasePath = process.env.PAGES_BASE_PATH;
if (pagesBasePath !== undefined && !/^\/?ranger-quest\/?$/.test(pagesBasePath))
  throw Error("Use the dedicated /ranger-quest/ deployment path.");

export default defineConfig(() => ({
  fmt: { ignorePatterns: ["temp/**", "research/**", "dist/**", "public/**"] },
  lint: {
    ignorePatterns: ["temp/**", "research/**", "dist/**", "public/**"],
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
  base: "/ranger-quest/",
  plugins: lazyPlugins(() => [react(), offlineBuild()]),
  server: {
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/.routes.local/**",
        "**/temp/**",
        "**/research/**",
        "**/*.gpx",
        "**/dist-private/**",
      ],
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    target: ["es2020", "safari15.4"],
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: "field-guide", test: /\/src\/data\/guide\.json$/ }],
        },
      },
    },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
  },
}));
