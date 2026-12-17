# WebKit Sample — Agent Guide

go-frame 后端的新项目工程模板（新项目以此为工程基础起步，同时充当 web-frame 框架的示例与测试载体）。**框架层是独立 git 仓库 web-frame，以内嵌独立仓库方式放在项目根下的 `web-frame/`（父仓库 .gitignore，各项目各自 clone 一份），其分层规则、适配器契约、go-frame 对接约定、新项目引导/升级工作流见 `web-frame/AGENTS.md`（适配器契约与 go-frame 对接细则分别在 `web-frame/backend/AGENTS.md` 与 `web-frame/backend/go-frame/AGENTS.md`）**——改框架、接新后端、起新项目先读它；本文件只记本仓库自身的事项。

## Stack

React 19 + TypeScript（strict）+ Vite 8 (Rolldown) + Tailwind CSS 4 + antd v6；框架层 web-frame 为内嵌独立仓库（vite 零特殊配置）。

## Setup

```bash
git clone <web-frame-repo> web-frame   # 框架仓库嵌套在项目内（父仓库已 ignore）
npm i
```

## Dev & Build

```bash
npm run dev        # vite --mode dev       → loads .env + .env.dev
npm run build      # vite build --mode pro → loads .env + .env.pro
npm run typecheck  # tsc --noEmit
npm run lint       # oxlint（0 error 才算过）
npm run test       # vitest run（sample 自有测试；框架单测在 web-frame/ 下 npm test）
```

Vite 8（非 v5），config at `vite.config.ts`；vitest config at `vitest.config.ts`。`vite.config.ts` 里 import web-frame 插件要带 `.ts` 扩展名（Vite 8 native config loader 要求）。

## Architecture

- **Entry**: `src/main.tsx` → `setupWebkit({env, backend: goFrameBackend, routes})` + `createRoot(<WebkitApp router/>)`（web-frame 标准装配入口）。
- **App shell**: `WebkitApp`（web-frame/index.tsx）— ConfigProvider(zh_CN) + antd `App` + `RouterProvider`；`AntdBridge` 把 message 注入请求层。
- **Router**: `src/router/index.tsx` 定义 `WebkitRoute[]`，布局组件取框架自带 `KitLayoutAdminTabs`（`@web-frame/components-layout`，亮色品牌卡侧栏 + 顶栏标签页，内嵌 keep-alive/user-center）。页面用 `React.lazy` 按路由分包。
- **鉴权默认值**：示例项目默认未接后端，**dev 全站免登录由 `.env.dev` 的 `VITE_AUTH_DISABLE=true` 控制**（不再用布局父路由 meta 传染；`routes.test.ts` 固化"父路由不得声明 authDisable"）。接真实 go-frame 后端时删除该环境变量恢复登录拦截——登录拦截同时承载会话水合：token 只存内存（不落 Web Storage），刷新后靠 `checkUserLogin` 用 HttpOnly cookie 请求 `GET /user/info` 回填，跳过拦截的页面刷新后没有内存 token，写请求会因缺 Authorization 头被服务端 CsrfGuard 拒绝。
- **标签页保活**：`KitLayoutAdminTabs`（web-frame）用 `useLayoutTabs` 管理入签/关签，`<KeepAliveOutlet activeName aliveNames>` 按**路由 name** 缓存页面（切签不重建、关签卸载）。布局的当前路由取自 `useRouteInfo()`（`useMatches()`，与 outlet 同帧）。
- **Business api**: `src/api/`（示范见 `test.ts`：实体 CRUD 五件套 + 每端点具名函数 + TypeScript 类型；查询 GET+`showMsg:false`，写操作默认 showMsg，数组参数显式 JSON），页面不裸发 axios。
- **Views**: admin 视图 `src/views/`（TSX）；`views-app/`（Vant 移动端模板）已随 Vue 版删除，需要时按 antd-mobile 新建。

## web-frame 内嵌仓库注意事项

- **升级框架**：`cd web-frame && git pull`；**改框架**：直接在 `web-frame/` 里改（独立仓库，commit 后 push），见其 AGENTS.md。
- **不要把 `web-frame/` 提交进本仓库**（已 .gitignore）；给框架新增第三方依赖时同步装进框架仓库 devDeps（其单测环境用）。
- `web-frame/tailwind.css` 的 `@source "./"` 不可删：框架目录被 .gitignore，tailwind v4 自动检测会跳过它，靠该登记扫描框架 class。
- web-frame 是源码形态（不打包、无 main/exports）；宿主用 `@web-frame` alias 引入，`tsconfig.json` 的 paths 同步指向 `web-frame/*`。

## Backend (go-frame)

- 后端为 `go-frame`（默认 `rest.port=10000`、`rest.base` 空）；dev 代理 `/api → VITE_PROXY_TARGET || http://127.0.0.1:10000`。生产走同源 nginx 反代（若后端配了 `rest.base` 则反代目标为 `/server`）。
- 响应信封/401/403 语义、登出顺序、parsePage 分页、payloadCryptoEnable 报文加密、权限镜像同步——全部见 `web-frame/backend/go-frame/AGENTS.md`。
- 本模板默认未开启报文加密；需要时在 `src/main.tsx` 调 `payloadCryptoEnable()`（自 `@web-frame/backend/go-frame` 引入）。

## 安全与会话（web-frame 2026-12-06 漏洞修复后）

> 示例项目默认未接后端、dev 全站免登录（`VITE_AUTH_DISABLE=true`）；**本节契约在接真实 go-frame 后端时生效**，届时删除该环境变量并反转 routes.test.ts 对应用例。

- **会话凭证只存内存**：`storeUserInfo.token` 不写 localStorage/sessionStorage（旧版本遗留键由 `initToken` 清理）；刷新后 `checkUserLogin` 用 HttpOnly cookie 请求 `GET /user/info` 回填 user/token。
- **写请求必须带请求头令牌**：服务端 `middleware.CsrfGuard` 对只带 cookie 的 POST/PUT/DELETE 返回 401（防 CSRF）。业务代码一律走 `request()`/`upload()`（自动带 Authorization），不要裸 `fetch` 或原生表单提交写请求；浏览器直开的 GET 下载地址不受影响。
- **状态变更一律 POST**（删除/更新/流转），GET 只做查询——GET 会被预取/缓存/日志采集误触发。
- **不要在路由守卫完成前发写请求**：刷新后首次进入受保护路由时内存里还没有 token，等 `checkUserLogin` 完成后再发。
- 服务端配套（go-frame）：`main.go` 在权限守卫前挂 `middleware.CsrfGuard`（登录/登出/验证码四个精确路径豁免）；会话 cookie 为 HttpOnly + SameSite=Lax（TLS 下 Secure）；请求体默认不落日志（`rest.logRequestBody: false`）。

## Sample 专属约定

- `src/after.css`：tailwind 之上的覆盖样式（含基础 UI 参数的 `:root` 覆盖位，见文件头注释），在 `src/main.tsx` 于 tailwind 之后引入——顺序保证覆盖生效。全局样式在 `src/after.css` 与 `src/heroui.css`（HeroUI 接缝）；页面视觉用 Tailwind class。`_btn_success`/`_btn_warn` 已上移至 web-frame/tailwind.css。
- 富文本为 Tiptap v3（web-frame `kit-rich-text.tsx`）；工具栏为 antd 图标按钮，图片按钮/粘贴/拖拽统一走后端上传。
- `vite-plugin-svg-icons` 扫 `src/assets/icons/`，图标组件用 `<KitIcon>`（web-frame/assets/icons/common 有公共 svg，用时复制过来）。
- 重库（tiptap/echarts）在用到它的页面局部 import（`@web-frame/components/kit-rich-text` / `kit-echart`），避免整库进首屏主包。
- Tests: vitest（`src/**/*.test.ts`；现有 `src/router/routes.test.ts` 固化路由 name 唯一、父路由不得声明 authDisable、菜单路由 name/menuTitle 完整）；框架测试随 web-frame 仓库。lint: oxlint（`.oxlintrc.json`）；typecheck: `tsc --noEmit`；Prettier (`semi: false`)。
- React 19 StrictMode 下 effect 会双执行：第三方库包装（tiptap/echarts/pickr）必须在 effect 清理时销毁实例，并在调用前检查 `isDestroyed`（kit-rich-text 已处理 tiptap 的 schema null 崩溃）。

## 页面工程经验沉淀

跨项目通用的联调踩坑沉淀；写页面时直接遵守：

- **请求与 api 层**
  - `request` 返回 axios response，**信封在 `.data`**：`const ret = (await apiX()).data` 再读 `ret.data/ret.total`。
  - 数组参数：go-frame 适配器已设 `qsOptions={arrayFormat:"repeat"}`，form/GET 数组直接可绑；复杂结构/保险起见仍显式 JSON（`src/api/test.ts` 有示范）。
- **列表页统一模式**：`const [loading, run] = useLoading(fn)` + `KitPaginationPage`（服务端分页用 `ref.refresh(1)` 初始加载，组件不自动首载）；表格列用 `utils/antd` 的 `antSortDate/antRenderDate/antTableFilter` 工厂。
- **antd v6 坑**
  - `filterDropdown` 的参数不带 `column`：自定义筛选面板标题由调用方传 `<KitTableCustomFilter params={params} title="列名">`；`filterIcon` 需自己给（否则不显示漏斗）。
  - `message/modal/confirm` 走 `App.useApp()`（web-frame 的 `useConfirm` 已封装）；不要在组件外 import 静态 message。
  - `Table onChange(pagination, filters, sorter, extra)` 四参；服务端分页自行维护 `pagination` 状态。
  - `Modal` 的 `styles` 语义键没有 `content`，面板样式用 `root`；拖拽用 `modalRender` 包装。
  - 表格固定列会渲染多套表头/表体 DOM，自动化断言不要用全局 `tbody tr`（会被 keep-alive 隐藏页与固定列重复计数），要限定在可见容器内。
- **浏览器环境坑**
  - 宽度自适应不要用 ResizeObserver（内嵌浏览器/后台标签页帧不跑时连初始 observe 都不派发）→ `useEffect` 同步 `getBoundingClientRect` + window resize 监听。
  - 富文本在 StrictMode 下会 mount→unmount→mount：Effect 里访问 editor 前先判 `editor.isDestroyed`。

## UI 落地流程（design/ 原图 → demo → 移植）

- **基础 UI 参数由 web-frame @theme 统一提供**：字号刻度、语义色、表面色、圆角与动效令牌全部零配置继承；页面不手写 rgba 与硬编码色值。项目级覆盖只在 `src/after.css` 用 `:root` 重声明同名变量（改主题色须与 ConfigProvider token 双处同步）。**antd 组件保持默认样式**（不动 antd 主题 token）。
- 两个阶段指令（本仓库工作区技能 `.zcode/skills/`）：UI 原图放 `design/assets/` → **`/ui2demo`**（读图产出 `design/demo/<页名>/index.html`：单文件 + Tailwind CDN、纯静态，浏览器对照原图审查）→ 人审通过 → **`/demo2src`**（移植进 `src/views/`：布局壳 Tailwind class 原样搬，antd 同款控件换成 antd React 组件，示意数据接 `src/api/`，注册路由）。
- 页面级视觉只落在 Tailwind class 与页面 CSS；全局层不改——tailwind 入口在 web-frame 内，`src/after.css` 只用于基础参数覆盖与全局覆盖样式。

## Prettier

```bash
# Only config: semi: false
npx prettier --write .
```
