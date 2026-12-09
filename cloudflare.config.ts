import { defineConfig } from "cf/config";

export default defineConfig({
  accountId: "bc9d7083b09ad19fdbe89d192be52ac6",
  worker: {
    name: "cineorder-v3-staging",
    entrypoint: "./src/worker.js",
    compatibilityDate: "2026-12-09",
    workersDev: true,
    previewUrls: false,
    logpush: false,
    observability: { enabled: false },
  },
});
