import {fileURLToPath, URL} from "node:url"
import react from "@vitejs/plugin-react"

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url))

const fakeEnv = {
  VITE_APP_NAME: "test",
  VITE_REQUEST_BASE_URL: "/api",
  VITE_ROUTE_MODE: "hash",
  VITE_ROUTE_BASE_URL: "/",
  VITE_ASSETS_BASE_URL: "/",
  VITE_TITLE: "test",
}

export default {
  plugins: [react()],
  resolve: {
    alias: [
      {find: /^@web-frame$/, replacement: r("./web-frame/index.tsx")},
      {find: /^@web-frame\//, replacement: r("./web-frame") + "/"},
      {find: /^@\//, replacement: r("./src") + "/"},
    ],
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    passWithNoTests: true,
    setupFiles: ["./vitest.setup.ts"],
  },
  define: {
    "import.meta.env": fakeEnv,
  },
}
