/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ROBLOX_CLIENT_ID: string;
  readonly VITE_ROBLOX_CLIENT_SECRET: string;
  readonly VITE_ROBLOX_REDIRECT_URI: string;
  readonly VITE_BACKEND_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
