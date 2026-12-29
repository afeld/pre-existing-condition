import { defineConfig } from "vite";

export default defineConfig({
  // Relative asset paths, so the build works when served from a subdirectory.
  base: "./",
  build: {
    rolldownOptions: {
      input: [
        "./index.html",
        "./health-insurance.html",
        "./healthcare-costs.html",
      ],
    },
  },
});
