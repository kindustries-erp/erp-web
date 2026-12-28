import { Box } from "lucide-react";
import { todayIsoDate } from "@/v2/core/procurement";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import {
  V2StandardDrawer,
  type DrawerAction,
  type V2DropdownEntry,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { AssetStatusBadge } from "../components/organisms/asset-table";
import { AssetUseFormSections } from "../components/organisms/asset-form";
import { AssetSidePanel, AssetView } from "../components/organisms/asset-view";
import { AssetMovementModal } from "../components/organisms/movement-form";
import { MOVEMENT_TYPES } from "../domain/fixedAssets.types";
import { useAssetText } from "../hooks/useAssetText";
import { useAssetDrawer, type AssetDrawerMode } from "./AssetDrawer.hook";

export interface AssetDrawerProps {
  assetId: string;
  initialMode?: AssetDrawerMode;
  canUpdate: boolean;
  canDelete: boolean;
  onClose: () => void;
}

/** Thẻ tài sản: xem, đưa vào dùng, sửa mô tả và lập phiếu biến động. */
export function AssetDrawer({
  assetId,
  initialMode,
  canUpdate,
  canDelete,
  onClose,
}: AssetDrawerProps) {
  const a = useAssetText();
  const { t } = useV2Translation();
  const s = useAssetDrawer(assetId, onClose, initialMode);
  const { asset } = s;
  const viewing = s.mode === "view";
  const draft = asset?.status === "DRAFT";
  const inUse = asset?.status === "IN_USE";
  const untouched = !asset?.charges.length;

  const more: V2DropdownEntry[] = [];
  if (viewing && canUpdate && asset && asset.status !== "DISPOSED") {
    for (const type of MOVEMENT_TYPES) {
      if (draft && type !== "ADJUST") continue;
      more.push({
        label: a(`movement.actions.${type}`),
        onClick: () => s.setMovement(type),
      });
    }
    if (inUse && asset.sourceType === "PURCHASE" && untouched)
      more.push({
        label: a("actions.backToDraft"),
        onClick: () => s.setConfirm("backToDraft"),
      });
  }
  if (viewing && canDelete && asset?.sourceType === "OPENING" && untouched)
    more.push({
      label: a("actions.remove"),
      variant: "danger",
      onClick: () => s.setConfirm("remove"),
    });

  const actions: DrawerAction[] = viewing
    ? [
        {
          label: t("v2.common.close", "Đóng"),
          variant: "outline",
          onClick: onClose,
        },
        ...(draft && canUpdate
          ? [
              {
                label: a("actions.putInUse"),
                primary: true,
                onClick: () => s.start("use"),
              },
            ]
          : []),
      ]
    : [
        {
          label: t("v2.common.cancel", "Hủy"),
          variant: "outline",
          disabled: s.saving,
          onClick: s.toView,
        },
        {
          label:
            s.mode === "use"
              ? a("actions.putInUse")
              : t("v2.common.save", "Lưu"),
          primary: true,
          loading: s.saving,
          disabled: s.saving,
          onClick: s.submit,
        },
      ];

  return (
    <>
      <V2StandardDrawer
        id={`fixed-asset-${assetId}`}
        open
        onClose={onClose}
        mode={viewing ? "view" : "edit"}
        onToggleEdit={
          viewing && canUpdate && asset && asset.status !== "DISPOSED"
            ? () => s.start("edit")
            : undefined
        }
        onCancelEdit={viewing ? undefined : s.toView}
        confirmOnClose={!viewing}
        icon={<Box className="h-4 w-4" />}
        title={asset?.name ?? a("view.title")}
        titleExtra={asset && <AssetStatusBadge status={asset.status} a={a} />}
        subtitle={asset?.assetCode}
        layout={viewing && asset ? "2-columns" : "1-column"}
        size={viewing ? "xl" : "lg"}
        loading={s.loading}
        error={s.failed ? a("loadError") : null}
        rightPanel={
          viewing && asset ? <AssetSidePanel asset={asset} /> : undefined
        }
        actionDropdownItems={more.length ? more : undefined}
        actions={actions}
      >
        {asset && viewing && <AssetView asset={asset} />}
        {asset && !viewing && s.form && (
          <AssetUseFormSections
            asset={asset}
            form={s.form}
            errors={s.errors}
            full={s.mode === "use"}
            onChange={s.patchForm}
          />
        )}
      </V2StandardDrawer>
      {asset && (
        <AssetMovementModal
          type={s.movement}
          asset={asset}
          today={todayIsoDate()}
          saving={s.moving}
          onClose={() => s.setMovement(null)}
          onSubmit={s.submitMovement}
        />
      )}
      <V2ConfirmModal
        open={Boolean(s.confirm)}
        variant={s.confirm === "remove" ? "danger" : "warning"}
        title={a(`confirm.${s.confirm ?? "remove"}.title`)}
        message={a(`confirm.${s.confirm ?? "remove"}.message`)}
        confirmLabel={t("v2.common.confirm", "Xác nhận")}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        isLoading={s.confirming}
        onConfirm={s.runConfirm}
        onCancel={() => s.setConfirm(null)}
      />
    </>
  );
}
