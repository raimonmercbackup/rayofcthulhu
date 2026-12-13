import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "ray-of-cthulhu",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-13",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      DB: bindings.d1({
        id: "b75efb08-eccf-4b30-95d4-8a8fd266f5ae",
        name: "ray-of-cthulhu-db",
      }),
    },
  }),
});
