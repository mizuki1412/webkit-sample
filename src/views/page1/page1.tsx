import {useCallback, useEffect, useState} from "react"
import {App, Button, Empty, Select, Spin} from "antd"
import {sleep} from "@web-frame/utils"
import {useLoading} from "@web-frame/service"
import {chartConfig} from "@web-frame/service/echarts-helper"
import {useConfirm} from "@web-frame/service/confirm"
import {KitIcon, KitModal} from "@web-frame/components"
import {KitEchart} from "@web-frame/components/kit-echart"

function baseOption() {
  return chartConfig({
    xAxis: {
      type: "category",
      data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },
    yAxis: {
      type: "value",
    },
    series: [
      {
        data: [150, 230, 224, 218, 135, 147, 260],
        type: "line",
        smooth: true,
      },
    ],
  })
}

export default function Page1() {
  const {message} = App.useApp()
  const [modalVisible, setModalVisible] = useState(false)
  const [val1, setVal1] = useState<string>()
  const [option, setOption] = useState<any>(baseOption())

  const [loading, run] = useLoading(
    useCallback(async () => {
      await sleep(1000)
      setOption(
        chartConfig({
          xAxis: {
            type: "category",
            data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
          },
          yAxis: {
            type: "value",
          },
          series: [
            {
              data: [150, 230, 224, 218, 135, 147, 260],
              type: "line",
            },
          ],
        }),
      )
    }, []),
  )

  useEffect(() => {
    void run()
  }, [run])

  const confirm = useConfirm("确定？", () => {
    message.info(12333)
  })

  return (
    <Spin spinning={loading}>
      <div className="flex">
        <KitIcon name="fee" className="h-4 w-4 text-red-600" />
        <div className="cursor-pointer" onClick={() => setModalVisible(true)}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <span>
                test<span style={{color: "red"}}>abc</span>
              </span>
            }
          />
        </div>
        <KitEchart option={option} style={{width: 300, height: 200}} height={200} />
      </div>
      <Button onClick={confirm}>测试messagebox</Button>
      <div className="mt-2 w-[300px] rounded-lg border border-border bg-container p-6 shadow-sm">
        <div className="text-xs font-medium tracking-wider text-gray-400 uppercase">卡片示例</div>
        <div className="mt-1">Tailwind class 直接落卡片样式</div>
      </div>
      <div className="flex gap-2 mt-2">
        <div className="flex-1 rounded-lg border border-border bg-container p-6 shadow-sm">
          <div className="text-xs font-medium tracking-wider text-gray-400 uppercase">Downloads</div>
          <div className="mt-1 text-xl font-bold">31K</div>
          <div className="text-xs text-gray-400">From January 1st to February 1st</div>
        </div>
        <div className="flex-1 rounded-lg border border-border bg-container p-6 shadow-sm">
          <div className="text-xs font-medium tracking-wider text-gray-400 uppercase">Users</div>
          <div className="mt-1 text-xl font-bold text-primary">4,200</div>
          <div className="text-xs text-success">↗︎ 40 (2%)</div>
        </div>
        <div className="flex-1 rounded-lg border border-border bg-container p-6 shadow-sm">
          <div className="text-xs font-medium tracking-wider text-gray-400 uppercase">New Registers</div>
          <div className="mt-1 text-xl font-bold">1,200</div>
          <div className="text-xs text-danger">↘︎ 90 (14%)</div>
        </div>
      </div>
      <KitModal open={modalVisible} title="abc" onOpenChange={setModalVisible}>
        <Select
          className="w-[50%]"
          value={val1}
          onChange={setVal1}
          options={[{label: "aaa", value: "aaa"}]}
        />
      </KitModal>
    </Spin>
  )
}
