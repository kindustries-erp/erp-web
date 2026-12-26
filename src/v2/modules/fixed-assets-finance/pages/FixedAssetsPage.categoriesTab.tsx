import { Layers, Pencil, Plus, Trash2 } from "lucide-react";
import {
  buildCategoryColumns,
  useAssetCategoriesQuery,
  useAssetLoadError,
  type AssetCategory,
} from "@/v2/core/fixed-assets";
import { V2Button, type V2ModuleTab } from "@/v2/shared/components";
import { v2ColumnPreferencesStorage } from "@/v2/shared/preferences/v2TablePreferenceStorages";
import type { FixedAssetsPageState } from "./FixedAssetsPage.hook";

const ICON = "h-3.5 w-3.5";

function useCategoryRows() {
  const result = useAssetCategoriesQuery();
  useAssetLoadError(result.error);
  const items = result.data ?? [];
  return {
    items,
    total: items.length,
    loading: result.isFetching,
    refetch: () => void result.refetch(),
  };
}

/** Tab danh mục nhóm tài sản. */
export function categoriesTab(
  s: FixedAssetsPageState,
): V2ModuleTab<AssetCategory> {
  const { a, canEditCategories: shared } = s;
  const edit =
    shared && s.can.update
      ? (row: AssetCategory) => s.setCategory({ row })
      : undefined;
  return {
    key: "categories",
    label: a("tabs.categories"),
    icon: Layers,
    kind: "list",
    table: {
      tableId: "fixed-assets-categories-table",
      mode: "client",
      columns: buildCategoryColumns(a, edit),
      getRowKey: (row) => row.id,
      preferencesStorage: v2ColumnPreferencesStorage,
      emptyLabel: a("category.empty"),
      rowActions: (row) => [
        {
          items: [
            ...(edit
              ? [
                  {
                    label: a("category.edit"),
                    icon: <Pencil className={ICON} />,
                    onClick: () => edit(row),
                  },
                ]
              : []),
            ...(shared && s.can.remove
              ? [
                  {
                    label: a("category.remove"),
                    icon: <Trash2 className={ICON} />,
                    variant: "danger" as const,
                    onClick: () => s.setRemoving(row),
                  },
                ]
              : []),
          ],
        },
      ],
      toolbarExtra:
        shared && s.can.create ? (
          <V2Button
            size="sm"
            leftIcon={<Plus className={ICON} />}
            onClick={() => s.setCategory({ row: null })}
          >
            {a("category.create")}
          </V2Button>
        ) : undefined,
      toolbar: { search: {}, filterPanel: {}, enableFullscreen: true },
    },
    useData: useCategoryRows,
  };
}
