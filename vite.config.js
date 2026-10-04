import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Same variable names, port and output folder as before the move from Create React App
  envPrefix: "REACT_APP_",
  server: { port: 3000 },
  build: { outDir: "build" },
});
