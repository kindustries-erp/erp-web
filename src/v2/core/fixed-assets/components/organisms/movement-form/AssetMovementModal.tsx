import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2NumberInput } from "@/v2/shared/components/atoms/v2-number-input";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Textarea } from "@/v2/shared/components/atoms/v2-textarea";
import { V2DatePicker } from "@/v2/shared/components/molecules/v2-date-picker";
import {
  V2DrawerFieldGrid,
  type V2DrawerFieldItem,
} from "@/v2/shared/components/molecules/v2-drawer-field-grid";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { assetMoney } from "../../../domain/fixedAssets.rules";
import type {
  FixedAssetDetail,
  MovementPayload,
  MovementType,
} from "../../../domain/fixedAssets.types";
import {
  movementError,
  toMovementForm,
  toMovementPayload,
  type MovementForm,
} from "../../../domain/movementForm";
import { useAssetText } from "../../../hooks/useAssetText";
import {
  AssetAccountSelect,
  AssetBranchSelect,
} from "../../molecules/asset-selects";

export interface AssetMovementModalProps {
  type: MovementType | null;
  asset: FixedAssetDetail;
  today: string;
  saving: boolean;
  onClose: () => void;
  onSubmit: (payload: MovementPayload) => void;
}

/** Phiếu biến động lập ngay trên thẻ: điều chuyển, đổi giá trị, thanh lý, báo mất. */
export function AssetMovementModal({
  type,
  asset,
  today,
  saving,
  onClose,
  onSubmit,
}: AssetMovementModalProps) {
  const a = useAssetText();
  const { t } = useV2Translation();
  const [form, setForm] = React.useState<MovementForm>(() =>
    toMovementForm(asset, today),
  );
  const [touched, setTouched] = React.useState(false);

  React.useEffect(() => {
    if (!type) return;
    setForm(toMovementForm(asset, today));
    setTouched(false);
  }, [type, asset, today]);

  if (!type) return null;
  const set = (patch: Partial<MovementForm>) =>
    setForm((prev) => ({ ...prev, ...patch }));
  const error = movementError(type, form, asset);
  const submit = () => {
    setTouched(true);
    if (!error) onSubmit(toMovementPayload(type, form));
  };

  const textField = (key: "holderName" | "location"): V2DrawerFieldItem => ({
    key,
    label: a(`fields.${key}`),
    render: () => (
      <V2Input
        aria-label={a(`fields.${key}`)}
        value={form[key]}
        onChange={(e) => set({ [key]: e.target.value })}
      />
    ),
  });

  const byType: Record<MovementType, V2DrawerFieldItem[]> = {
    TRANSFER: [
      {
        key: "toBranchId",
        label: a("movement.fields.toBranch"),
        render: () => (
          <AssetBranchSelect
            everyBranch
            aria-label={a("movement.fields.toBranch")}
            value={form.toBranchId}
            onChange={(v) => set({ toBranchId: v })}
          />
        ),
      },
      textField("holderName"),
      textField("location"),
    ],
    ADJUST: [
      {
        key: "delta",
        label: a("movement.fields.deltaInput"),
        render: () => (
          <V2NumberInput
            aria-label={a("movement.fields.deltaInput")}
            allowNegative
            decimals={0}
            value={form.delta}
            onValueChange={(v) => set({ delta: v })}
          />
        ),
      },
      {
        key: "months",
        label: a("movement.fields.months"),
        render: () => (
          <V2NumberInput
            aria-label={a("movement.fields.months")}
            min={1}
            decimals={0}
            value={form.months}
            onValueChange={(v) => set({ months: v })}
          />
        ),
      },
      {
        key: "offsetAccountId",
        label: a("movement.fields.offsetAccount"),
        render: () => (
          <AssetAccountSelect
            aria-label={a("movement.fields.offsetAccount")}
            placeholder={a(`movement.offsetDefault.${asset.invoiceFlag}`)}
            value={form.offsetAccountId}
            onChange={(v) => set({ offsetAccountId: v })}
          />
        ),
      },
    ],
    DISPOSAL: [],
    LOSS: [],
  };

  return (
    <V2Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={`${a(`movement.types.${type}`)}: ${asset.name}`}
      size="lg"
      footer={
        <div className="flex justify-end gap-2">
          <V2Button size="sm" variant="outline" onClick={onClose}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button size="sm" isLoading={saving} onClick={submit}>
            {a("movement.submit")}
          </V2Button>
        </div>
      }
    >
      <div className="space-y-3">
        <V2Text as="p" variant="body-sm" color="muted">
          {a(`movement.hints.${type}`, {
            remaining: assetMoney(asset.remaining),
          })}
        </V2Text>
        <V2DrawerFieldGrid
          columns={2}
          fields={[
            {
              key: "movementDate",
              label: a("movement.fields.movementDate"),
              required: true,
              render: () => (
                <V2DatePicker
                  aria-label={a("movement.fields.movementDate")}
                  value={form.movementDate}
                  onValueChange={(v) => set({ movementDate: v })}
                />
              ),
            },
            ...byType[type],
            {
              key: "reason",
              label: a("movement.fields.reason"),
              required: true,
              className: "sm:col-span-2",
              render: () => (
                <V2Textarea
                  aria-label={a("movement.fields.reason")}
                  rows={2}
                  value={form.reason}
                  onChange={(e) => set({ reason: e.target.value })}
                />
              ),
            },
          ]}
        />
        {touched && error && (
          <V2Text as="p" variant="helper" color="destructive" role="alert">
            {a(`errors.${error}`)}
          </V2Text>
        )}
      </div>
    </V2Modal>
  );
}
