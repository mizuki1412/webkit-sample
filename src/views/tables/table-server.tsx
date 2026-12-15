import {useCallback, useEffect, useState} from "react"
import {Button, Popconfirm, Table} from "antd"
import {DeleteFilled, InfoOutlined, SearchOutlined} from "@ant-design/icons"
import type {ColumnsType} from "antd/es/table"
import type {TablePaginationConfig} from "antd/es/table"
import {formatDateTime, sleep} from "@web-frame/utils"
import {useLoading} from "@web-frame/service"
import {KitTableCustomFilter} from "@web-frame/components"

interface Row {
  name: string
  val: number
  type: number
  start: Date
}

export default function TableServer() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<Row[]>([])
  const [listShow, setListShow] = useState<Row[]>([])
  const [pagination, setPagination] = useState({total: 200, current: 1, pageSize: 10})

  const [mountLoading, run] = useLoading(
    useCallback(async () => {
      const data = Array.from({length: 30}, (_, i) => ({
        name: "item" + i,
        val: i,
        type: i % 2,
        start: new Date(),
      }))
      setList(data)
      setPagination((p) => ({...p, total: data.length, current: 1}))
      setListShow(data.slice(0, 10))
    }, []),
  )
  void mountLoading

  useEffect(() => {
    void run()
  }, [run])

  const columns: ColumnsType<Row> = [
    {
      title: "名称",
      dataIndex: "name",
      key: "name",
      fixed: true,
      width: 300,
      sorter: (a, b) => a.name.localeCompare(b.name),
      filterDropdown: (params) => <KitTableCustomFilter params={params as any} title="类型" />,
      filterIcon: (filtered) => <SearchOutlined style={{color: filtered ? "#1677ff" : undefined}} />,
    },
    {title: "值", dataIndex: "val", key: "val", sorter: (a, b) => a.val - b.val},
    {
      title: "类型",
      dataIndex: "type",
      key: "type",
      render: (value) => (value === 1 ? "课程" : "活动"),
    },
    {
      title: "开始时间",
      dataIndex: "start",
      key: "start",
      render: (value) => (value ? formatDateTime(value) : null),
    },
    {
      title: "操作",
      key: "action",
      fixed: "right",
      width: 100,
      render: (_value, record) => (
        <div className="flex gap-1">
          <Button size="small" type="primary" icon={<InfoOutlined />} />
          <Popconfirm title="确认删除?" onConfirm={() => remove(record)}>
            <Button size="small" danger icon={<DeleteFilled />} />
          </Popconfirm>
        </div>
      ),
    },
  ]

  function remove(_row: Row) {
    // 演示空实现
  }

  // 调接口
  // filters: {columnKey: xxx}
  // sorter: {columnKey, order='ascend/descend'}
  async function handleTableChange(
    pag: TablePaginationConfig,
    filters: Record<string, (React.Key | boolean)[] | null>,
  ) {
    setLoading(true)
    await sleep(1000)
    // api 模拟
    let res = list
    for (const k of Object.keys(filters)) {
      if (filters[k]) {
        res = res.filter((x) => String((x as any)[k]).indexOf(String(filters[k]![0])) > -1)
      }
    }
    const current = pag.current || 1
    const pageSize = pag.pageSize || 10
    setPagination({total: res.length, current, pageSize})
    setListShow(res.slice((current - 1) * pageSize, current * pageSize))
    setLoading(false)
  }

  return (
    <Table
      dataSource={listShow}
      sticky
      columns={columns}
      pagination={{...pagination, showSizeChanger: true}}
      loading={loading}
      onChange={handleTableChange as any}
      rowKey="name"
      expandable={{expandedRowRender: (record) => record.name}}
    />
  )
}
