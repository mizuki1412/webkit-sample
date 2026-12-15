import {useEffect, useRef, useState} from "react"
import {Button, Form, Input, Spin} from "antd"
import {LockOutlined, UserOutlined} from "@ant-design/icons"
import {KitErrChannel} from "@web-frame/components"

export default function LoginJokePage() {
  const [form] = Form.useForm<{username?: string; pwd?: string}>()
  const [loading] = useState(false)
  const [values, setValues] = useState<{username?: string; pwd?: string}>({})
  const [btnStyle, setBtnStyle] = useState<{transform: string; boxShadow: string}>({
    transform: "translate(0px, 0px) rotateX(0deg) rotateY(0deg)",
    boxShadow: "0px 0px 0px rgba(0, 0, 0, 0.15)",
  })
  const btnRef = useRef<HTMLButtonElement>(null)

  const distanceBetween = (p1x: number, p1y: number, p2x: number, p2y: number) => {
    const dx = p1x - p2x
    const dy = p1y - p2y
    return Math.sqrt(dx * dx + dy * dy)
  }

  useEffect(() => {
    const onMove = (event: MouseEvent) => {
      const {username, pwd} = values
      if (username && pwd) {
        setBtnStyle({
          transform: "translate(0px, 0px) rotateX(0deg) rotateY(0deg)",
          boxShadow: "0px 0px 0px rgba(0, 0, 0, 0.15)",
        })
        return
      }
      const el = btnRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const bx = rect.left + rect.width / 2
      const by = rect.top + rect.height / 2
      const dist = distanceBetween(event.clientX, event.clientY, bx, by) * 2
      const angle = Math.atan2(event.clientY - by, event.clientX - bx)
      // 椭圆半径公式
      const radius = Math.sqrt(
        Math.pow(rect.width + 20, 2) * Math.pow(Math.cos(angle), 2) +
          Math.pow(rect.height + 20, 2) * Math.pow(Math.sin(angle), 2),
      )
      const ox = -1 * Math.cos(angle) * Math.max((radius - dist) / 2, 0)
      const oy = -1 * Math.sin(angle) * Math.max((radius - dist) / 2, 0)
      const rx = oy / 2
      const ry = -ox / 2
      setBtnStyle({
        transform: `translate(${ox}px, ${oy}px) rotateX(${rx}deg) rotateY(${ry}deg)`,
        boxShadow: `0px ${Math.abs(oy)}px ${(Math.abs(oy) / radius) * 40}px rgba(0, 0, 0, 0.15)`,
      })
    }
    document.addEventListener("mousemove", onMove)
    return () => document.removeEventListener("mousemove", onMove)
  }, [values])

  return (
    <Spin spinning={loading}>
      <div className="_flex_col_center bg-blue-900 w-screen h-screen gap-6">
        <div className="flex">
          <div className="font-bold text-4xl text-white">login joke</div>
        </div>
        <div className="bg-white rounded-md shadow-md py-8 px-6 w-[300px]">
          <Form
            form={form}
            labelCol={{style: {width: "56px"}}}
            labelAlign="right"
            autoComplete="off"
            onValuesChange={(_changed, all) => setValues(all)}
          >
            <Form.Item name="username" label="账户" rules={[{required: true, message: "请填写用户名"}]}>
              <Input placeholder="用户名" prefix={<UserOutlined />} />
            </Form.Item>
            <Form.Item
              name="pwd"
              label="密码"
              rules={[
                {required: true, message: "请填写密码"},
                {min: 6, message: "密码长度不能小于6位"},
              ]}
            >
              <Input.Password placeholder="密  码" prefix={<LockOutlined />} />
            </Form.Item>
            <Button
              ref={btnRef}
              size="large"
              className="w-full"
              type="primary"
              style={btnStyle}
              onClick={() => {
                /* 彩蛋页不登录 */
              }}
            >
              登录
            </Button>
            <KitErrChannel id="login" className="mb-1" />
          </Form>
        </div>
      </div>
    </Spin>
  )
}
