import {useState} from "react"
import {App, Button, DatePicker, Form, Input, Select, Spin} from "antd"
import {postCommonUpload} from "@web-frame/backend/go-frame"
import {KitModal, KitUpload} from "@web-frame/components"

interface FormValues {
  img?: string
  types?: number[]
  type?: {value: number; label: string} | null
  dt?: unknown
  name?: string
  abstract?: string
}

interface ImageFieldProps {
  value?: string
  onChange?: (value: string) => void
  action: (option: {file: File}) => Promise<{path: string}>
}

function ImageField({value, onChange, action}: ImageFieldProps) {
  return (
    <KitUpload
      action={action}
      files={value ? [value] : []}
      onFilesChange={(files) => {
        onChange?.(files[files.length - 1] || "")
      }}
    />
  )
}

export default function ModalPage() {
  const {message} = App.useApp()
  const [loading] = useState(false)
  const [form] = Form.useForm<FormValues>()
  const [modalVisible, setModalVisible] = useState(false)
  const [modalLoading, setModalLoading] = useState(false)
  const [modalVisible2, setModalVisible2] = useState(false)
  const typeList = [
    {value: 1, name: "item1"},
    {value: 2, name: "item2", text: 11},
    {value: 3, name: "item3"},
    {value: 4, name: "item4"},
  ]

  function show() {
    form.resetFields()
    form.setFieldsValue({types: [], img: "", type: null, dt: null, name: "", abstract: ""})
    setModalVisible(true)
  }

  async function update(): Promise<boolean> {
    try {
      await form.validateFields()
      return true
    } catch (e: any) {
      if (e?.errorFields) {
        form.setFields(e.errorFields.map((f: any) => ({name: f.name, errors: f.errors})))
      }
      return false
    }
  }

  async function upload(option: {file: File}): Promise<{path: string}> {
    if (option.file.size > 1024 * 1024) {
      message.error("图片大小请小于1M")
      throw Error("图片大小请小于1M")
    }
    setModalLoading(true)
    try {
      // 上传到 go-frame /common/upload，公共目录，<img>/下载免鉴权
      const {path} = await postCommonUpload({file: option.file, public: true})
      message.success("上传成功")
      return {path}
    } finally {
      setModalLoading(false)
    }
  }

  return (
    <Spin spinning={loading}>
      <Button onClick={show}>弹出</Button>
      <Button onClick={() => setModalVisible2(true)} className="ml-2">
        bug:过高时拖拽
      </Button>
      <KitModal
        open={modalVisible}
        onOpenChange={setModalVisible}
        loading={modalLoading}
        onLoadingChange={setModalLoading}
        channelId="demo1"
        confirm={update}
        width="50%"
        title="新增课程信息"
      >
        <Form form={form} labelCol={{style: {width: "80px"}}} initialValues={{types: [], img: "", type: null, dt: null}}>
          <Form.Item label="题图" name="img" rules={[{required: true, message: "请填写"}]}>
            <ImageField action={upload} />
          </Form.Item>
          <Form.Item label="分类多选" name="types" rules={[{required: true, message: "请选择"}]}>
            <Select
              mode="multiple"
              allowClear
              fieldNames={{label: "name"}}
              options={typeList}
              style={{width: "100%"}}
            />
          </Form.Item>
          <Form.Item label="分类对象" name="type" rules={[{required: true, message: "请选择"}]}>
            <Select
              allowClear
              labelInValue
              fieldNames={{label: "name"}}
              options={typeList}
              style={{width: "100%"}}
            />
          </Form.Item>
          <Form.Item label="日期" name="dt">
            <DatePicker allowClear style={{width: "100%"}} />
          </Form.Item>
          <Form.Item label="标题" name="name" rules={[{required: true, message: "请填写"}]}>
            <Input allowClear />
          </Form.Item>
          <Form.Item label="简介" name="abstract" rules={[{required: true, message: "请填写"}]}>
            <Input.TextArea allowClear />
          </Form.Item>
        </Form>
      </KitModal>
      <KitModal open={modalVisible2} onOpenChange={setModalVisible2} width="50%" title="课程信息">
        <div className="h-[2000px]">1</div>
      </KitModal>
    </Spin>
  )
}
