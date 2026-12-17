import {describe, expect, it} from "vitest"
import {RouteName} from "@web-frame/router"
import {routes} from "./index"
import type {WebkitRoute} from "@web-frame/router"

interface FlatRoute {
  route: WebkitRoute
  parent?: WebkitRoute
}

function flatten(list: WebkitRoute[], parent?: WebkitRoute): FlatRoute[] {
  const out: FlatRoute[] = []
  for (const route of list) {
    out.push({route, parent})
    if (route.children) out.push(...flatten(route.children, route))
  }
  return out
}

describe("路由约定（React 版）", () => {
  const all = flatten(routes)

  it("路由 name 唯一（keep-alive 缓存 key 依赖 name）", () => {
    const names = all.map((x) => x.route.name).filter(Boolean) as string[]
    // 示例页合并后：login/login-joke/index/samples/rich-text/hero 共 6 个
    expect(names.length).toBeGreaterThanOrEqual(6)
    expect(new Set(names).size).toBe(names.length)
  })

  it("布局父路由不得声明 authDisable（免登录改由 VITE_AUTH_DISABLE 控制）", () => {
    const layout = all.find((x) => x.route.name === RouteName.index)
    expect(layout).toBeTruthy()
    expect(layout!.route.meta?.authDisable).not.toBe(true)
  })

  it("菜单叶子路由都有 name 与 menuTitle（入签依赖两者）", () => {
    const menuRoot = all.find((x) => x.route.meta?.menu)
    expect(menuRoot).toBeTruthy()
    for (const child of menuRoot!.route.children || []) {
      if (!child.element) continue // 纯分组节点
      expect(child.name, `菜单路由缺 name: ${child.path}`).toBeTruthy()
      expect(child.meta?.menuTitle, `菜单路由缺 menuTitle: ${child.path}`).toBeTruthy()
    }
  })

  it("登录页免登录（守卫按 name 放行）", () => {
    const login = all.find((x) => x.route.name === RouteName.login)
    expect(login).toBeTruthy()
  })
})
