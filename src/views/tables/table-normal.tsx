import {useCallback, useEffect, useState} from "react"
import {Button, DatePicker, Popconfirm, Select, Spin, Table} from "antd"
import {DeleteFilled, InfoOutlined, SearchOutlined} from "@ant-design/icons"
import type {ColumnsType} from "antd/es/table"
import dayjs from "dayjs"
import {formatDateTime} from "@web-frame/utils"
import {antTableFilter} from "@web-frame/utils/antd"
import {useLoading} from "@web-frame/service"
import {KitTableCustomFilter} from "@web-frame/components"

interface Row {
  name: string
  str: string
  val: number
  type: number
  start: Date
}

const {RangePicker} = DatePicker

export default function TableNormal() {
  const [list, setList] = useState<Row[]>([])
  const [selectType, setSelectType] = useState<number>()
  const [selectTime, setSelectTime] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null)
  const [loading, run] = useLoading(
    useCallback(async () => {
      setList(
        Array.from({length: 30}, (_, i) => ({
          name: "item" + i,
          str: "item" + i,
          val: i,
          type: i % 2,
          start: new Date(),
        })),
      )
    }, []),
  )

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
      filters: [
        {text: "小于10", value: 1},
        {text: "大于20", value: 2},
      ],
      onFilter: (value, record) => {
        if (value === 1 && record.val < 10) return true
        if (value === 2 && record.val > 20) return true
        return false
      },
    },
    {title: "值", dataIndex: "val", key: "val", sorter: (a, b) => a.val - b.val},
    {
      title: "类型",
      dataIndex: "type",
      key: "type",
      render: (value) => (value === 1 ? "课程" : "活动"),
      filterDropdown: (params) => <KitTableCustomFilter params={params as any} title="类型" />,
      filterIcon: (filtered) => <SearchOutlined style={{color: filtered ? "#1677ff" : undefined}} />,
      onFilter: (value, record) => {
        let s = "活动"
        if (record.type === 1) {
          s = "课程"
        }
        return s.includes(String(value).toLowerCase())
      },
    },
    {
      title: "string",
      dataIndex: "str",
      key: "str",
      filterDropdown: (params) => <KitTableCustomFilter params={params as any} title="string" />,
      filterIcon: (filtered) => <SearchOutlined style={{color: filtered ? "#1677ff" : undefined}} />,
      onFilter: (value, record) => antTableFilter<Row>("str")(String(value), record),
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

  return (
    <Spin spinning={loading}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div>类型筛选:</div>
          <Select
            value={selectType}
            onChange={setSelectType}
            placeholder="类型"
            allowClear
            className="w-[120px]"
            options={[
              {label: "课程", value: 1},
              {label: "活动", value: 2},
            ]}
          />
          <div className="ml-1">时间范围筛选:</div>
          <RangePicker
            allowClear
            style={{width: 320}}
            showTime
            value={selectTime}
            onChange={(v) => setSelectTime(v as [dayjs.Dayjs, dayjs.Dayjs] | null)}
          />
          <Button type="primary">查询</Button>
          <Button className="_btn_success">成功</Button>
          <Button className="_btn_warn">警告</Button>
        </div>
      </div>
      <Table
        className="mt-2"
        dataSource={list}
        columns={columns}
        scroll={{x: 2000}}
        sticky
        rowKey="name"
        expandable={{expandedRowRender: (record) => record.name, columnWidth: 100}}
      />
    </Spin>
  )
}
