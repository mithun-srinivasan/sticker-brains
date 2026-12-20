import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Two pages: the sticker wall at / and the Puzzle Kadai campaign at /shebuilds/
export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: ["index.html", "shebuilds/index.html"] } },
});
