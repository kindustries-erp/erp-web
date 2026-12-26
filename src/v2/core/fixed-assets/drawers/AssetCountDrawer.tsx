import * as React from "react";
import { ClipboardCheck } from "lucide-react";
import { formatIsoDateForDisplay } from "@/v2/shared/components";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2DrawerInfoGrid } from "@/v2/shared/components/molecules/v2-drawer-info-grid";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  V2StandardDrawer,
  type DrawerAction,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { fixedAssetsApi } from "../api/fixedAssetsApi";
import {
  useAssetAction,
  useAssetCountQuery,
  useAssetLoadError,
} from "../api/fixedAssetsQueries";
import type { AssetCountLine } from "../domain/fixedAssets.types";
import {
  AssetCountLines,
  type CountLineEdit,
} from "../components/organisms/count-lines";
import { useAssetText } from "../hooks/useAssetText";

/** Biên bản kiểm kê: ghi kết quả từng tài sản, lưu dở được, chốt thì không sửa nữa. */
export function AssetCountDrawer({
  countId,
  canUpdate,
  canDelete,
  onClose,
}: {
  countId: string;
  canUpdate: boolean;
  canDelete: boolean;
  onClose: () => void;
}) {
  const a = useAssetText();
  const { t } = useV2Translation();
  const query = useAssetCountQuery(countId);
  useAssetLoadError(query.error);
  const count = query.data;
  const [edits, setEdits] = React.useState<Record<string, CountLineEdit>>({});
  const [confirm, setConfirm] = React.useState<"close" | "remove" | null>(null);
  const lines = (count?.lines ?? []).map((l) => ({ ...l, ...edits[l.id] }));
  const dirty = Object.keys(edits).length > 0;
  const editable = canUpdate && count?.status === "DRAFT";

  const saveLines = async () => {
    const changed = lines
      .filter((l) => l.id in edits)
      .map(({ id, result, note }) => ({ id, result, note }));
    if (changed.length) await fixedAssetsApi.saveCountLines(countId, changed);
  };
  const save = useAssetAction(saveLines, "saved", () => setEdits({}));
  const close = useAssetAction(
    async () => {
      await saveLines();
      await fixedAssetsApi.closeCount(countId);
    },
    "countClosed",
    () => {
      setEdits({});
      setConfirm(null);
    },
  );
  const remove = useAssetAction(
    () => fixedAssetsApi.removeCount(countId),
    "removed",
    onClose,
  );
  const edit = (line: AssetCountLine, patch: Partial<CountLineEdit>) =>
    setEdits((prev) => ({
      ...prev,
      [line.id]: { result: line.result, note: line.note, ...patch },
    }));

  const left = lines.filter((l) => !l.result).length;
  const actions: DrawerAction[] = [
    ...(canDelete && count?.status === "DRAFT"
      ? [
          {
            label: a("count.remove"),
            variant: "danger" as const,
            align: "left" as const,
            onClick: () => setConfirm("remove"),
          },
        ]
      : []),
    {
      label: t("v2.common.close", "Đóng"),
      variant: "outline",
      onClick: onClose,
    },
    ...(editable
      ? [
          {
            label: t("v2.common.save", "Lưu"),
            variant: "outline" as const,
            disabled: !dirty || save.isPending,
            loading: save.isPending,
            onClick: () => save.mutate(undefined),
          },
          {
            label: a("count.close"),
            primary: true,
            disabled: left > 0,
            disabledReason: a("count.left", { count: left }),
            onClick: () => setConfirm("close"),
          },
        ]
      : []),
  ];

  return (
    <>
      <V2StandardDrawer
        id={`fixed-asset-count-${countId}`}
        open
        mode={editable ? "edit" : "view"}
        confirmOnClose={dirty}
        onClose={onClose}
        icon={<ClipboardCheck className="h-4 w-4" />}
        title={count?.countNo ?? a("count.title")}
        titleExtra={
          count && (
            <V2Badge
              size="sm"
              variant={count.status === "CLOSED" ? "success" : "warning"}
            >
              {a(`count.statuses.${count.status}`)}
            </V2Badge>
          )
        }
        layout="1-column"
        size="lg"
        loading={query.isPending}
        error={query.isError ? a("loadError") : null}
        actions={actions}
      >
        {count && (
          <>
            <DrawerSection title={a("view.info")}>
              <V2DrawerInfoGrid
                rows={[
                  {
                    key: "date",
                    label: a("count.fields.countDate"),
                    value: formatIsoDateForDisplay(count.countDate),
                  },
                  {
                    key: "branch",
                    label: a("fields.branchName"),
                    value: count.branchName ?? "—",
                  },
                  {
                    key: "progress",
                    label: a("count.fields.counted"),
                    value: `${lines.length - left}/${lines.length}`,
                  },
                  {
                    key: "note",
                    label: a("fields.note"),
                    value: count.note ?? "—",
                  },
                ]}
              />
            </DrawerSection>
            <DrawerSection title={a("count.lines")} count={lines.length}>
              <AssetCountLines
                lines={lines}
                editable={editable}
                onEdit={edit}
              />
            </DrawerSection>
          </>
        )}
      </V2StandardDrawer>
      <V2ConfirmModal
        open={Boolean(confirm)}
        variant={confirm === "remove" ? "danger" : "warning"}
        title={a(`count.confirm.${confirm ?? "close"}.title`)}
        message={a(`count.confirm.${confirm ?? "close"}.message`)}
        confirmLabel={t("v2.common.confirm", "Xác nhận")}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        isLoading={close.isPending || remove.isPending}
        onConfirm={() =>
          (confirm === "remove" ? remove : close).mutate(undefined)
        }
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}
