import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/postcss";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [reactRouter(), tsconfigPaths()],
  base: "/",
  // Sass deprecates @import, but Tailwind is loaded with it
  css: {
    // Tailwind's Vite plugin skips .scss files, so it runs after Sass instead
    postcss: { plugins: [tailwindcss()] },
    preprocessorOptions: { scss: { silenceDeprecations: ["import"] } },
  },
  server: {
    host: "0.0.0.0",
    port: 7000,
    watch: {
      usePolling: true,
    },
  },
  resolve:
    process.env.NODE_ENV === "development"
      ? {}
      : {
          alias: {
            "react-dom/server": "react-dom/server.node",
          },
        },
});
