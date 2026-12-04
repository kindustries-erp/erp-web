import { PageKey, TabInstance } from "@/shared/types";

export type AppTheme =
  | "system"
  | "shell"
  | "shell-light"
  | "shell-dark"
  | "classic"
  | "classic-light"
  | "classic-dark"
  | "midnight"
  | "google-light"
  | "google-dark";

export enum AppThemeEnum {
  SYSTEM = "system",
  CLASSIC = "classic",
  CLASSIC_LIGHT = "classic-light",
  CLASSIC_DARK = "classic-dark",
  SHELL = "shell",
  SHELL_LIGHT = "shell-light",
  SHELL_DARK = "shell-dark",
  MIDNIGHT = "midnight",
  GOOGLE_LIGHT = "google-light",
  GOOGLE_DARK = "google-dark",
}

export interface AppState {
  currentPage: PageKey;
  currentInstanceId: string;
  openTabs: TabInstance[];
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  appTheme: AppTheme;
  locale: "vi" | "en";
  isLoggedIn: boolean;
  forbidden: boolean;
  companyProfileOpen: boolean;
  customFieldsDrawerOpen: boolean;
  customFieldsDrawerMode: "unified" | "single";
  customFieldsDrawerModule: string | null;
  customFieldsDrawerLabel?: string;
  customFieldsDrawerInitialTab?: string;
  currentBranchId: string | null;
  customBreadcrumbs: Array<[string, string?]> | null;
  setForbidden: (value: boolean) => void;
  setCurrentBranchId: (id: string | null) => void;
  navigate: (page: PageKey, instanceIndex?: 1 | 2) => void;
  updateCurrentTabUrl: (instanceId: string, url: string) => void;
  duplicateTab: (page: PageKey) => void;
  syncFromUrl: (page: PageKey, tab?: string, instanceIndex?: 1 | 2) => void;
  closeTab: (idOrKey: string) => void;
  closeOtherTabs: (idOrKey: string) => void;
  closeAllTabs: () => void;
  closeTabsToRight: (idOrKey: string) => void;
  togglePinTab: (idOrKey: string) => void;
  setTabOrder: (instanceIds: string[]) => void;
  reorderTabs: (sourceId: string, targetId: string) => void;
  resetTabsToDefault: (page: PageKey, updateHistory?: boolean) => void;
  toggleSidebar: () => void;
  setMobileSidebarOpen: (open: boolean) => void;
  setCompanyProfileOpen: (open: boolean) => void;
  openCustomFieldsDrawer: (
    moduleKeyOrAll: string,
    moduleLabelOrInitialTab?: string,
  ) => void;
  closeCustomFieldsDrawer: () => void;
  toggleAppTheme: () => void;
  setAppTheme: (theme: AppTheme) => void;
  toggleLocale: () => void;
  setLocale: (locale: "vi" | "en") => void;
  login: () => void;
  logout: () => void;
  setCustomBreadcrumbs: (crumbs: Array<[string, string?]> | null) => void;
  preloadTab: (page: PageKey) => void;
}
