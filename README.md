# webkit-sample

go-frame 后端配套的前端工程模板（React 19 + TypeScript + Vite 8 + Tailwind 4 + antd v6），框架层 web-frame 以内嵌独立仓库方式放在 `web-frame/`。

```bash
git clone <web-frame-repo> web-frame   # 框架仓库（父仓库已 .gitignore）
npm i
npm run dev
```

依赖说明：
- `fast-glob` 是 `vite-plugin-svg-icons` 需要的
- `crypto-js` / `jsencrypt` 仅在报文加密开启后运行时使用，但适配器的动态 import 在构建期被静态解析，必须安装
- tiptap 各包版本须一致（peer 精确匹配）

# 环境变量说明

`.env` 文件是公共环境变量，`.env.dev` 开发环境，`.env.pro` 生产环境。（自定义环境可以在 `vite build --mode` 指定）

- `VITE_ROUTE_BASE_URL`: router 的前缀。
- `VITE_ROUTE_MODE`: 路由模式（history/hash）。
- `VITE_ASSETS_BASE_URL`: 静态资源前缀，同 vite 的 base。
- `VITE_OSS_PREFIX`: 文件存储/获取的前缀地址。
- `VITE_REQUEST_BASE_URL`: 后端 api 前缀。
- `VITE_APP_NAME`: 应用名（旧版 localStorage token 清理键前缀）。
- `VITE_TITLE` / `VITE_TITLE_APP` / `VITE_TITLE_SIMPLE`: 页面/移动端/折叠侧栏标题。
- `VITE_AUTH_DISABLE`: `true` 时全站免登录（示例项目只在 `.env.dev` 开启；接真实后端时删除）。
- `VITE_PROXY_TARGET`: dev 代理目标覆盖（后端配了 `rest.base` 时用）。

# 模块

## request

- 默认设置请求前缀；`request/upload/download/genGetUrl/qsSerialize`
- `RequestConfig.errShowFunc` 重载函数，错误信息展示（React 装配壳注入 antd message）
- `RequestConfig.errDataHandleFunc` 重载函数，错误拦截（401 跳登录、解密失败接管）
- `RequestConfig.defaultContentType` 默认 body content type（form/json）
- `RequestConfig.defaultKeyCode/defaultKeyMsg/defaultKeyData` 响应信封协议键

## router

- `createWebkitRouter`: react-router 工厂（history/hash）+ 守卫 loader + 菜单构建
- `resolveRouteGuard`: 登录/权限判定（适配器注入 `RouteInterceptorConfig.checkUserLogin`）
- `useRouteInfo/useNavigateByName`: 布局取当前路由、按 name 跳转
- `RouteMetaKey/RouteName`: meta 约定（`menu/menuTitle/menuIcon/menuBelong/menuEx/authFunc/authDisable/parentName`）

菜单与路由绑定；二级菜单所属的一级菜单也存在于路由表中，只是没有 element（纯分组）。

## store（zustand vanilla）

- `configKit`: env 配置装载
- `storeCurrentRoute`: 当前路由（非渲染逻辑消费）
- `storeErrMsg`: 错误通道（submitId 绑定到 KitErrChannel）
- `storeUserInfo`: 用户信息（token 只存内存）
- `getBackend/setBackend`: 适配器注册表

## service

- `useLoading`: 异步执行 + loading 状态
- `useSearch`: 多关键词/拼音本地搜索（防抖）
- `useConfirm`: 命令式确认框（antd App.useApp().modal）
- `echarts-helper`: echarts option 封装

## components

### KitIcon

`vite-plugin-svg-icons` 雪碧图，通过 `<KitIcon name="..."/>` 使用；图标目录 `src/assets/icons`。

### KitModal

可拖拽 Modal（`modalRender`）+ 毛玻璃遮罩 + 错误通道；`confirm` 返回 false 阻止关闭。

### KitPaginationPage

客户端/服务端分页双模式；服务端通过 ref 暴露 `refresh()`，末页删空自动回退。

### KitRichText

Tiptap v3 富文本（无头编辑器 + antd 工具栏），图片走后端上传。

### KitEchart

ECharts 容器（替代 vue-echarts），window resize 自适应。

# 其他说明

- `web-frame/assets/icons` 是公共 svg，使用时复制到 `src/assets/icons`。
- 页面视觉用 Tailwind 语义 token（`@theme` 由 web-frame 提供）；项目覆盖只写 `src/after.css` 的 `:root`。
- 全局布局样式在 `src/layouts/layout-admin.css`。

# 工具库

- react-router 7 / zustand 5 / antd 6 / tiptap 3 / echarts 6
