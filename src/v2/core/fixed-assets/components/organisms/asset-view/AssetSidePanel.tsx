import { formatIsoDateForDisplay } from "@/v2/shared/components";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DrawerAuditTimeline } from "@/v2/shared/components/molecules/v2-drawer-audit-timeline";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { assetMoney } from "../../../domain/fixedAssets.rules";
import type { FixedAssetDetail } from "../../../domain/fixedAssets.types";
import { useAssetText } from "../../../hooks/useAssetText";

/** Cột phải của thẻ: giá trị và lịch sử. */
export function AssetSidePanel({ asset }: { asset: FixedAssetDetail }) {
  const a = useAssetText();
  const values = [
    ["originalCost", assetMoney(asset.originalCost)],
    ["accumulated", assetMoney(asset.accumulated)],
    ["remaining", assetMoney(asset.remaining)],
    ["monthlyAmount", assetMoney(asset.monthlyAmount)],
    ["chargedMonths", `${asset.chargedMonths}/${asset.months ?? "—"}`],
  ] as const;
  return (
    <>
      <DrawerSection title={a("view.value")}>
        <dl className="space-y-2">
          {values.map(([key, value]) => (
            <div key={key} className="flex justify-between gap-3">
              <dt>
                <V2Text variant="body-sm" color="muted">
                  {a(`fields.${key}`)}
                </V2Text>
              </dt>
              <dd>
                <V2Text className="font-medium tabular-nums">{value}</V2Text>
              </dd>
            </div>
          ))}
        </dl>
      </DrawerSection>
      <DrawerSection title={a("view.history")}>
        <DrawerAuditTimeline
          layout="stacked"
          items={asset.events.map((e) => ({
            id: e.id,
            action: a(`events.${e.eventType}`),
            actor: e.actorEmail ?? undefined,
            timestamp: formatIsoDateForDisplay(e.eventDate),
            details: e.note ?? undefined,
          }))}
        />
      </DrawerSection>
    </>
  );
}
