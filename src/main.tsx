import "virtual:svg-icons-register"
import {StrictMode} from "react"
import {createRoot} from "react-dom/client"
// antd reset 与 tailwind 由 @web-frame 装配入口引入
import {configKit, setupWebkit, WebkitApp} from "@web-frame"
import {goFrameBackend} from "@web-frame/backend/go-frame"
import {routes} from "@/router"
// tailwind 中覆盖用的 css（必须在框架 css 之后）
import "./after.css"
// HeroUI v3 辅助组件库样式（选择性导入 + antd 色板映射，接缝说明见文件头）
import "./heroui.css"

const {router} = setupWebkit({
  env: import.meta.env,
  backend: goFrameBackend,
  routes,
})

if (configKit.title) {
  document.title = configKit.title
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <WebkitApp router={router} />
  </StrictMode>,
)
