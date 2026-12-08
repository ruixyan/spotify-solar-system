import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { GET as featuresHandler } from "./api/features.js";

// During `npm run dev`, answer /api/features with the same function Vercel runs
// in production, so the app works the same locally and when deployed.
function localApi(env) {
  return {
    name: "local-api",
    configureServer(server) {
      // The function reads the key from process.env, like it does on Vercel
      process.env.RAPIDAPI_KEY ??= env.RAPIDAPI_KEY;

      server.middlewares.use("/api/features", async (req, res) => {
        // Turn Node's request into a standard Request, run the function,
        // then copy its Response back
        const response = await featuresHandler(new Request(`http://localhost${req.originalUrl}`));
        res.statusCode = response.status;
        response.headers.forEach((value, name) => res.setHeader(name, value));
        res.end(await response.text());
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  // "" loads every variable in .env, not just VITE_ ones. RAPIDAPI_KEY has no
  // VITE_ prefix on purpose: Vite never puts it into the browser code.
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), localApi(env)]
  };
});
