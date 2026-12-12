import { defineConfig } from "vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { bundleRightsAuditPlugin } from "./scripts/bundle-rights-audit.js";

export default defineConfig({ plugins: [cloudflare(), bundleRightsAuditPlugin()] });
