import {
  ArrowLeftRight,
  Ban,
  BarChart3,
  Boxes,
  CalendarCheck,
  ClipboardCheck,
  Download,
  Eye,
  PlayCircle,
  Plus,
} from "lucide-react";
import {
  ASSET_VIEW_VISIBILITY,
  AssetReportPanel,
  AssetRunPanel,
  buildAssetColumns,
  buildCountColumns,
  buildMovementColumns,
  fixedAssetsApi,
  useAssetCountsQuery,
  useAssetMovementsQuery,
  useAssetsQuery,
  type AssetCount,
  type AssetMovement,
  type FixedAsset,
} from "@/v2/core/fixed-assets";
import { V2Button, type V2ModuleTab } from "@/v2/shared/components";
import { v2ColumnPreferencesStorage } from "@/v2/shared/preferences/v2TablePreferenceStorages";
import type { V2RowAction } from "@/v2/shared/types/v2-table";
import { categoriesTab } from "./FixedAssetsPage.categoriesTab";
import type { FixedAssetsPageState } from "./FixedAssetsPage.hook";

const ICON = "h-3.5 w-3.5";
const TOOLBAR = { search: {}, filterPanel: {}, enableFullscreen: true };
const one = (items: V2RowAction[]) => (items.length ? [{ items }] : []);
/** V2ModulePage chỉ nhận một kiểu dòng cho mọi tab. */
const asRow = <T,>(tab: V2ModuleTab<T>) =>
  tab as unknown as V2ModuleTab<FixedAsset>;
const ALL_KEYS = Object.keys(ASSET_VIEW_VISIBILITY.all);

function assetsTab(s: FixedAssetsPageState): V2ModuleTab<FixedAsset> {
  const { a } = s;
  return {
    key: "assets",
    label: a("tabs.assets"),
    icon: Boxes,
    kind: "list",
    table: {
      tableId: "fixed-assets-table",
      mode: "server",
      columns: buildAssetColumns(a, s.openAsset),
      getRowKey: (row) => row.id,
      fetchOptions: fixedAssetsApi.columnOptions,
      onRowClick: (row) => s.openAsset(row.id),
      preferencesStorage: v2ColumnPreferencesStorage,
      emptyLabel: a("empty"),
      rowActions: (row) =>
        one([
          {
            label: a("actions.view"),
            icon: <Eye className={ICON} />,
            onClick: () => s.openAsset(row.id),
          },
          ...(row.status === "DRAFT" && s.can.update
            ? [
                {
                  label: a("actions.putInUse"),
                  icon: <PlayCircle className={ICON} />,
                  onClick: () => s.openAsset(row.id, "use"),
                },
              ]
            : []),
        ]),
      toolbarExtra: (
        <V2Button
          size="sm"
          variant="outline"
          leftIcon={<Download className={ICON} />}
          isLoading={s.exportAssets.isPending}
          onClick={() =>
            s.queryRef.current && s.exportAssets.mutate(s.queryRef.current)
          }
        >
          {a("actions.export")}
        </V2Button>
      ),
      toolbar: {
        ...TOOLBAR,
        viewModes: {
          items: (["overview", "all"] as const).map((key) => ({
            key,
            label: a(`views.${key}`),
            isSystem: true,
            columns: {
              visibility: ASSET_VIEW_VISIBILITY[key],
              order: ALL_KEYS,
            },
          })),
          activeKey: s.view,
          onSelect: s.setView,
        },
      },
    },
    useData: (query) => {
      // Xuất Excel theo đúng bộ lọc đang xem
      s.queryRef.current = query;
      return useAssetsQuery(query);
    },
  };
}

function movementsTab(s: FixedAssetsPageState): V2ModuleTab<AssetMovement> {
  const { a } = s;
  return {
    key: "movements",
    label: a("tabs.movements"),
    icon: ArrowLeftRight,
    kind: "list",
    table: {
      tableId: "fixed-assets-movements-table",
      mode: "server",
      columns: buildMovementColumns(a, s.openAsset),
      getRowKey: (row) => row.id,
      preferencesStorage: v2ColumnPreferencesStorage,
      emptyLabel: a("movement.empty"),
      rowActions: (row) =>
        one(
          row.status === "POSTED" && s.can.approve
            ? [
                {
                  label: a("movement.cancel"),
                  icon: <Ban className={ICON} />,
                  variant: "danger",
                  onClick: () => s.setCancelling(row),
                },
              ]
            : [],
        ),
      toolbar: TOOLBAR,
    },
    useData: useAssetMovementsQuery,
  };
}

function countsTab(s: FixedAssetsPageState): V2ModuleTab<AssetCount> {
  const { a } = s;
  return {
    key: "counts",
    label: a("tabs.counts"),
    icon: ClipboardCheck,
    kind: "list",
    table: {
      tableId: "fixed-assets-counts-table",
      mode: "client",
      columns: buildCountColumns(a, s.openCount),
      getRowKey: (row) => row.id,
      onRowClick: (row) => s.openCount(row.id),
      preferencesStorage: v2ColumnPreferencesStorage,
      emptyLabel: a("count.empty"),
      toolbarExtra: s.can.create ? (
        <V2Button
          size="sm"
          leftIcon={<Plus className={ICON} />}
          onClick={() => s.setCreatingCount(true)}
        >
          {a("count.create")}
        </V2Button>
      ) : undefined,
      toolbar: TOOLBAR,
    },
    useData: useAssetCountsQuery,
  };
}

/** Sáu tab của trang: sổ, tính tháng, biến động, kiểm kê, báo cáo, nhóm. */
export function buildFixedAssetsTabs(
  s: FixedAssetsPageState,
): V2ModuleTab<FixedAsset>[] {
  const { a } = s;
  return [
    assetsTab(s),
    {
      key: "run",
      label: a("tabs.run"),
      icon: CalendarCheck,
      kind: "dashboard",
      content: (
        <AssetRunPanel canApprove={s.can.approve} onOpenAsset={s.openAsset} />
      ),
    },
    asRow(movementsTab(s)),
    asRow(countsTab(s)),
    {
      key: "report",
      label: a("tabs.report"),
      icon: BarChart3,
      kind: "dashboard",
      content: <AssetReportPanel />,
    },
    asRow(categoriesTab(s)),
  ];
}
