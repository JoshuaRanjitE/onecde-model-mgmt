import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";


// Served from https://joshuaranjite.github.io/onecde-model-mgmt/
export default defineConfig({
  base: "/onecde-model-mgmt/",
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: "index.html",
        projectData: "project-data/index.html",
      },
    },
  },
});
