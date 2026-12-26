import * as React from "react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import {
  V2StandardTable,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { assetMoney } from "../../../domain/fixedAssets.rules";
import type {
  RunBranch,
  RunLine,
  RunState,
} from "../../../domain/fixedAssets.types";
import { useAssetText } from "../../../hooks/useAssetText";

const STATE_VARIANT: Record<
  RunState,
  "success" | "warning" | "destructive" | "secondary"
> = {
  POSTED: "success",
  READY: "warning",
  BLOCKED: "destructive",
  EMPTY: "secondary",
};

const amount = (value: number) => (
  <V2Text as="span" className="tabular-nums">
    {assetMoney(value)}
  </V2Text>
);

/** Mỗi chi nhánh một dòng: trạng thái của tháng và nút chốt, bỏ chốt. */
export function RunBranchTable({
  rows,
  loading,
  canApprove,
  onPost,
  onReopen,
}: {
  rows: RunBranch[];
  loading: boolean;
  canApprove: boolean;
  onPost: (row: RunBranch) => void;
  onReopen: (row: RunBranch) => void;
}) {
  const a = useAssetText();
  const columns = React.useMemo<V2Column<RunBranch>[]>(
    () => [
      {
        key: "branchName",
        label: a("fields.branchName"),
        size: 180,
        mobileSlot: "title",
        cell: (row) => row.branchName,
      },
      {
        key: "state",
        label: a("fields.status"),
        size: 140,
        mobileSlot: "badge",
        cell: (row) => (
          <V2Badge size="sm" variant={STATE_VARIANT[row.state]}>
            {a(`run.states.${row.state}`)}
          </V2Badge>
        ),
      },
      {
        key: "assetCount",
        label: a("run.assetCount"),
        size: 120,
        align: TableColumnAlign.RIGHT,
        mobileSlot: "meta",
        cell: (row) => row.assetCount,
      },
      {
        key: "totalAmount",
        label: a("run.amount"),
        size: 150,
        align: TableColumnAlign.RIGHT,
        mobileSlot: "meta",
        cell: (row) => amount(row.totalAmount),
      },
      {
        key: "notice",
        label: a("run.notice"),
        size: 340,
        mobileSlot: "meta",
        cell: (row) => (
          <V2Text as="span" variant="body-sm" className="whitespace-normal">
            {[
              row.blockedBy.length &&
                a("run.blockedBy", { codes: row.blockedBy.join(", ") }),
              row.draftCount && a("run.drafts", { count: row.draftCount }),
            ]
              .filter(Boolean)
              .join(". ") || "—"}
          </V2Text>
        ),
      },
      {
        key: "action",
        label: a("run.action"),
        size: 130,
        mobileSlot: "meta",
        cell: (row) => {
          if (!canApprove) return "—";
          if (row.state === "READY")
            return (
              <V2Button size="sm" onClick={() => onPost(row)}>
                {a("run.post")}
              </V2Button>
            );
          if (row.state === "POSTED" && row.runId)
            return (
              <V2Button
                size="sm"
                variant="outline"
                onClick={() => onReopen(row)}
              >
                {a("run.reopen")}
              </V2Button>
            );
          return "—";
        },
      },
    ],
    [a, canApprove, onPost, onReopen],
  );
  return (
    <V2StandardTable<RunBranch>
      tableId="fixed-assets-run-branches"
      mode="client"
      columns={columns}
      items={rows}
      loading={loading}
      getRowKey={(row) => row.branchId}
      hideToolbar
      hidePagination
      enableColumnVisibility={false}
      emptyLabel={a("run.empty")}
    />
  );
}

/** Từng tài sản được tính trong tháng, kèm chi nhánh chịu chi phí khi chia. */
export function RunLinesTable({
  rows,
  branches,
  loading,
  onOpenAsset,
}: {
  rows: RunLine[];
  branches: RunBranch[];
  loading: boolean;
  onOpenAsset: (id: string) => void;
}) {
  const a = useAssetText();
  const columns = React.useMemo<V2Column<RunLine>[]>(() => {
    const money = (
      key: "originalCost" | "amount" | "accumulatedAfter" | "remainingAfter",
      label: string,
    ): V2Column<RunLine> => ({
      key,
      label,
      size: 175,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "meta",
      summary: { variant: "amount" },
      cell: (row) => amount(row[key]),
    });
    const branchName = (id: string) =>
      branches.find((b) => b.branchId === id)?.branchName ?? "—";
    return [
      {
        key: "assetCode",
        label: a("fields.assetCode"),
        size: 170,
        mobileSlot: "subtitle",
        summary: { variant: "label", label: a("total") },
        cell: (row) => (
          <V2TableText
            text={row.assetCode}
            onDetailClick={() => onOpenAsset(row.assetId)}
          />
        ),
      },
      {
        key: "name",
        label: a("fields.name"),
        size: 230,
        mobileSlot: "title",
        cell: (row) => row.name,
      },
      {
        key: "branchId",
        label: a("fields.branchName"),
        size: 150,
        mobileSlot: "meta",
        accessor: (row) => branchName(row.branchId),
        cell: (row) => branchName(row.branchId),
      },
      {
        key: "invoiceFlag",
        label: a("fields.invoiceFlag"),
        size: 130,
        mobileSlot: "meta",
        cell: (row) => a(`books.${row.invoiceFlag}`),
      },
      money("originalCost", a("fields.originalCost")),
      money("amount", a("run.amount")),
      money("accumulatedAfter", a("run.accumulatedAfter")),
      money("remainingAfter", a("run.remainingAfter")),
      {
        key: "splits",
        label: a("run.splits"),
        size: 260,
        mobileSlot: "meta",
        cell: (row) => (
          <V2Text as="span" variant="body-sm" className="whitespace-normal">
            {row.splits
              .map((s) => `${s.branchName ?? "—"}: ${assetMoney(s.amount)}`)
              .join("; ")}
          </V2Text>
        ),
      },
    ];
  }, [a, branches, onOpenAsset]);
  return (
    <V2StandardTable<RunLine>
      tableId="fixed-assets-run-lines"
      mode="client"
      columns={columns}
      items={rows}
      loading={loading}
      getRowKey={(row) => row.assetId}
      hideToolbar
      emptyLabel={a("run.noLines")}
    />
  );
}
