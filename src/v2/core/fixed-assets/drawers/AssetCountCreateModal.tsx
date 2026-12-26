import * as React from "react";
import { todayIsoDate } from "@/v2/core/procurement";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2DatePicker } from "@/v2/shared/components/molecules/v2-date-picker";
import { V2DrawerFieldGrid } from "@/v2/shared/components/molecules/v2-drawer-field-grid";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { fixedAssetsApi } from "../api/fixedAssetsApi";
import { useAssetAction } from "../api/fixedAssetsQueries";
import { AssetBranchSelect } from "../components/molecules/asset-selects";
import { useAssetText } from "../hooks/useAssetText";

/** Lập biên bản kiểm kê: hệ thống lấy sẵn mọi tài sản đang dùng của chi nhánh. */
export function AssetCountCreateModal({
  branchId: lockedBranch,
  onClose,
  onCreated,
}: {
  branchId?: string | null;
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const a = useAssetText();
  const { t } = useV2Translation();
  const [branchId, setBranchId] = React.useState(lockedBranch ?? null);
  const [countDate, setCountDate] = React.useState<string | null>(
    todayIsoDate(),
  );
  const [note, setNote] = React.useState("");
  const create = useAssetAction(
    () =>
      fixedAssetsApi.createCount({
        branchId: branchId!,
        countDate: countDate!,
        note: note.trim() || null,
      }),
    "countCreated",
    (result) => onCreated(result.id),
  );

  return (
    <V2Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={a("count.create")}
      description={a("count.createHint")}
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <V2Button size="sm" variant="outline" onClick={onClose}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button
            size="sm"
            disabled={!branchId || !countDate}
            isLoading={create.isPending}
            onClick={() => create.mutate(undefined)}
          >
            {a("count.create")}
          </V2Button>
        </div>
      }
    >
      <V2DrawerFieldGrid
        columns={1}
        fields={[
          {
            key: "branchId",
            label: a("fields.branchName"),
            required: true,
            render: () => (
              <AssetBranchSelect
                value={branchId}
                disabled={Boolean(lockedBranch)}
                onChange={setBranchId}
              />
            ),
          },
          {
            key: "countDate",
            label: a("count.fields.countDate"),
            required: true,
            render: () => (
              <V2DatePicker value={countDate} onValueChange={setCountDate} />
            ),
          },
          {
            key: "note",
            label: a("fields.note"),
            render: () => (
              <V2Input
                aria-label={a("fields.note")}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            ),
          },
        ]}
      />
    </V2Modal>
  );
}
