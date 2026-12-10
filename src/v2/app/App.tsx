import * as React from "react";
import "@/v2/shared/styles/index.css";
import { V2DrawerFloatingDock } from "@/v2/shared/components";
import { V2MiniViewRegistryProvider } from "@/v2/shared/context/V2MiniViewRegistryContext";
import { V2MiniViewHost } from "./mini-views/V2MiniViewHost";
import { V2GlobalDocumentHost } from "./mini-views/V2GlobalDocumentHost";
import { v2MiniViewRegistry } from "./mini-views/v2MiniViewRegistry";
import { AppProviders } from "./providers";
import { V2RouterView } from "./router";

export const V2App: React.FC = () => {
  return (
    <AppProviders>
      <V2MiniViewRegistryProvider registry={v2MiniViewRegistry}>
        <V2RouterView />
        <V2GlobalDocumentHost />
        <V2MiniViewHost />
        <V2DrawerFloatingDock />
      </V2MiniViewRegistryProvider>
    </AppProviders>
  );
};

export default V2App;
