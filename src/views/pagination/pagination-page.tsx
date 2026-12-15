import {useCallback, useEffect, useState} from "react"
import {Spin} from "antd"
import {useLoading} from "@web-frame/service"
import {KitPaginationPage} from "@web-frame/components"

interface Row {
  id: number
  name: string
}

export default function PaginationPage() {
  const [list, setList] = useState<Row[]>([])
  const [listShow, setListShow] = useState<Row[]>([])
  const [loading, run] = useLoading(
    useCallback(async () => {
      setList(Array.from({length: 80}, (_, i) => ({id: i, name: "item+" + i})))
    }, []),
  )

  useEffect(() => {
    void run()
  }, [run])

  return (
    <Spin spinning={loading}>
      <KitPaginationPage data={list} onChange={setListShow}>
        <div className="flex flex-col gap-2">
          {listShow.map((item) => (
            <div key={item.id} className="bg-white shadow-sm rounded-xs w-[100px] h-[30px] _flex_center">
              {item.name}
            </div>
          ))}
        </div>
      </KitPaginationPage>
    </Spin>
  )
}
