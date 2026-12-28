import * as React from "react";
import { ProcurementReasonModal } from "@/v2/core/procurement";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2StatCard } from "@/v2/shared/components/molecules/v2-stat-card";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { fixedAssetsApi } from "../../../api/fixedAssetsApi";
import {
  useAssetAction,
  useAssetLoadError,
  useAssetRunQuery,
} from "../../../api/fixedAssetsQueries";
import {
  assetMoney,
  defaultMonth,
  monthLabel,
} from "../../../domain/fixedAssets.rules";
import type { RunBranch } from "../../../domain/fixedAssets.types";
import { useAssetText } from "../../../hooks/useAssetText";
import { AssetMonthSelect } from "../../molecules/asset-selects";
import { RunBranchTable, RunLinesTable } from "./AssetRunTables";

export interface AssetRunPanelProps {
  canApprove: boolean;
  onOpenAsset: (id: string) => void;
}

/** Tính hằng tháng: xem trước từng chi nhánh, chốt để sinh bút toán, bỏ chốt khi cần sửa. */
export function AssetRunPanel({ canApprove, onOpenAsset }: AssetRunPanelProps) {
  const a = useAssetText();
  const { t } = useV2Translation();
  const [month, setMonth] = React.useState(() => defaultMonth());
  const [posting, setPosting] = React.useState<RunBranch | null>(null);
  const [reopening, setReopening] = React.useState<RunBranch | null>(null);
  const run = useAssetRunQuery(month);
  useAssetLoadError(run.error);

  const post = useAssetAction(
    (branchId: string) => fixedAssetsApi.postRun(month, branchId),
    "runPosted",
    () => setPosting(null),
  );
  const reopen = useAssetAction(
    (reason: string) => fixedAssetsApi.reopenRun(reopening!.runId!, reason),
    "runReopened",
    () => setReopening(null),
  );

  const branches = run.data?.branches ?? [];
  const lines = run.data?.lines ?? [];
  const posted = branches.filter((b) => b.state === "POSTED").length;
  const withWork = branches.filter((b) => b.state !== "EMPTY").length;

  return (
    <div className="space-y-4" data-testid="asset-run-panel">
      <div className="flex flex-wrap items-center gap-3">
        <AssetMonthSelect
          label={a("run.period")}
          value={month}
          onChange={setMonth}
        />
        <V2Text as="p" variant="body-sm" color="muted">
          {a("run.hint")}
        </V2Text>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <V2StatCard
          label={a("run.totalOf", { month: monthLabel(month) })}
          value={assetMoney(run.data?.totalAmount)}
          loading={run.isPending}
        />
        <V2StatCard
          label={a("run.assetCount")}
          value={lines.length}
          loading={run.isPending}
        />
        <V2StatCard
          label={a("run.postedBranches")}
          value={`${posted}/${withWork}`}
          loading={run.isPending}
        />
      </div>
      {/* Bọc riêng để bảng cao theo số dòng, không chiếm hết màn hình */}
      <section>
        <RunBranchTable
          rows={branches}
          loading={run.isFetching}
          canApprove={canApprove}
          onPost={setPosting}
          onReopen={setReopening}
        />
      </section>
      <section className="space-y-2">
        <V2Text as="h3" variant="section-title">
          {a("run.lines")}
        </V2Text>
        <RunLinesTable
          rows={lines}
          branches={branches}
          loading={run.isFetching}
          onOpenAsset={onOpenAsset}
        />
      </section>
      <V2ConfirmModal
        open={Boolean(posting)}
        title={a("run.confirmTitle", { month: monthLabel(month) })}
        message={a("run.confirmMessage", {
          branch: posting?.branchName ?? "",
          amount: assetMoney(posting?.totalAmount),
          count: posting?.assetCount ?? 0,
        })}
        confirmLabel={a("run.post")}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        isLoading={post.isPending}
        onConfirm={() => {
          if (posting) post.mutate(posting.branchId);
        }}
        onCancel={() => setPosting(null)}
      />
      <ProcurementReasonModal
        open={Boolean(reopening)}
        title={a("run.reopenTitle", {
          month: monthLabel(month),
          branch: reopening?.branchName ?? "",
        })}
        isLoading={reopen.isPending}
        onCancel={() => setReopening(null)}
        onConfirm={(reason) => reopen.mutate(reason)}
      />
    </div>
  );
}
