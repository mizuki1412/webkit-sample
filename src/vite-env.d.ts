/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME: string
  readonly VITE_REQUEST_BASE_URL: string
  readonly VITE_ROUTE_MODE: string
  readonly VITE_ROUTE_BASE_URL: string
  readonly VITE_ASSETS_BASE_URL: string
  readonly VITE_TITLE: string
  readonly VITE_TITLE_SIMPLE: string
  readonly VITE_TITLE_APP: string
  readonly VITE_AUTH_DISABLE?: string
  readonly VITE_PROXY_TARGET?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module "virtual:svg-icons-register"
