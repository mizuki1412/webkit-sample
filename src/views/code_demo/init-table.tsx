import {useCallback, useEffect, useState} from "react"
import {App, Button, DatePicker, Form, Input, Popconfirm, Select, Table} from "antd"
import {DeleteFilled, FormOutlined, SearchOutlined} from "@ant-design/icons"
import type {ColumnsType} from "antd/es/table"
import {antRenderDate, antSortDate, antTableFilter} from "@web-frame/utils/antd"
import {useLoading} from "@web-frame/service"
import {KitModal, KitTableCustomFilter} from "@web-frame/components"

interface Row {
  id?: number
  name: string
  val: number
  type: number
  startDt?: string | Date
  types?: number[]
  typeObj?: {value: number; label: string} | null
  dt?: unknown
  abstract?: string
}

interface FormValues {
  types?: number[]
  type?: {value: number; label: string} | null
  dt?: unknown
  name?: string
  abstract?: string
}

export default function InitTablePage() {
  const {message} = App.useApp()
  const [loading, setLoading] = useState(false)
  const [list] = useState<Row[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editing, setEditing] = useState<Row | null>(null)
  const [form] = Form.useForm<FormValues>()

  const [mountLoading, run] = useLoading(
    useCallback(async () => {
      // todo：接 apiList("xxx", {...})
    }, []),
  )
  void mountLoading

  useEffect(() => {
    void run()
  }, [run])

  async function query() {
    setLoading(true)
    try {
      // todo
    } finally {
      setLoading(false)
    }
  }

  function remove(_row: Row) {
    void query()
  }

  function showModal(row?: Row) {
    setEditing(row || null)
    form.resetFields()
    form.setFieldsValue(
      row
        ? {
            types: row.types || [],
            type: row.typeObj || null,
            dt: row.dt,
            name: row.name,
            abstract: row.abstract,
          }
        : {types: [], type: null, dt: null, name: "", abstract: ""},
    )
    setModalVisible(true)
  }

  async function update(): Promise<boolean> {
    try {
      await form.validateFields()
    } catch (e: any) {
      if (e?.errorFields) {
        form.setFields(e.errorFields.map((f: any) => ({name: f.name, errors: f.errors})))
      }
      return false
    }
    // todo
    message.success("操作成功")
    await query()
    return true
  }

  const columns: ColumnsType<Row> = [
    {
      title: "名称",
      dataIndex: "name",
      key: "name",
      width: 300,
      filterDropdown: (params) => <KitTableCustomFilter params={params as any} title="名称" />,
      filterIcon: (filtered) => <SearchOutlined style={{color: filtered ? "#1677ff" : undefined}} />,
      onFilter: (value, record) => antTableFilter<Row>("name")(String(value), record),
    },
    {title: "值", dataIndex: "val", key: "val", sorter: (a, b) => a.val - b.val},
    {
      title: "类型",
      dataIndex: "type",
      key: "type",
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
      title: "开始时间",
      dataIndex: "start",
      key: "start",
      sorter: antSortDate<Row>("startDt"),
      render: antRenderDate<Row>("startDt"),
    },
    {
      title: "操作",
      key: "action",
      fixed: "right",
      width: 120,
      render: (_value, record) => (
        <div className="flex gap-1">
          <Button size="small" type="primary" icon={<FormOutlined />} onClick={() => showModal(record)} />
          <Popconfirm title="确认删除?" onConfirm={() => remove(record)}>
            <Button size="small" danger icon={<DeleteFilled />} />
          </Popconfirm>
        </div>
      ),
    },
  ]

  return (
    <>
      <Button type="primary" onClick={() => showModal()}>
        新增
      </Button>
      <Table
        className="mt-2"
        dataSource={list}
        rowKey="id"
        loading={loading}
        sticky
        columns={columns}
      />
      <KitModal
        open={modalVisible}
        onOpenChange={setModalVisible}
        channelId="demo1"
        confirm={update}
        width="50%"
        title={editing?.id ? "修改课程信息" : "新增课程信息"}
      >
        <Form form={form} labelCol={{style: {width: "80px"}}} initialValues={{types: [], type: null, dt: null}}>
          <Form.Item label="分类多选" name="types" rules={[{required: true, message: "请选择"}]}>
            <Select mode="multiple" allowClear fieldNames={{label: "name"}} options={[]} style={{width: "100%"}} />
          </Form.Item>
          <Form.Item label="分类对象" name="type" rules={[{required: true, message: "请选择"}]}>
            <Select allowClear labelInValue fieldNames={{label: "name"}} options={[]} style={{width: "100%"}} />
          </Form.Item>
          <Form.Item label="日期" name="dt">
            <DatePicker showTime allowClear style={{width: "100%"}} />
          </Form.Item>
          <Form.Item label="标题" name="name" rules={[{required: true, message: "请填写"}]}>
            <Input allowClear />
          </Form.Item>
          <Form.Item label="简介" name="abstract" rules={[{required: true, message: "请填写"}]}>
            <Input.TextArea allowClear />
          </Form.Item>
        </Form>
      </KitModal>
    </>
  )
}
