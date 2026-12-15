import {useEffect, useMemo, useState} from "react"
import {Drawer, Layout, Menu, type MenuProps} from "antd"
import {MenuFoldOutlined, MenuUnfoldOutlined, UserOutlined} from "@ant-design/icons"
import {useStore} from "zustand"
import {configKit} from "@web-frame/store"
import {RouteMetaKey, storePageMenu, useNavigateByName, useRouteInfo, visibleChildren} from "@web-frame/router"
import {KeepAliveOutlet, useLayoutTabs, UserCenter} from "@web-frame/components-layout"
import {KitIcon} from "@web-frame/components"
import "./layout-admin.css"

const {Sider, Header, Content} = Layout

/** 示例项目布局：品牌卡侧栏 + 顶栏标签页（keep-alive）+ 个人中心浮钮 */
export default function LayoutAdmin() {
  const menuItems = useStore(storePageMenu, (s) => s.items)
  const current = useRouteInfo()
  const navigateByName = useNavigateByName()
  const [collapsed, setCollapsed] = useState(false)
  const [usercenter, setUsercenter] = useState(false)
  const [openKeys, setOpenKeys] = useState<string[]>([])
  const [preOpenKeys, setPreOpenKeys] = useState<string[]>([])

  const title = current.meta?.[RouteMetaKey.menuTitle] as string | undefined
  const {tabs, removeTab} = useLayoutTabs(current.name, title)
  const aliveNames = tabs.map((t) => t.name)
  const currentName = current.name

  const selectedKeys = [current.meta?.[RouteMetaKey.parentName] || current.name]

  const items: MenuProps["items"] = useMemo(
    () =>
      menuItems
        .map((item) => {
          const children = visibleChildren(item)
          if (children.length > 0) {
            return {
              key: item.name,
              icon: <KitIcon className="h-4 w-4" name={item.menuIcon} />,
              label: item.menuTitle,
              children: children.map((child) => ({key: child.name, label: child.menuTitle})),
            }
          }
          if (item.name && item.component && (!item.authFunc || item.authFunc())) {
            return {
              key: item.name,
              icon: <KitIcon className="h-4 w-4" name={item.menuIcon} />,
              label: item.menuTitle,
            }
          }
          return null
        })
        .filter(Boolean) as MenuProps["items"],
    [menuItems],
  )

  // 选中项属于分组时自动展开父级
  useEffect(() => {
    const key = selectedKeys[0]
    const parent = menuItems.find((item) => (item.children || []).some((child) => child.name === key))
    if (parent && !openKeys.includes(parent.name)) {
      setOpenKeys([parent.name])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKeys[0], menuItems])

  function closeTab(name: string) {
    const ret = removeTab(name)
    if (ret.nextName) navigateByName(ret.nextName)
  }

  function setCollapse(collapse: boolean) {
    setCollapsed(collapse)
    if (collapse) {
      setPreOpenKeys(openKeys)
      setOpenKeys([])
    } else {
      setOpenKeys(preOpenKeys)
    }
  }

  return (
    <>
      <Layout id="home_page">
        <Sider trigger={null} collapsible collapsed={collapsed} width={200}>
          <div className={"sider-brand" + (collapsed ? " is-collapsed" : "")}>
            {!collapsed ? (
              <span className="sider-brand-title" onClick={() => navigateByName("index")}>
                {configKit.title}
              </span>
            ) : null}
            <button
              className="sider-collapse"
              type="button"
              title={collapsed ? "展开菜单" : "收起菜单"}
              onClick={() => setCollapse(!collapsed)}
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </button>
          </div>
          <div
            className="sider-menu-scroll overflow-auto no-scrollbar"
            style={{height: "calc(100vh - 64px)", padding: "0 12px"}}
          >
            <Menu
              mode="inline"
              selectedKeys={selectedKeys}
              openKeys={collapsed ? [] : openKeys}
              onOpenChange={(keys) => setOpenKeys(keys as string[])}
              onClick={(info) => navigateByName(info.key)}
              items={items}
            />
          </div>
        </Sider>
        <Layout>
          <Header className="topbar w-full flex items-center" style={{padding: 0}}>
            <nav className="topbar-tabs">
              {tabs.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  className={"topbar-tab" + (t.name === currentName ? " topbar-tab-active" : "")}
                  onClick={() => navigateByName(t.name)}
                >
                  {t.title}
                  {tabs.length > 1 ? (
                    <span
                      className="topbar-tab-close"
                      title="关闭标签"
                      onClick={(e) => {
                        e.stopPropagation()
                        closeTab(t.name)
                      }}
                    >
                      ×
                    </span>
                  ) : null}
                </button>
              ))}
            </nav>
            <button className="topbar-user" type="button" title="个人中心" onClick={() => setUsercenter(true)}>
              <UserOutlined />
            </button>
          </Header>
          <Content className="overflow-auto" style={{height: "calc(100vh - 64px)"}}>
            <div className="w-full min-h-full">
              <KeepAliveOutlet activeName={currentName} aliveNames={aliveNames} />
            </div>
          </Content>
        </Layout>
      </Layout>
      <Drawer
        open={usercenter}
        title="个人中心"
        width={300}
        placement="right"
        onClose={() => setUsercenter(false)}
      >
        <UserCenter />
      </Drawer>
    </>
  )
}
