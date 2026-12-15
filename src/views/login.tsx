import {useState} from "react"
import {App, Button, Form, Input, Spin} from "antd"
import {LockOutlined, UserOutlined} from "@ant-design/icons"
import {useNavigate, useSearchParams} from "react-router"
import {configKit, submitErrChanel, updateStoreUserInfo} from "@web-frame/store"
import {RouteName, useNavigateByName} from "@web-frame/router"
import {postUserLogin} from "@web-frame/backend/go-frame"
import {KitErrChannel} from "@web-frame/components"

interface LoginForm {
  username: string
  pwd: string
}

export default function LoginPage() {
  const {message} = App.useApp()
  const navigate = useNavigate()
  const navigateByName = useNavigateByName()
  const [searchParams] = useSearchParams()
  const [form] = Form.useForm<LoginForm>()
  const [loading, setLoading] = useState(false)

  async function login(values: LoginForm) {
    setLoading(true)
    try {
      const data = await postUserLogin({...values, schema: configKit.schema})
      updateStoreUserInfo(data)
      const redirect = searchParams.get("redirect")
      if (redirect && redirect.startsWith("/") && !redirect.startsWith("//")) {
        navigate(redirect)
      } else {
        navigateByName(RouteName.index)
      }
    } catch {
      // 错误已由请求层/错误通道提示；这里仅在无通道时兜底
      void message
    } finally {
      setLoading(false)
    }
  }

  return (
    <Spin spinning={loading}>
      <div className="_flex_col_center bg-blue-900 w-screen h-screen gap-6">
        <div className="flex">
          <div className="font-bold text-4xl text-white">{configKit.title}</div>
        </div>
        <div className="bg-white rounded-md shadow-md py-8 px-6 w-[300px]">
          <Form
            form={form}
            labelCol={{style: {width: "56px"}}}
            autoComplete="off"
            onFinish={login}
            onFinishFailed={({errorFields}) => {
              form.setFields(errorFields.map((f) => ({name: f.name, errors: f.errors})) as any)
              submitErrChanel("")
            }}
          >
            <Form.Item name="username" label="账户" rules={[{required: true, message: "请填写用户名"}]}>
              <Input
                placeholder="用户名"
                prefix={<UserOutlined />}
                onPressEnter={() => form.submit()}
              />
            </Form.Item>
            <Form.Item
              name="pwd"
              label="密码"
              rules={[
                {required: true, message: "请填写密码"},
                {min: 6, message: "密码长度不能小于6位"},
              ]}
            >
              <Input.Password
                placeholder="密  码"
                prefix={<LockOutlined />}
                onPressEnter={() => form.submit()}
              />
            </Form.Item>
            <Button size="large" block type="primary" htmlType="submit">
              登录
            </Button>
            <KitErrChannel id="login" className="mb-1" />
          </Form>
        </div>
      </div>
    </Spin>
  )
}
