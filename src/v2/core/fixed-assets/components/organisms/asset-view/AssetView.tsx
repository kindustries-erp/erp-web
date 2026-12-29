import { formatIsoDateForDisplay } from "@/v2/shared/components";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { V2DrawerInfoGrid } from "@/v2/shared/components/molecules/v2-drawer-info-grid";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2DrawerLinesTable } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { useChartAccountOptionsQuery } from "@/v2/core/chart-of-accounts";
import { assetMoney, monthLabel } from "../../../domain/fixedAssets.rules";
import type { FixedAssetDetail } from "../../../domain/fixedAssets.types";
import { useAssetText } from "../../../hooks/useAssetText";

const day = (value: string | null) =>
  value ? formatIsoDateForDisplay(value) : "—";
const CHARGES_MAX_HEIGHT = "22rem";

function useAccountLabel() {
  const accounts = useChartAccountOptionsQuery();
  return (id: string | null | undefined) => {
    const found = accounts.data?.find((acc) => acc.id === id);
    return found ? `${found.accountCode} · ${found.accountName}` : "—";
  };
}

/** Cột trái của thẻ: thông tin chung, nơi chịu chi phí và các tháng đã trích. */
export function AssetView({ asset }: { asset: FixedAssetDetail }) {
  const a = useAssetText();
  const accountLabel = useAccountLabel();
  const f = (key: string) => a(`fields.${key}`);
  const charges = [...asset.charges].reverse();
  const shares = asset.allocations.length
    ? asset.allocations
    : [
        {
          branchId: asset.branchId,
          branchName: asset.branchName,
          percent: 100,
        },
      ];

  return (
    <>
      {asset.warnings.map((code) => (
        <V2AlertBanner key={code} tone={V2AlertBannerTone.WARNING}>
          {a(`warnings.${code}`)}
        </V2AlertBanner>
      ))}
      <DrawerSection title={a("view.info")}>
        <V2DrawerInfoGrid
          rows={[
            {
              key: "class",
              label: f("assetClass"),
              value: a(`classes.${asset.assetClass}`),
            },
            {
              key: "category",
              label: f("categoryName"),
              value: asset.categoryName ?? "—",
            },
            {
              key: "branch",
              label: f("branchName"),
              value: asset.branchName ?? "—",
            },
            {
              key: "book",
              label: f("invoiceFlag"),
              value: a(`books.${asset.invoiceFlag}`),
            },
            { key: "date", label: f("inUseDate"), value: day(asset.inUseDate) },
            {
              key: "holder",
              label: f("holderName"),
              value: asset.holderName ?? "—",
            },
            {
              key: "location",
              label: f("location"),
              value: asset.location ?? "—",
            },
            {
              key: "serial",
              label: f("serialNo"),
              value: asset.serialNo ?? "—",
            },
            {
              key: "source",
              label: f("source"),
              className: "col-span-2",
              value: asset.orderNo
                ? [asset.orderNo, asset.supplierName]
                    .filter(Boolean)
                    .join(" · ")
                : a(`sources.${asset.sourceType}`),
            },
            {
              key: "note",
              label: f("note"),
              className: "col-span-2",
              hidden: !asset.note,
              value: asset.note ?? "",
            },
          ]}
        />
      </DrawerSection>
      <DrawerSection title={a("allocation.title")}>
        <V2DrawerLinesTable
          ariaLabel={a("allocation.title")}
          columns={[
            {
              id: "branch",
              header: f("branchName"),
              grow: true,
              minWidth: 140,
            },
            {
              id: "account",
              header: f("expenseAccount"),
              grow: true,
              minWidth: 180,
            },
            { id: "percent", header: "%", width: 80, align: "right" },
          ]}
          rows={shares}
          getRowKey={(row) => row.branchId}
          renderCell={(col, row) =>
            col.id === "branch"
              ? (row.branchName ?? "—")
              : col.id === "account"
                ? accountLabel(
                    ("expenseAccountId" in row && row.expenseAccountId) ||
                      asset.expenseAccountId,
                  )
                : row.percent
          }
        />
      </DrawerSection>
      <DrawerSection title={a("view.charges")} count={charges.length}>
        <V2DrawerLinesTable
          ariaLabel={a("view.charges")}
          maxHeight={CHARGES_MAX_HEIGHT}
          emptyLabel={a("view.noCharges")}
          columns={[
            { id: "period", header: a("form.month"), width: 110 },
            {
              id: "amount",
              header: a("run.amount"),
              grow: true,
              minWidth: 110,
              align: "right",
            },
            {
              id: "accumulated",
              header: f("accumulated"),
              grow: true,
              minWidth: 110,
              align: "right",
            },
          ]}
          rows={charges}
          getRowKey={(row) => row.period}
          renderCell={(col, row) =>
            col.id === "period"
              ? monthLabel(row.period)
              : assetMoney(
                  col.id === "amount" ? row.amount : row.accumulatedAfter,
                )
          }
        />
      </DrawerSection>
    </>
  );
}
