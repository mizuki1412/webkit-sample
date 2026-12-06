import {readFileSync, existsSync} from "node:fs"
import path from "node:path"
import {describe, expect, it} from "vitest"
import {RouteName} from "/web-frame/router"

// keep-alive 约定回归测试：入签页面（带 menuTitle 的 component 路由）的组件名必须等于路由名，
// 否则 layout-admin 的 keep-alive include 匹配不上、标签页缓存静默失效（无任何报错，只能靠测试兜住）。
// 组件名来源：SFC 内 defineOptions({ name }) 声明，未声明时 vue 以文件名（去扩展名）推断。
const routerDir = path.resolve(process.cwd(), "src/router") // vitest 以工程根为 cwd
const routeSrc = readFileSync(path.join(routerDir, "index.js"), "utf8")

// 逐段解析路由对象：以 path: 开头分段，段内取 name（RouteName.xxx 或字面量）与 component import 路径
const segments = routeSrc.split(/(?=path:\s*")/)
const tabRoutes = []
for (const seg of segments) {
  const nameM = seg.match(/name:\s*(?:RouteName\.(\w+)|"([^"]+)")/)
  if (!nameM) continue
  const name = nameM[1] ? RouteName[nameM[1]] : nameM[2]
  const compM = seg.match(/import\("([^"]+)"\)/)
  const menuTitle = seg.match(/menuTitle:\s*"([^"]+)"/)
  if (!name || !compM || !menuTitle) continue
  tabRoutes.push({name, file: path.resolve(routerDir, compM[1])})
}

function componentName(file) {
  const src = readFileSync(file, "utf8")
  const declared = src.match(/defineOptions\(\{\s*name:\s*['"]([^'"]+)['"]/)
  if (declared) return declared[1]
  return path.basename(file, ".vue") // vue 对 script setup 的文件名推断
}

describe("路由约定：入签页面组件名 = 路由名（keep-alive include 匹配）", () => {
  it("路由表解析到入签页面（解析失败会静默漏检，先自证）", () => {
    expect(tabRoutes.length).toBeGreaterThanOrEqual(5)
  })

  it.each(tabRoutes.map(r => [r.name, r.file]))("%s", (name, file) => {
    expect(existsSync(file), `组件文件存在: ${file}`).toBe(true)
    expect(componentName(file)).toBe(name)
  })
})

// 示例项目默认未接后端：布局父路由以 authDisable 全站免登录（vue-router 4+ 子路由继承父 meta）。
// 接真实 go-frame 后端时必须删除该声明恢复登录拦截——登录拦截同时承载会话水合：token 只存内存，
// 刷新后靠 checkUserLogin 用 cookie 回填，跳过拦截的页面写请求会被服务端 CsrfGuard 拒绝。
// 接后端后请反转本用例：断言父路由不含 authDisable。
function stripComments(src) {
  return src.replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "")
}

describe("路由约定：布局父路由默认 authDisable（示例免登录）", () => {
  const parentSegs = segments.filter(seg => seg.includes("children:"))

  it("解析到布局父路由（解析失败会静默漏检，先自证）", () => {
    expect(parentSegs.length).toBeGreaterThanOrEqual(1)
  })

  it("父路由 meta 含 authDisable（接后端后移除并反转本用例）", () => {
    for (const seg of parentSegs) {
      expect(stripComments(seg), "父路由缺 authDisable 时示例页需要登录才能浏览").toMatch(/\bauthDisable\s*:/)
    }
  })
})
