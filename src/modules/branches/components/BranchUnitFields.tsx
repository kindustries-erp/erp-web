import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useT } from "@/core/i18n";
import { ErpAction, ErpResource } from "@/modules/system/types/rbac";
import { Combobox } from "@/shared/components/Combobox";
import { ConfirmModal } from "@/shared/components/ConfirmModal";
import { useHasPermission } from "@/shared/hooks/useHasPermission";
import {
  assignBranchUnitApi,
  BRANCH_UNIT_KEYS,
  getBranchUnitsApi,
  type Branch,
  type BranchUnitKey,
} from "../api/branchApi";

/** Tiền tố chung của mọi truy vấn chi nhánh V2: lưu xong thì menu, trang và form garage tải lại. */
const V2_BRANCHES_KEY = ["v2-branches"];
const QUERY_KEY = [...V2_BRANCHES_KEY, "units"];
const K = "thietlap.branchUnits.";

/** Chọn chi nhánh cho từng nhóm menu (Garage, Đào Trí, Lê Văn Lương) trên trang Chi nhánh. */
export function BranchUnitFields({ branches }: { branches: Branch[] }) {
  const t = useT();
  const queryClient = useQueryClient();
  const canUpdate = useHasPermission(
    ErpResource.ACCOUNTING_CONFIGS,
    ErpAction.UPDATE,
  );
  const [picked, setPicked] = useState<{
    unitKey: BranchUnitKey;
    branch: Branch;
  } | null>(null);

  const { data: units, isPending } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: getBranchUnitsApi,
    staleTime: 5 * 60_000,
  });

  const save = useMutation({
    mutationFn: ({ unitKey, branch }: NonNullable<typeof picked>) =>
      assignBranchUnitApi(unitKey, branch.id),
    onSuccess: () => {
      toast.success(t(`${K}saved`));
      return queryClient.invalidateQueries({ queryKey: V2_BRANCHES_KEY });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || e.message),
    onSettled: () => setPicked(null),
  });

  const options = branches
    .filter((b) => b.is_active)
    .map((b) => ({ value: b.id, label: b.name, code: b.code }));
  const nameOf = (unitKey: BranchUnitKey) => t(`${K}units.${unitKey}`);
  const fill = (key: string) =>
    picked
      ? t(`${K}${key}`)
          .split("{unit}")
          .join(nameOf(picked.unitKey))
          .split("{branch}")
          .join(picked.branch.name)
      : "";

  return (
    <div
      className="flex flex-wrap items-center gap-x-3 gap-y-2"
      data-testid="branch-units"
      title={canUpdate ? undefined : t(`${K}noPermission`)}
    >
      <span className="w-full text-xs font-medium sm:w-auto">
        {t(`${K}title`)}
      </span>
      {BRANCH_UNIT_KEYS.map((unitKey) => {
        const current = units?.find((u) => u.unitKey === unitKey);
        return (
          <div
            key={unitKey}
            className="flex items-center gap-1.5"
            data-testid={`branch-unit-${unitKey}`}
          >
            <span className="whitespace-nowrap text-xs text-muted-foreground">
              {nameOf(unitKey)}
            </span>
            <Combobox
              className="w-40 py-1.5"
              options={options}
              value={current?.branchId ?? ""}
              fallbackLabel={current?.branchName ?? undefined}
              placeholder={t(`${K}empty`)}
              onChange={(id: string) => {
                const branch = branches.find((b) => b.id === id);
                if (branch && id !== current?.branchId)
                  setPicked({ unitKey, branch });
              }}
              allowClear={false}
              disabled={!canUpdate || isPending || save.isPending}
            />
          </div>
        );
      })}
      <ConfirmModal
        open={!!picked}
        danger={false}
        title={fill("confirmTitle")}
        message={fill(
          picked?.unitKey === "garage"
            ? "confirmGarageMessage"
            : "confirmMessage",
        )}
        loading={save.isPending}
        onCancel={() => setPicked(null)}
        onConfirm={() => picked && save.mutate(picked)}
      />
    </div>
  );
}
