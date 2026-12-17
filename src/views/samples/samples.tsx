/**
 * antd 组件示例合并页：原「子页面1/弹出框/表格/Demo模板/分页页面」五个路由
 * 收敛为一个路由，页内用 antd Tabs 区分。各示例保持原文件不动（懒加载 chunk
 * 随对应 Tab 首次激活时加载——Tabs 默认挂载全部面板，这里用 destroyOnHidden +
 * items 惰性渲染语义：antd Tabs 的 forceRender=false 时面板首次激活才渲染，
 * 但 chunk 仍随本页 import 加载；示例都很轻，可接受）。
 *
 * 懒 chunk 说明：要用 React.lazy 按 Tab 拆 chunk 需在 Tab 外再包 Suspense，
 * 这里直接 import 组件（page1 的 echarts 已是深路径局部引入），构建器会把
 * 本页与五个示例合进一个 chunk，符合「合并展示」的目标。
 */
import {Tabs} from "antd"
import Page1Demo from "@/views/page1/page1"
import ModalDemo from "@/views/dialog/modal"
import TableNormalDemo from "@/views/tables/table-normal"
import TableServerDemo from "@/views/tables/table-server"
import InitTableDemo from "@/views/code_demo/init-table"
import PaginationDemo from "@/views/pagination/pagination-page"

export default function SamplesPage() {
  return (
    <div className="p-4">
      <Tabs
        defaultActiveKey="page1"
        items={[
          {key: "page1", label: "基础组件", children: <Page1Demo />},
          {key: "modal", label: "弹出框", children: <ModalDemo />},
          {key: "table_normal", label: "一般表格", children: <TableNormalDemo />},
          {key: "table_server", label: "服务端分页", children: <TableServerDemo />},
          {key: "code_table", label: "table page", children: <InitTableDemo />},
          {key: "pagination", label: "分页页面", children: <PaginationDemo />},
        ]}
      />
    </div>
  )
}
