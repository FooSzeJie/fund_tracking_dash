import { defineConfig } from "cf/config"

export default defineConfig({
  worker: {
    name: "fund-tracking-dash",
    compatibilityDate: "2026-12-27",
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      notFoundHandling: "single-page-application",
    },
  },
})
