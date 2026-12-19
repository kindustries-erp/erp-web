/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEV_ADMIN_PASSWORD?: string;
  /** Chỉ `.storybook/main.ts` đặt giá trị này. */
  readonly VITE_STORYBOOK?: string;
}

declare const __APP_BUILD_VERSION__: string;
declare const __APP_ENV__: string;
