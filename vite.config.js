import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { imageDimensionsPlugin } from "./scripts/image-dimensions.mjs";

export default defineConfig({ base: "/", plugins: [tailwindcss(), imageDimensionsPlugin()] });
