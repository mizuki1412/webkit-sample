# WebKit Sample — Agent Guide

go-frame 后端的新项目工程模板（新项目以此为工程基础起步，同时充当 web-frame 框架的示例与测试载体）。**框架层是独立 git 仓库 web-frame，以内嵌独立仓库方式放在项目根下的 `web-frame/`（父仓库 .gitignore，各项目各自 clone 一份），其分层规则、适配器契约、go-frame 对接约定、新项目引导/升级工作流见 `web-frame/AGENTS.md`（适配器契约与 go-frame 对接细则分别在 `web-frame/backend/AGENTS.md` 与 `web-frame/backend/go-frame/AGENTS.md`）**——改框架、接新后端、起新项目先读它；本文件只记本仓库自身的事项。

## Stack

Vue 3 + Vite 8 (Rolldown) + Tailwind CSS 4 + antdv-next (+ Vant for mobile views)；框架层 web-frame 为内嵌独立仓库（vite 零特殊配置）

## Setup

```bash
git clone git@gitee.com:yingchaojie/web-frame.git web-frame   # 框架仓库嵌套在项目内（父仓库已 ignore）
npm i --force    # required: force install due to peer dep conflicts
```

## Dev & Build

```bash
npm run dev      # npx vite --mode dev       → loads .env + .env.dev
npm run build    # npx vite build --mode pro → loads .env + .env.pro
npm run lint     # oxlint（0 error 才算过）
npm run test     # vitest run（sample 自有测试；框架单测在 web-frame/ 下 npm test）
```

Vite 8 (not v5), config at `vite.config.mjs`; vitest config at `vitest.config.mjs`。

## Architecture

- **Entry**: `src/main.js` → `setupWebkit(app, {env, backend: goFrameBackend, routes})`（web-frame 标准装配入口）
- **App shell**: `src/App.vue` — wraps `<router-view>` in antdv's `a-config-provider` + `a-app`（中文 locale 在此设置）
- **Router**: `src/router/index.js` 定义路由表，布局组件取 `src/layouts/layout-admin.vue`（独立实现：品牌卡侧栏 + 顶栏标签页；消费 web-frame 的 storePageMenu 与 user-center）。**示例项目默认未接后端：布局父路由声明 `authDisable` 全站免登录**（vue-router 父路由 meta 会被子路由继承，一处声明全部生效；routes.test.js 固化此默认）。**接真实 go-frame 后端时删除该声明恢复登录拦截**——登录拦截同时承载会话水合：token 只存内存（不落 Web Storage），刷新后靠 `checkUserLogin` 用 HttpOnly cookie 请求 `GET /user/info` 回填，跳过拦截的页面刷新后没有内存 token，写请求会因缺 Authorization 头被服务端 CsrfGuard 拒绝。
- **标签页保活**：`layout-admin.vue` 的标签栏对已入签页面做 keep-alive（切签不重建、关签销毁缓存）；入签页面的**组件名必须等于路由名**（文件名推断不一致的视图用 `defineOptions({ name: 路由名 })` 声明，如 table-normal.vue → `table_normal`），否则 keep-alive include 匹配不上、缓存失效。该约定由 `src/router/routes.test.js` 回归测试固化。
- **Business api**: `src/api/`（示范见 `test.js`：实体 CRUD 五件套 + 每端点具名函数 + 契约注释；查询 GET+`showMsg:false`，写操作默认 showMsg，数组参数显式 JSON），页面不裸发 axios
- **Views**: admin 视图 `src/views/`，移动端视图 `src/views-app/`（Vant；模板预留，未接路由）

## web-frame 内嵌仓库注意事项

- **升级框架**：`cd web-frame && git pull`；**改框架**：直接在 `web-frame/` 里改（独立仓库，commit 后 push），见其 AGENTS.md。
- **不要把 `web-frame/` 提交进本仓库**（已 .gitignore）；给框架新增第三方依赖时同步装进框架仓库 devDeps（其单测环境用）。
- `web-frame/tailwind.css` 的 `@source "./"` 不可删：框架目录被 .gitignore，tailwind v4 自动检测会跳过它，靠该登记扫描框架 class。

## Backend (go-frame)

- 后端为 `go-frame`（默认 `rest.port=10000`、`rest.base` 空）；dev 代理 `/api → VITE_PROXY_TARGET || http://127.0.0.1:10000`。生产走同源 nginx 反代（若后端配了 `rest.base` 则反代目标为 `/server`）。
- 响应信封/401/403 语义、登出顺序、parsePage 分页、payloadCryptoEnable 报文加密、权限镜像同步——全部见 `web-frame/backend/go-frame/AGENTS.md`。
- 本模板默认未开启报文加密；需要时在 `src/main.js` 调 `payloadCryptoEnable()`（自 `/web-frame/backend/go-frame` 引入）。

## 安全与会话（web-frame 2026-12-06 漏洞修复后）

> 示例项目默认未接后端、全站免登录（布局父路由 `authDisable`）；**本节契约在接真实 go-frame 后端时生效**，届时删除父路由的 `authDisable` 并反转 routes.test.js 中对应用例。

- **会话凭证只存内存**：`storeUserInfo.token` 不写 localStorage/sessionStorage（旧版本遗留键由 `initToken` 清理）；刷新后 `checkUserLogin` 用 HttpOnly cookie 请求 `GET /user/info` 回填 user/token。
- **写请求必须带请求头令牌**：服务端 `middleware.CsrfGuard` 对只带 cookie 的 POST/PUT/DELETE 返回 401（防 CSRF）。业务代码一律走 `request()`/`upload()`（自动带 Authorization），不要裸 `fetch` 或原生表单提交写请求；浏览器直开的 GET 下载地址不受影响。
- **状态变更一律 POST**（删除/更新/流转），GET 只做查询——GET 会被预取/缓存/日志采集误触发。
- **不要在路由守卫完成前发写请求**：刷新后首次进入受保护路由时内存里还没有 token，等 `checkUserLogin` 完成后再发。
- 服务端配套（go-frame）：`main.go` 在权限守卫前挂 `middleware.CsrfGuard`（登录/登出/验证码四个精确路径豁免）；会话 cookie 为 HttpOnly + SameSite=Lax（TLS 下 Secure）；请求体默认不落日志（`rest.logRequestBody: false`）。

## Sample 专属约定

- `src/after.css`：tailwind 之上的覆盖样式（含基础 UI 参数的 `:root` 覆盖位，见文件头注释），在 `src/main.js` 于 tailwind 之后引入——顺序保证覆盖生效。
- 富文本为 Tiptap（web-frame `kit-rich-text.vue`，v3；工具栏为 antdv 图标按钮，图片按钮/粘贴/拖拽统一走后端上传）；`vite-plugin-svg-icons` 扫 `src/assets/icons/`，图标组件用 `<KitIcon>`（web-frame/assets/icons/common 有公共 svg，用时复制过来）。
- 重库（tiptap/echarts）在用到它的页面局部 import，避免整库进首屏主包——Bundle 纪律详见 web-frame/AGENTS.md。
- Tests: vitest（`src/**/*.test.js`；现有 `src/router/routes.test.js` 固化 keep-alive 组件名约定与「布局父路由不得声明 authDisable」安全约定；框架测试随 web-frame 仓库）；lint: oxlint（`.oxlintrc.json`）；无 typecheck — Prettier (`semi: false`)。

## 页面工程经验沉淀（2026-11-18）

跨项目通用的联调踩坑沉淀；写页面时直接遵守：

- **请求与 api 层**
  - `request` 返回 axios response，**信封在 `.data`**：`const ret = (await apiX()).data` 再读 `ret.data/ret.total`。
  - 数组参数：go-frame 适配器已设 `qsOptions={arrayFormat:"repeat"}`，form/GET 数组直接可绑；复杂结构/保险起见仍显式 JSON（`src/api/test.js` 有示范）。
  - api 层模式照 `src/api/test.js`。
- **列表页统一模式**：`filter` reactive + `const run = fn => useLoading(loading, fn)()`（**不要**解构 `{run}`）+ 服务端分页 `kit-pagination-page :from-server="true" :page-server-handle` 返回 `parsePage(ret, page, pageSize)`，`onMounted` 里 `pageRef.refresh(1)`（组件不会自动首载）。useLoading 的 loading 必须是 **ref**（reactive 对象字段会被解包成布尔，包裹静默失效）。
- **antdv-next 三个坑**
  - Modal 在 onMounted 同步置 `open` 会 portal 渲染不出（连外壳都没有）→ 自动开弹窗一律 `setTimeout(fn, 50)`；按钮点击打开不受影响。
  - `a-table @change="fn(a, $event)"` 只会拿到第一个参数（分页对象），filters 丢失 → 写 `@change="(...args) => fn(...args)"`。
  - 横向滚动只能写 `:scroll="{x:N}"` **对象**（字符串属性 `scroll-x="1100"` 不生效）；`scroll.x` 必须 ≥ 定宽列合计；每表只留一列自适应（其余定宽含 ellipsis），表头宽 ≈ 字数×14 + padding(small 16/middle 32)，带排序/筛选图标再加 ~20。
- **浏览器环境坑**
  - 模板里调用的辅助函数必须在 script setup 定义——未定义时 setup 抛错、**整页空白但别的路由正常**，vite 编译与 oxlint 均不报，只能靠运行时定位。
  - 宽度自适应不要用 ResizeObserver（内嵌浏览器/后台标签页帧不跑时连初始 observe 都不派发）→ `onMounted` 同步 `getBoundingClientRect` + window resize 监听。

## UI 落地流程（design/ 原图 → demo → 移植）

- **基础 UI 参数由 web-frame @theme 统一提供**：字号刻度（`text-micro` 11 / `xs` 12 / `sm` 13 / `base` 14 / `lg` 18 / `xl` 24…）、语义色（`text-primary`、`bg-primary-weak`、`border-danger` 等）、表面色（`bg-container` / `bg-background` / `text-foreground-*` / `border-border`）、圆角与动效令牌（`animate-fade-in`/`slide-up`）——全部零配置继承；页面不手写 rgba 与硬编码色值。项目级覆盖只在 `src/after.css` 用 `:root` 重声明同名变量（改主题色须与 ConfigProvider token 双处同步）。仍不做项目级设计语言/皮肤层；**antdv 组件保持默认样式**（不动 antd 主题 token）。
- 两个阶段指令（本仓库工作区技能 `.zcode/skills/`）：UI 原图放 `design/assets/` → **`/ui2demo`**（读图产出 `design/demo/<页名>/index.html`：单文件 + Tailwind CDN、纯静态，浏览器对照原图审查）→ 人审通过 → **`/demo2src`**（移植进 `src/views/`：布局壳 Tailwind class 原样搬，antd 同款控件换成 antdv 组件，示意数据接 `src/api/`，注册路由 + keep-alive 组件名对齐）。目录契约见 `design/README.md`。
- 页面级视觉只落在 Tailwind class 与页面 `<style scoped>`；全局层不改——tailwind 入口在 web-frame 内，`src/after.css` 只用于基础参数覆盖与全局覆盖样式（新增内容须注明理由），`App.vue` 不改。

## Prettier

```bash
# Only config: semi: false
npx prettier --write .
```
