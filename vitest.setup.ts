import {configKitInit} from "@web-frame/store"

// config 文件自身不能在 alias 生效前 import @web-frame，因此初始化放这里。
configKitInit({
  VITE_APP_NAME: "test",
  VITE_REQUEST_BASE_URL: "/api",
  VITE_ROUTE_MODE: "hash",
  VITE_ROUTE_BASE_URL: "/",
  VITE_ASSETS_BASE_URL: "/",
  VITE_TITLE: "test",
})
