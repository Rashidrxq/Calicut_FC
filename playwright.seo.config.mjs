import { defineConfig } from "@playwright/test";
export default defineConfig({
 testDir:"./tests",testMatch:"local-seo.spec.js",
 timeout:60000,workers:2,retries:0,
 reporter:[["list"],["html",{open:"never"}]],
 use:{baseURL:"http://127.0.0.1:4173",headless:true,reducedMotion:"reduce",trace:"retain-on-failure"},
 webServer:{command:"node scripts/serve-dist.mjs",url:"http://127.0.0.1:4173",reuseExistingServer:false,timeout:30000}
});
