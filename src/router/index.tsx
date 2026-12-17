import {lazy, Suspense, type LazyExoticComponent, type ReactElement} from "react"
import {Spin} from "antd"
import {RouteName, type WebkitRoute} from "@web-frame/router"

// 页面按路由懒加载：重库（tiptap/echarts）只在进入页面时进 chunk。
const LoginPage = lazy(() => import("@/views/login"))
const LoginJokePage = lazy(() => import("@/views/login-joke"))
// 框架自带亮色标签页布局（品牌卡侧栏 + 顶栏标签页 keep-alive）
const LayoutAdmin = lazy(() => import("@web-frame/components-layout").then((m) => ({default: m.KitLayoutAdminTabs})))
// antd 组件示例合并页（原 5 个示例路由收敛为页内 Tabs，见 views/samples/samples.tsx）
const SamplesPage = lazy(() => import("@/views/samples/samples"))
const RichTextPage = lazy(() => import("@/views/rich-text/rich-text"))
// HeroUI 辅助组件库试点页（页面级隔离，见 src/heroui.css 与 views/hero/hero.tsx 头注释）
const HeroPage = lazy(() => import("@/views/hero/hero"))

function page(Comp: LazyExoticComponent<() => ReactElement>): ReactElement {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center p-10">
          <Spin />
        </div>
      }
    >
      <Comp />
    </Suspense>
  )
}

export const routes: WebkitRoute[] = [
  {
    path: "/login",
    name: RouteName.login,
    element: page(LoginPage),
  },
  {
    path: "/login-joke",
    name: "login-joke",
    element: page(LoginJokePage),
    meta: {
      authDisable: true,
    },
  },
  {
    path: "/",
    name: RouteName.index,
    redirect: {name: "samples"},
    // 本仓库封装的布局：品牌卡侧栏 + 标签页（keep-alive）
    // 示例项目默认未接后端：免登录由 .env.dev 的 VITE_AUTH_DISABLE=true 控制
    // （React 版不再靠父路由 meta 传染；接真实 go-frame 后端时删除该环境变量）。
    element: page(LayoutAdmin),
    meta: {
      menu: true,
    },
    children: [
      {
        path: "/samples",
        name: "samples",
        element: page(SamplesPage),
        meta: {
          menuTitle: "组件示例",
          menuIcon: "fee",
        },
      },
      {
        path: "/rich-text",
        name: "rich-text",
        element: page(RichTextPage),
        meta: {
          menuTitle: "富文本编辑",
          menuIcon: "fee",
        },
      },
      {
        path: "/hero",
        name: "hero",
        element: page(HeroPage),
        meta: {
          menuTitle: "HeroUI组件",
          menuIcon: "fee",
        },
      },
    ],
  },
]
