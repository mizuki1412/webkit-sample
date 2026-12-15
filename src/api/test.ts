import {request, upload, type WebkitResponse} from "@web-frame/request"

// 业务 api 示范层（实体 CRUD 模式 + 每端点具名函数）：
//   1. 与 go-frame 生成端点一一对应：/xxx/list|get|create|update|del；
//   2. 查询类 GET + showMsg:false（查询失败不弹错，页面自行兜底），写操作 POST 默认 showMsg；
//   3. request 返回 axios response，信封在 `.data`：const ret = (await apiX()).data 再读 ret.data/ret.total；
//   4. ⚠️ 数组参数：go-frame 适配器已配置 arrayFormat:"repeat"（重复键可被 []string 绑定），
//      复杂结构/保险起见仍可显式 JSON——{headers: {"Content-Type": "application/json"}}。
//   5. ⚠️ 写请求（POST/PUT/DELETE）一律走 request()/upload()：请求层自动把内存会话 token
//      放进 Authorization 头；服务端 CsrfGuard 对只带 cookie 的写请求返回 401——不要裸
//      fetch 或原生表单提交写请求（浏览器直开的 GET 下载地址不受影响）。
//   6. 状态变更一律 POST（如 del），GET 只用于查询：GET 会被预取/缓存/日志采集误触发。

export interface TestItem {
  id?: number
  name: string
  str?: string
  val: number
  type: number
  start?: string | Date
  startDt?: string
  img?: string
  abstract?: string
  types?: number[]
  dt?: string
}

export interface PageRet<T> {
  data: T[]
  total?: number
}

// ---------- 实体 CRUD 五件套（按实体名套用，避免每个实体复制一遍） ----------

export function apiList<T = TestItem>(
  entity: string,
  params?: Record<string, unknown>,
): Promise<WebkitResponse<PageRet<T>>> {
  return request<PageRet<T>>(`/${entity}/list`, params, {method: "get", showMsg: false})
}

export function apiGet<T = TestItem>(entity: string, id: number | string): Promise<WebkitResponse<T>> {
  return request<T>(`/${entity}/get`, {id}, {method: "get", showMsg: false})
}

export function apiCreate<T = unknown>(entity: string, obj: Record<string, unknown>): Promise<WebkitResponse<T>> {
  return request<T>(`/${entity}/create`, obj)
}

export function apiUpdate<T = unknown>(entity: string, obj: Record<string, unknown>): Promise<WebkitResponse<T>> {
  return request<T>(`/${entity}/update`, obj)
}

// ids 传数组或单个 id；保险写法仍显式 JSON（form 数组经适配器 repeat 后亦可被 go-frame 绑定）
export function apiDel<T = unknown>(
  entity: string,
  ids: number | string | Array<number | string>,
): Promise<WebkitResponse<T>> {
  return request<T>(
    `/${entity}/del`,
    {ids: Array.isArray(ids) ? ids : [ids]},
    {headers: {"Content-Type": "application/json"}},
  )
}

// ---------- 示例端点 ----------

// 附件上传（multipart 走 upload 包装）
export function apiUploadFile(file: File, title?: string): Promise<WebkitResponse<{path: string}>> {
  return upload<{path: string}>("/common/upload", {file, title: title || "", public: true})
}

// 用户简表（下拉数据源；登录即可用）
export function apiUserSimpleList(params?: Record<string, unknown>): Promise<WebkitResponse<unknown[]>> {
  return request<unknown[]>("/user/simpleList", params, {method: "get", showMsg: false})
}

// 多选 id 全量提交（示范数组参数的 JSON 写法，与后端 []string 对应）
export function apiSetMembers(id: number | string, userIds?: Array<number | string>): Promise<WebkitResponse<unknown>> {
  return request(
    "/member/setUsers",
    {id, user_ids: userIds || []},
    {showMsg: false, headers: {"Content-Type": "application/json"}},
  )
}
