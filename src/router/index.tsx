import {lazy, Suspense, type LazyExoticComponent, type ReactElement} from "react"
import {Spin} from "antd"
import {RouteName, type WebkitRoute} from "@web-frame/router"

// 页面按路由懒加载：重库（tiptap/echarts）只在进入页面时进 chunk。
const LoginPage = lazy(() => import("@/views/login"))
const LoginJokePage = lazy(() => import("@/views/login-joke"))
const LayoutAdmin = lazy(() => import("@/layouts/layout-admin"))
const Page1 = lazy(() => import("@/views/page1/page1"))
const ModalPage = lazy(() => import("@/views/dialog/modal"))
const TableNormal = lazy(() => import("@/views/tables/table-normal"))
const TableServer = lazy(() => import("@/views/tables/table-server"))
const InitTablePage = lazy(() => import("@/views/code_demo/init-table"))
const PaginationPage = lazy(() => import("@/views/pagination/pagination-page"))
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
    redirect: {name: "page1"},
    // 本仓库封装的布局：品牌卡侧栏 + 标签页（keep-alive）
    // 示例项目默认未接后端：免登录由 .env.dev 的 VITE_AUTH_DISABLE=true 控制
    // （React 版不再靠父路由 meta 传染；接真实 go-frame 后端时删除该环境变量）。
    element: page(LayoutAdmin),
    meta: {
      menu: true,
    },
    children: [
      {
        path: "/page1",
        name: "page1",
        element: page(Page1),
        meta: {
          menuTitle: "子页面1",
          menuIcon: "fee",
        },
      },
      {
        path: "/modal",
        name: "modal",
        element: page(ModalPage),
        meta: {
          menuTitle: "弹出框",
          menuIcon: "fee",
        },
      },
      // 无 element 的路由代表 menu 的分组信息
      {
        path: "/_sub_table",
        name: "_sub_table",
        meta: {
          menuTitle: "表格",
          menuIcon: "fee",
        },
      },
      {
        path: "/table/normal",
        name: "table_normal",
        element: page(TableNormal),
        meta: {
          menuTitle: "一般表格",
          menuBelong: "_sub_table",
        },
      },
      {
        path: "/table/server",
        name: "table_server",
        element: page(TableServer),
        meta: {
          menuTitle: "服务端分页",
          menuBelong: "_sub_table",
        },
      },
      {
        path: "/_sub_demo",
        name: "_sub_demo",
        meta: {
          menuTitle: "Demo模板",
          menuIcon: "fee",
        },
      },
      {
        path: "/code/table",
        name: "code_table",
        element: page(InitTablePage),
        meta: {
          menuTitle: "table page",
          menuBelong: "_sub_demo",
        },
      },
      {
        path: "/pagination",
        name: "pagination",
        element: page(PaginationPage),
        meta: {
          menuTitle: "分页页面",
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
