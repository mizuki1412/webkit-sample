/**
 * HeroUI v3 辅助组件展示页（试点页）。
 *
 * 边界纪律（见 src/heroui.css 文件头与 AGENTS）：
 * - 本页是 HeroUI 与 antd 并存的**页面级隔离试点**：整页只用 HeroUI + Tailwind
 *   utility，不与 antd 组件混排同类控件（按钮/弹层/表单各选一个体系）；
 * - HeroUI 弹层（React Aria，portal 到 body，z-index 100000）不与 antd 弹层
 *   （z-index 1000 系）互相嵌套；
 * - 全局 message 仍走 antd App.useApp()，本页演示的 HeroUI Toast 只在
 *   HeroUI 局部区域使用，不接管请求层错误通道。
 *
 * 注意：HeroUI Toast.Provider 只渲染 portal 化的 ToastRegion（无 toast 时返回
 * null），不透传 children——页面内容必须放在 Provider 外面。
 *
 * 组件均从 @heroui/react 顶层 barrel 引入（tree-shaking 按组件拆 chunk 由
 * 构建器处理；包自身 sideEffects:false）。
 */
import {useState} from "react"
import {
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  Dropdown,
  Input,
  Label,
  Link,
  Modal,
  Popover,
  ProgressBar,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Tabs,
  Toast,
  Tooltip,
  toast,
  useOverlayState,
} from "@heroui/react"

function Section({title, desc, children}: {title: string; desc?: string; children: React.ReactNode}) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        {desc && <p className="text-micro text-muted">{desc}</p>}
      </div>
      {children}
    </section>
  )
}

function ModalDemo() {
  const state = useOverlayState()
  return (
    <Modal state={state}>
      <Button variant="secondary" onPress={state.open}>
        打开 Modal
      </Button>
      <Modal.Backdrop>
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[360px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>HeroUI Modal</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <p className="text-sm text-muted">
                React Aria 弹层：portal 到 body、z-index 100000 系。不要在内部再嵌 antd
                弹层（层级与滚动锁两套体系）。
              </p>
            </Modal.Body>
            <Modal.Footer>
              <Button slot="close" variant="tertiary">
                取消
              </Button>
              <Button slot="close" variant="primary">
                确认
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}

function PopoverDemo() {
  return (
    <Popover>
      <Button variant="secondary">点我出 Popover</Button>
      <Popover.Content className="max-w-64">
        <Popover.Dialog>
          <Popover.Heading>Popover 标题</Popover.Heading>
          <p className="mt-2 text-sm text-muted">弹层内容可以是任意 HeroUI / Tailwind 组合。</p>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  )
}

function DropdownDemo() {
  const [picked, setPicked] = useState("")
  return (
    <div className="flex items-center gap-3">
      <Dropdown>
        <Button variant="secondary" aria-label="menu">
          操作菜单
        </Button>
        <Dropdown.Popover>
          <Dropdown.Menu onAction={(key) => setPicked(String(key))}>
            <Dropdown.Item id="open" textValue="打开">
              <Label>打开</Label>
            </Dropdown.Item>
            <Dropdown.Item id="rename" textValue="重命名">
              <Label>重命名</Label>
            </Dropdown.Item>
            <Dropdown.Item id="delete" textValue="删除" variant="danger">
              <Label>删除</Label>
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
      {picked && <span className="text-sm text-muted">最近选择：{picked}</span>}
    </div>
  )
}

function ToastDemo() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="secondary"
        onPress={() => toast("这是一条 HeroUI Toast", {description: "描述文本：仅限 HeroUI 区域使用"})}
      >
        默认
      </Button>
      <Button variant="danger-soft" onPress={() => toast.success("保存成功")}>
        success toast
      </Button>
      <Button variant="danger" onPress={() => toast.danger("保存失败")}>
        danger toast
      </Button>
    </div>
  )
}

function TabsDemo() {
  return (
    <Tabs className="w-full max-w-md">
      <Tabs.ListContainer>
        <Tabs.List aria-label="示例选项">
          <Tabs.Tab id="overview">
            总览
            <Tabs.Indicator />
          </Tabs.Tab>
          <Tabs.Tab id="analytics">
            分析
            <Tabs.Indicator />
          </Tabs.Tab>
          <Tabs.Tab id="reports">
            报表
            <Tabs.Indicator />
          </Tabs.Tab>
        </Tabs.List>
      </Tabs.ListContainer>
      <Tabs.Panel className="pt-4" id="overview">
        <p className="text-sm text-muted">总览面板内容。</p>
      </Tabs.Panel>
      <Tabs.Panel className="pt-4" id="analytics">
        <p className="text-sm text-muted">分析面板内容。</p>
      </Tabs.Panel>
      <Tabs.Panel className="pt-4" id="reports">
        <p className="text-sm text-muted">报表面板内容。</p>
      </Tabs.Panel>
    </Tabs>
  )
}

export default function HeroPage() {
  return (
    <>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 p-6 animate-fade-in">
        <header className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold text-foreground">HeroUI 辅助组件展示</h2>
          <p className="text-sm text-muted">
            HeroUI v3（React Aria + Tailwind v4）作为 antd
            之外的页面级辅助库：主题色已映射到 antd 色板（主色 #1677ff），Tailwind
            同名 token 不受影响，其余 antd 页面零漂移。
          </p>
        </header>

        <Section title="Button 按钮" desc="variant: primary / secondary / tertiary / ghost / outline / danger / danger-soft">
          <div className="flex flex-wrap items-center gap-3">
            <Button>主要</Button>
            <Button variant="secondary">次要</Button>
            <Button variant="tertiary">幽灵</Button>
            <Button variant="outline">描边</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">危险</Button>
            <Button variant="danger-soft">危险弱化</Button>
            <Button isDisabled>禁用</Button>
            <Button isIconOnly variant="secondary" aria-label="loading">
              <Spinner size="sm" />
            </Button>
          </div>
        </Section>

        <Section title="Chip / Badge / Avatar" desc="状态标签、角标、头像">
          <div className="flex flex-wrap items-center gap-4">
            <Chip>默认</Chip>
            <Chip color="accent">Accent</Chip>
            <Chip color="success">Success</Chip>
            <Chip color="warning">Warning</Chip>
            <Chip color="danger">Danger</Chip>
            <Badge.Anchor>
              <Avatar>
                <Avatar.Fallback>Y</Avatar.Fallback>
              </Avatar>
              <Badge color="danger" size="sm">
                5
              </Badge>
            </Badge.Anchor>
            <Badge.Anchor>
              <Avatar>
                <Avatar.Fallback>C</Avatar.Fallback>
              </Avatar>
              <Badge color="accent" size="sm">
                New
              </Badge>
            </Badge.Anchor>
          </div>
        </Section>

        <Section title="Card 卡片" desc="标题/描述/内容/页脚组合">
          <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
            <Card>
              <Card.Header>
                <Card.Title>卡片标题</Card.Title>
                <Card.Description>副标题描述文本</Card.Description>
              </Card.Header>
              <Card.Content>
                <p className="text-sm text-muted">卡片主体内容，可放任意组件。</p>
              </Card.Content>
              <Card.Footer>
                <Button size="sm" variant="secondary">
                  操作
                </Button>
              </Card.Footer>
            </Card>
            <Card>
              <Card.Header>
                <Card.Title>骨架屏</Card.Title>
                <Card.Description>加载占位</Card.Description>
              </Card.Header>
              <Card.Content className="space-y-3">
                <Skeleton className="h-3 w-3/5 rounded-lg" />
                <Skeleton className="h-3 w-4/5 rounded-lg" />
                <Skeleton className="h-3 w-2/5 rounded-lg" />
              </Card.Content>
            </Card>
          </div>
        </Section>

        <Section title="Tabs 选项卡" desc="React Aria Tabs，指示条动画">
          <TabsDemo />
        </Section>

        <Section title="弹层" desc="Modal / Popover / Tooltip / Dropdown（不与 antd 弹层互嵌）">
          <div className="flex flex-wrap items-center gap-4">
            <ModalDemo />
            <PopoverDemo />
            <DropdownDemo />
            <Tooltip delay={0}>
              <Button variant="tertiary">悬停出 Tooltip</Button>
              <Tooltip.Content>
                <p>这是 Tooltip</p>
              </Tooltip.Content>
            </Tooltip>
          </div>
        </Section>

        <Section title="表单控件" desc="Input / Switch / Slider / ProgressBar（antd Form 不托管这些控件）">
          <div className="flex w-full max-w-md flex-col gap-5">
            <Input fullWidth placeholder="HeroUI 输入框" aria-label="示例输入" />
            <Switch defaultSelected>
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
                开关默认开
              </Switch.Content>
            </Switch>
            <Slider defaultValue={30} className="w-full">
              <Label>滑块</Label>
              <Slider.Output />
              <Slider.Track>
                <Slider.Fill />
                <Slider.Thumb />
              </Slider.Track>
            </Slider>
            <ProgressBar aria-label="进度" value={64} className="w-full">
              <Label>进度</Label>
              <ProgressBar.Output />
              <ProgressBar.Track>
                <ProgressBar.Fill />
              </ProgressBar.Track>
            </ProgressBar>
          </div>
        </Section>

        <Section title="Toast 轻提示" desc="HeroUI 自带 Toast；全局请求错误仍走 antd message（AntdBridge）">
          <ToastDemo />
        </Section>

        <Section title="杂项" desc="Link / Separator / Spinner">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="#">链接文本</Link>
            <Separator orientation="vertical" className="h-5" />
            <span className="text-sm text-muted">竖分隔线两侧内容</span>
            <Separator className="w-full" />
            <Spinner color="accent" />
            <Spinner color="success" />
            <Spinner color="danger" />
          </div>
        </Section>

        <footer className="text-micro text-muted">
          接缝约定：同一表单只用一个体系；全局 message 归 antd；HeroUI 只用于独立交互区域。
        </footer>
      </div>
      {/* Toast.Provider 只作 toast 容器（portal 到 body，无 toast 时返回 null），不包裹页面内容 */}
      <Toast.Provider placement="bottom end" />
    </>
  )
}
