/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ADMIN_PATH?: string;
  readonly VITE_ADMIN_PASSCODE_SHA256?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
