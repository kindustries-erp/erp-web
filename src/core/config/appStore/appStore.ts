import { create } from "zustand";
import { persist } from "zustand/middleware";
import { TabInstance } from "@/shared/types";
import { pageToPath } from "@/shared/utils/pageUrl";
import { updateUserPreferencesApi } from "@/core/api/appConfigApi";
import { AppState, AppTheme, AppThemeEnum } from "./types";
import { applyDocumentTheme, registerThemeChangeCallback } from "./themeHelper";
import {
  STATIC_TABS,
  SECTION_ROOTS,
  DUPLICATABLE_PAGES,
  RETIRED_PAGE_KEYS,
} from "./constants";
import {
  getPathWithPreservedSearch,
  normalizeTabInstances,
} from "./tabHelpers";
import { applyRenamedPageKeys } from "./renamedPageKeys";

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentPage: "cases-garage",
      currentInstanceId: "",
      openTabs: [],
      forbidden: false,
      sidebarCollapsed: false,
      mobileSidebarOpen: false,
      appTheme: AppThemeEnum.SYSTEM,
      locale: "vi",
      isLoggedIn: false,
      companyProfileOpen: false,
      customFieldsDrawerOpen: false,
      customFieldsDrawerMode: "single",
      customFieldsDrawerModule: null,
      customFieldsDrawerLabel: undefined,
      customFieldsDrawerInitialTab: undefined,
      currentBranchId: null,
      customBreadcrumbs: null,

      setForbidden: (value) => set({ forbidden: value }),
      setCurrentBranchId: (id) => set({ currentBranchId: id }),
      setCustomBreadcrumbs: (crumbs) => set({ customBreadcrumbs: crumbs }),

      updateCurrentTabUrl: (instanceId, url) => {
        const { openTabs } = get();
        const idx = openTabs.findIndex((t) => t.instanceId === instanceId);
        if (idx === -1) return;
        const currentTab = openTabs[idx];
        if (currentTab.url === url) return;
        const newTabs = [...openTabs];
        newTabs[idx] = {
          ...currentTab,
          url,
        };
        set({ openTabs: newTabs });
      },

      navigate: (page, instanceIndex = 1) => {
        const { openTabs, currentInstanceId } = get();
        const instanceId = instanceIndex === 2 ? `${page}__2` : page;

        // 1. Lưu URL hiện tại của tab đang active trước khi chuyển đi
        const currentUrl =
          typeof window !== "undefined"
            ? window.location.pathname + window.location.search
            : undefined;
        const newTabs = openTabs.map((t) => {
          if (t.instanceId === currentInstanceId && currentUrl) {
            return { ...t, url: currentUrl };
          }
          return t;
        });

        // Trang chủ không nằm trong thanh tab làm việc
        if (page === "home") {
          set({
            currentPage: "home",
            currentInstanceId: "home",
            openTabs: newTabs,
            forbidden: false,
            mobileSidebarOpen: false,
            customBreadcrumbs: null,
          });
          const targetPath = pageToPath("home");
          const current =
            typeof window !== "undefined"
              ? window.location.pathname + window.location.search
              : "";
          if (current !== targetPath && typeof window !== "undefined") {
            window.history.pushState(null, "", targetPath);
          }
          return;
        }

        const existingTab = newTabs.find((t) => t.instanceId === instanceId);

        if (!existingTab) {
          const newTab: TabInstance = {
            instanceId,
            pageKey: page,
            instanceIndex,
          };
          const group = SECTION_ROOTS[page]?.group;
          const minUnpinnedIdx = newTabs.filter((t) => t.pinned).length;
          if (group) {
            let lastIdx = -1;
            newTabs.forEach((t, i) => {
              if (!t.pinned && SECTION_ROOTS[t.pageKey]?.group === group)
                lastIdx = i;
            });
            if (lastIdx >= minUnpinnedIdx)
              newTabs.splice(lastIdx + 1, 0, newTab);
            else newTabs.push(newTab);
          } else {
            newTabs.push(newTab);
          }
        }

        // Đánh dấu mốc dùng cho tab đang rời và tab đích, để Ctrl+K xếp theo gần nhất
        const now = Date.now();
        const stampedTabs = newTabs.map((t) =>
          t.instanceId === instanceId || t.instanceId === currentInstanceId
            ? { ...t, lastActiveAt: now }
            : t,
        );

        set({
          currentPage: page,
          currentInstanceId: instanceId,
          openTabs: stampedTabs,
          forbidden: false,
          mobileSidebarOpen: false,
          customBreadcrumbs: null,
        });

        // 2. Khôi phục URL: nếu tab mục tiêu đã có url lưu trước đó thì dùng lại url đó, ngược lại sinh basePath
        const targetSavedUrl = existingTab?.url;
        const defaultPath = pageToPath(
          page,
          undefined,
          instanceIndex === 2 ? { _i: "2" } : undefined,
        );
        let targetPath = targetSavedUrl || defaultPath;
        if (page === "erp-invoices" && !targetPath.includes("tab=")) {
          targetPath = pageToPath(
            "erp-invoices",
            "dashboard",
            instanceIndex === 2 ? { _i: "2" } : undefined,
          );
        } else if (
          page === "garage-procurement" &&
          !targetPath.includes("tab=")
        ) {
          targetPath = pageToPath(
            "garage-procurement",
            "requests",
            instanceIndex === 2 ? { _i: "2" } : undefined,
          );
        }
        const current =
          typeof window !== "undefined"
            ? window.location.pathname + window.location.search
            : "";
        if (current !== targetPath && typeof window !== "undefined") {
          window.history.pushState(null, "", targetPath);
        }
      },

      duplicateTab: (page) => {
        if (!DUPLICATABLE_PAGES.has(page)) return;
        const { openTabs } = get();
        const instances = openTabs.filter((t) => t.pageKey === page);
        if (instances.length >= 2) return;

        const instanceId = `${page}__2`;
        const instance1Idx = openTabs.findIndex(
          (t) => t.pageKey === page && t.instanceIndex === 1,
        );
        const newTab: TabInstance = {
          instanceId,
          pageKey: page,
          instanceIndex: 2,
        };

        const newTabs = [...openTabs];
        const minUnpinnedIdx = newTabs.filter((t) => t.pinned).length;
        if (instance1Idx >= 0 && instance1Idx + 1 >= minUnpinnedIdx) {
          newTabs.splice(instance1Idx + 1, 0, newTab);
        } else {
          newTabs.push(newTab);
        }

        set({
          currentPage: page,
          currentInstanceId: instanceId,
          openTabs: newTabs,
          forbidden: false,
          mobileSidebarOpen: false,
          customBreadcrumbs: null,
        });

        const path = pageToPath(page, undefined, { _i: "2" });
        const current = window.location.pathname + window.location.search;
        if (current !== path) history.pushState(null, "", path);
      },

      syncFromUrl: (page, tab, instanceIndex = 1) => {
        if (page === "dashboard") return;
        if (page === "home") {
          set({
            currentPage: "home",
            currentInstanceId: "home",
            forbidden: false,
            mobileSidebarOpen: false,
          });
          return;
        }
        const { openTabs } = get();
        let targetIndex: 1 | 2 = instanceIndex;
        let instanceId = targetIndex === 2 ? `${page}__2` : page;

        // If URL has _i=2, but page is not duplicatable, demote to instance 1
        if (targetIndex === 2 && !DUPLICATABLE_PAGES.has(page)) {
          targetIndex = 1;
          instanceId = page;
        }

        // If reload happened directly on _i=2 without instance 1 existing
        const instance1Exists = openTabs.some(
          (t) => t.pageKey === page && t.instanceIndex === 1,
        );
        if (targetIndex === 2 && !instance1Exists && openTabs.length <= 1) {
          // Demote instance 2 to instance 1 and clean URL
          targetIndex = 1;
          instanceId = page;
          const searchParams = new URLSearchParams(window.location.search);
          searchParams.delete("_i");
          const cleanQuery = searchParams.toString();
          const cleanUrl = pageToPath(
            page,
            tab,
            cleanQuery ? Object.fromEntries(searchParams.entries()) : undefined,
          );
          window.history.replaceState(null, "", cleanUrl);
        }

        const currentUrl =
          typeof window !== "undefined"
            ? window.location.pathname + window.location.search
            : undefined;

        const existingIdx = openTabs.findIndex(
          (t) => t.instanceId === instanceId,
        );
        const newTabs = [...openTabs];

        if (existingIdx === -1) {
          const newTab: TabInstance = {
            instanceId,
            pageKey: page,
            instanceIndex: targetIndex,
            url: currentUrl,
          };
          const group = SECTION_ROOTS[page]?.group;
          const minUnpinnedIdx = newTabs.filter((t) => t.pinned).length;
          if (group) {
            let lastIdx = -1;
            newTabs.forEach((t, i) => {
              if (!t.pinned && SECTION_ROOTS[t.pageKey]?.group === group)
                lastIdx = i;
            });
            if (lastIdx >= minUnpinnedIdx)
              newTabs.splice(lastIdx + 1, 0, newTab);
            else newTabs.push(newTab);
          } else {
            newTabs.push(newTab);
          }
        } else if (currentUrl) {
          newTabs[existingIdx] = {
            ...newTabs[existingIdx],
            url: currentUrl,
          };
        }

        set({
          currentPage: page,
          currentInstanceId: instanceId,
          openTabs: newTabs,
          forbidden: false,
          mobileSidebarOpen: false,
        });
      },

      preloadTab: (page) => {
        if (page === "home") return;
        const { openTabs } = get();
        if (openTabs.some((t) => t.pageKey === page)) return;
        const newTabs = [...openTabs];
        const newTab: TabInstance = {
          instanceId: page,
          pageKey: page,
          instanceIndex: 1,
        };
        const group = SECTION_ROOTS[page]?.group;
        const minUnpinnedIdx = newTabs.filter((t) => t.pinned).length;
        if (group) {
          let lastIdx = -1;
          newTabs.forEach((t, i) => {
            if (!t.pinned && SECTION_ROOTS[t.pageKey]?.group === group)
              lastIdx = i;
          });
          if (lastIdx >= minUnpinnedIdx) newTabs.splice(lastIdx + 1, 0, newTab);
          else newTabs.push(newTab);
        } else {
          newTabs.push(newTab);
        }
        set({ openTabs: newTabs });
      },

      closeTab: (idOrKey) => {
        const { openTabs, currentInstanceId } = get();
        if (openTabs.length <= 1) return;
        let idx = openTabs.findIndex((t) => t.instanceId === idOrKey);
        if (idx === -1) {
          idx = openTabs.findIndex((t) => t.pageKey === idOrKey);
        }
        if (idx === -1) return;
        const targetTab = openTabs[idx];
        if (STATIC_TABS[targetTab.pageKey] || targetTab.pinned) return;

        const rawNewTabs = openTabs.filter((_, i) => i !== idx);
        if (rawNewTabs.length === 0) return;
        const { normalizedTabs, nextCurrentId } = normalizeTabInstances(
          rawNewTabs,
          currentInstanceId,
        );

        if (currentInstanceId === targetTab.instanceId) {
          const nextTab =
            normalizedTabs[Math.min(idx, normalizedTabs.length - 1)];
          if (!nextTab) return;
          const path =
            nextTab.url ||
            getPathWithPreservedSearch(nextTab.pageKey, nextTab.instanceIndex);
          const current = window.location.pathname + window.location.search;
          if (current !== path) history.pushState(null, "", path);
          set({
            currentPage: nextTab.pageKey,
            currentInstanceId: nextTab.instanceId,
            openTabs: normalizedTabs,
            customBreadcrumbs: null,
          });
        } else {
          // If closing another tab, ensure current tab URL is preserved or demoted
          const currentTab = normalizedTabs.find(
            (t) => t.instanceId === nextCurrentId,
          );
          if (currentTab) {
            const path =
              currentTab.url ||
              getPathWithPreservedSearch(
                currentTab.pageKey,
                currentTab.instanceIndex,
              );
            const current = window.location.pathname + window.location.search;
            if (current !== path) history.replaceState(null, "", path);
            set({
              currentPage: currentTab.pageKey,
              currentInstanceId: currentTab.instanceId,
              openTabs: normalizedTabs,
            });
          } else {
            set({ openTabs: normalizedTabs });
          }
        }
      },

      closeOtherTabs: (idOrKey) => {
        const { openTabs, currentInstanceId } = get();
        let targetId = idOrKey;
        const exists = openTabs.some((t) => t.instanceId === targetId);
        if (!exists) {
          const byPage = openTabs.find((t) => t.pageKey === idOrKey);
          if (byPage) targetId = byPage.instanceId;
        }
        const rawKeepTabs = openTabs.filter(
          (t) =>
            t.instanceId === targetId ||
            STATIC_TABS[t.pageKey] ||
            Boolean(t.pinned),
        );
        if (rawKeepTabs.length === 0) return;
        const { normalizedTabs, nextCurrentId } = normalizeTabInstances(
          rawKeepTabs,
          currentInstanceId,
        );

        const isCurrentKept = normalizedTabs.some(
          (t) => t.instanceId === nextCurrentId,
        );
        const activeTab = isCurrentKept
          ? normalizedTabs.find((t) => t.instanceId === nextCurrentId)
          : (normalizedTabs.find((t) => t.instanceId === targetId) ??
            normalizedTabs[normalizedTabs.length - 1]);
        if (!activeTab) return;

        const path =
          activeTab.url ||
          getPathWithPreservedSearch(
            activeTab.pageKey,
            activeTab.instanceIndex,
          );
        const current = window.location.pathname + window.location.search;
        if (current !== path) {
          history.replaceState(null, "", path);
        }
        set({
          currentPage: activeTab.pageKey,
          currentInstanceId: activeTab.instanceId,
          openTabs: normalizedTabs,
          forbidden: false,
          mobileSidebarOpen: false,
          customBreadcrumbs: isCurrentKept ? get().customBreadcrumbs : null,
        });
      },

      closeAllTabs: () => {
        const { openTabs, currentInstanceId } = get();
        const staticKeep = openTabs.filter(
          (t) => STATIC_TABS[t.pageKey] || Boolean(t.pinned),
        );
        const fallbackKeep =
          staticKeep.length > 0
            ? staticKeep
            : openTabs
                .filter((t) => t.instanceId === currentInstanceId)
                .slice(0, 1);
        const keptRaw =
          fallbackKeep.length > 0 ? fallbackKeep : openTabs.slice(0, 1);
        if (keptRaw.length === 0) return;
        const { normalizedTabs, nextCurrentId } = normalizeTabInstances(
          keptRaw,
          currentInstanceId,
        );
        const activeTab =
          normalizedTabs.find((t) => t.instanceId === nextCurrentId) ??
          normalizedTabs[normalizedTabs.length - 1];
        if (!activeTab) return;

        const path =
          activeTab.url ||
          getPathWithPreservedSearch(
            activeTab.pageKey,
            activeTab.instanceIndex,
          );
        const current = window.location.pathname + window.location.search;
        if (current !== path) history.replaceState(null, "", path);
        set({
          currentPage: activeTab.pageKey,
          currentInstanceId: activeTab.instanceId,
          openTabs: normalizedTabs,
        });
      },

      closeTabsToRight: (idOrKey) => {
        const { openTabs, currentInstanceId } = get();
        let index = openTabs.findIndex((t) => t.instanceId === idOrKey);
        if (index < 0) {
          index = openTabs.findIndex((t) => t.pageKey === idOrKey);
        }
        if (index < 0) return;
        const rawKeepTabs = openTabs.filter((tab, tabIndex) => {
          if (tabIndex <= index) return true;
          return Boolean(STATIC_TABS[tab.pageKey] || tab.pinned);
        });
        if (rawKeepTabs.length === 0) return;
        const { normalizedTabs, nextCurrentId } = normalizeTabInstances(
          rawKeepTabs,
          currentInstanceId,
        );

        const isCurrentKept = normalizedTabs.some(
          (t) => t.instanceId === nextCurrentId,
        );
        const activeTab = isCurrentKept
          ? normalizedTabs.find((t) => t.instanceId === nextCurrentId)
          : normalizedTabs[normalizedTabs.length - 1];
        if (!activeTab) return;

        const path =
          activeTab.url ||
          getPathWithPreservedSearch(
            activeTab.pageKey,
            activeTab.instanceIndex,
          );
        const current = window.location.pathname + window.location.search;
        if (current !== path) history.replaceState(null, "", path);
        set({
          currentPage: activeTab.pageKey,
          currentInstanceId: activeTab.instanceId,
          openTabs: normalizedTabs,
          forbidden: false,
          mobileSidebarOpen: false,
          customBreadcrumbs: isCurrentKept ? get().customBreadcrumbs : null,
        });
      },

      togglePinTab: (idOrKey) => {
        const { openTabs } = get();
        let idx = openTabs.findIndex((t) => t.instanceId === idOrKey);
        if (idx === -1) {
          idx = openTabs.findIndex((t) => t.pageKey === idOrKey);
        }
        if (idx === -1) return;
        const updated = openTabs.map((t, i) =>
          i === idx ? { ...t, pinned: !t.pinned } : t,
        );
        const pinnedTabs = updated.filter((t) => t.pinned);
        const unpinnedTabs = updated.filter((t) => !t.pinned);
        set({ openTabs: [...pinnedTabs, ...unpinnedTabs] });
      },

      setTabOrder: (instanceIds) => {
        const { openTabs } = get();
        const byId = new Map(openTabs.map((t) => [t.instanceId, t]));
        const ordered: TabInstance[] = [];
        const seen = new Set<string>();
        for (const id of instanceIds) {
          const tab = byId.get(id);
          if (tab && !seen.has(id)) {
            ordered.push(tab);
            seen.add(id);
          }
        }
        for (const tab of openTabs) {
          if (!seen.has(tab.instanceId)) {
            ordered.push(tab);
          }
        }
        const pinnedTabs = ordered.filter((t) => t.pinned);
        const unpinnedTabs = ordered.filter((t) => !t.pinned);
        set({ openTabs: [...pinnedTabs, ...unpinnedTabs] });
      },

      reorderTabs: (sourceId, targetId) => {
        if (sourceId === targetId) return;
        const { openTabs } = get();
        const sourceIndex = openTabs.findIndex(
          (t) => t.instanceId === sourceId || t.pageKey === sourceId,
        );
        const targetIndex = openTabs.findIndex(
          (t) => t.instanceId === targetId || t.pageKey === targetId,
        );
        if (sourceIndex < 0 || targetIndex < 0) return;
        if (
          STATIC_TABS[openTabs[sourceIndex].pageKey] ||
          STATIC_TABS[openTabs[targetIndex].pageKey] ||
          Boolean(openTabs[sourceIndex].pinned) !==
            Boolean(openTabs[targetIndex].pinned)
        )
          return;

        const newTabs = [...openTabs];
        const [movedTab] = newTabs.splice(sourceIndex, 1);
        newTabs.splice(targetIndex, 0, movedTab);
        set({ openTabs: newTabs });
      },

      resetTabsToDefault: (page, updateHistory = true) => {
        const nextTabs: TabInstance[] =
          page === "home"
            ? []
            : [
                {
                  instanceId: page,
                  pageKey: page,
                  instanceIndex: 1,
                },
              ];
        set({
          currentPage: page,
          currentInstanceId: page,
          openTabs: nextTabs,
          forbidden: false,
          mobileSidebarOpen: false,
          customBreadcrumbs: null,
        });
        if (updateHistory && typeof window !== "undefined") {
          const targetPath = pageToPath(page);
          const current = window.location.pathname + window.location.search;
          if (current !== targetPath) {
            window.history.replaceState(null, "", targetPath);
          }
        }
      },

      toggleSidebar: () => {
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed }));
        setTimeout(() => window.dispatchEvent(new Event("resize")), 240);
      },
      setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),
      setCompanyProfileOpen: (open) => set({ companyProfileOpen: open }),
      openCustomFieldsDrawer: (moduleKeyOrAll, moduleLabelOrInitialTab) => {
        if (moduleKeyOrAll === "ALL" || !moduleKeyOrAll) {
          set({
            customFieldsDrawerOpen: true,
            customFieldsDrawerMode: "unified",
            customFieldsDrawerModule: null,
            customFieldsDrawerInitialTab: moduleLabelOrInitialTab || "INVOICE",
            customFieldsDrawerLabel: undefined,
          });
        } else {
          set({
            customFieldsDrawerOpen: true,
            customFieldsDrawerMode: "single",
            customFieldsDrawerModule: moduleKeyOrAll,
            customFieldsDrawerLabel: moduleLabelOrInitialTab,
            customFieldsDrawerInitialTab: undefined,
          });
        }
      },
      closeCustomFieldsDrawer: () =>
        set({
          customFieldsDrawerOpen: false,
          customFieldsDrawerModule: null,
          customFieldsDrawerLabel: undefined,
          customFieldsDrawerInitialTab: undefined,
        }),

      toggleAppTheme: () => {
        const order: AppTheme[] = [
          AppThemeEnum.CLASSIC_LIGHT,
          AppThemeEnum.CLASSIC_DARK,
          AppThemeEnum.SHELL_LIGHT,
          AppThemeEnum.SHELL_DARK,
          AppThemeEnum.MIDNIGHT,
          AppThemeEnum.MODERN_LIGHT,
          AppThemeEnum.MODERN_DARK,
          AppThemeEnum.SYSTEM,
        ];
        const idx = order.indexOf(get().appTheme);
        const appTheme = order[(idx + 1) % order.length];
        set({ appTheme });
        applyDocumentTheme(appTheme);
        if (get().isLoggedIn) {
          updateUserPreferencesApi({ theme: appTheme }).catch(() => {});
        }
      },
      setAppTheme: (theme) => {
        const raw = theme as string;
        const normalized: AppTheme =
          raw === AppThemeEnum.SHELL
            ? AppThemeEnum.SHELL_LIGHT
            : raw === "google-light"
              ? AppThemeEnum.MODERN_LIGHT
              : raw === "google-dark"
                ? AppThemeEnum.MODERN_DARK
                : (theme as AppTheme);
        set({ appTheme: normalized });
        applyDocumentTheme(normalized);
        if (get().isLoggedIn) {
          updateUserPreferencesApi({ theme: normalized }).catch(() => {});
        }
      },

      toggleLocale: () => {
        const newLocale = get().locale === "vi" ? "en" : "vi";
        set({ locale: newLocale });
        if (get().isLoggedIn) {
          updateUserPreferencesApi({ language: newLocale }).catch(() => {});
        }
      },
      setLocale: (locale) => {
        set({ locale });
        if (get().isLoggedIn) {
          updateUserPreferencesApi({ language: locale }).catch(() => {});
        }
      },

      login: () => {
        set({ isLoggedIn: true });
        applyDocumentTheme(get().appTheme);
      },
      logout: () => {
        set({
          isLoggedIn: false,
          currentPage: "cases-garage",
          currentInstanceId: "",
          openTabs: [],
        });
        applyDocumentTheme(AppThemeEnum.SYSTEM);
      },
    }),
    {
      name: "erp-app",
      partialize: (s) => ({
        sidebarCollapsed: s.sidebarCollapsed,
        appTheme: s.appTheme,
        locale: s.locale,
        isLoggedIn: s.isLoggedIn,
        currentBranchId: s.currentBranchId,
        openTabs: s.openTabs,
        currentPage: s.currentPage,
        currentInstanceId: s.currentInstanceId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Loại bỏ tab Tổng quan (/dashboard) đang tạm tắt khỏi state lưu cũ và giữ nhóm pinned ở đầu
          if (Array.isArray(state.openTabs)) {
            const renamed = applyRenamedPageKeys(
              state.openTabs,
              state.currentInstanceId,
              state.currentPage,
            );
            state.currentInstanceId = renamed.currentInstanceId;
            state.currentPage = renamed.currentPage;
            const cleaned = renamed.tabs.filter(
              (t) =>
                t.pageKey !== "dashboard" &&
                t.pageKey !== "home" &&
                !RETIRED_PAGE_KEYS.has(t.pageKey),
            );
            state.openTabs = [
              ...cleaned.filter((t) => t.pinned),
              ...cleaned.filter((t) => !t.pinned),
            ];
          } else {
            state.openTabs = [];
          }
          const activeExists = state.openTabs.find(
            (t) => t.instanceId === state.currentInstanceId,
          );
          if (!activeExists) {
            const firstTab = state.openTabs[0];
            state.currentInstanceId = firstTab?.instanceId ?? "";
            if (firstTab) {
              state.currentPage = firstTab.pageKey;
            }
          }
          const persistedTheme = state.appTheme as string | undefined;
          if (persistedTheme === AppThemeEnum.SHELL) {
            state.appTheme = AppThemeEnum.SHELL_LIGHT;
          } else if (
            persistedTheme === AppThemeEnum.CLASSIC ||
            persistedTheme === "orcaq" ||
            !persistedTheme
          ) {
            state.appTheme = AppThemeEnum.SYSTEM;
          }
          applyDocumentTheme(
            state.isLoggedIn ? state.appTheme : AppThemeEnum.SYSTEM,
          );
        } else {
          applyDocumentTheme(AppThemeEnum.SYSTEM);
        }
      },
    },
  ),
);

// Đồng bộ tự động 2 chiều khi OS/Browser thay đổi mode Light/Dark
registerThemeChangeCallback((theme) => {
  useAppStore.setState({ appTheme: theme });
  if (useAppStore.getState().isLoggedIn) {
    updateUserPreferencesApi({ theme }).catch(() => {});
  }
});
