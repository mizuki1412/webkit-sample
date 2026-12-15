import {defineConfig} from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import {fileURLToPath, URL} from "node:url"
import {getEnv} from "./web-frame/plugin/vite-helper.ts"
import {viteAddIcon} from "./web-frame/plugin/vite-add-icon.ts"

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url))

const plugins = [react(), tailwindcss()]
viteAddIcon(plugins)

export default defineConfig({
  base: getEnv("VITE_ASSETS_BASE_URL") || "/",
  resolve: {
    alias: [
      // 精确匹配 @web-frame（目录入口 index.tsx）
      {find: /^@web-frame$/, replacement: r("./web-frame/index.tsx")},
      {find: /^@web-frame\//, replacement: r("./web-frame") + "/"},
      {find: /^@\//, replacement: r("./src") + "/"},
    ],
  },
  server: {
    host: "0.0.0.0",
    proxy: {
      // 与 go-frame 对齐：rest.port 默认 10000，rest.base 默认空。
      // 后端若配置了 rest.base（如 /server），用 VITE_PROXY_TARGET 覆盖目标即可：
      //   VITE_PROXY_TARGET=http://127.0.0.1:10000/server
      "/api": {
        target: getEnv("VITE_PROXY_TARGET") || "http://127.0.0.1:10000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
  plugins,
})
