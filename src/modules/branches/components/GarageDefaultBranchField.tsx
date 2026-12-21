import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useT } from "@/core/i18n";
import { ErpAction, ErpResource } from "@/modules/system/types/rbac";
import { Combobox } from "@/shared/components/Combobox";
import { ConfirmModal } from "@/shared/components/ConfirmModal";
import { useHasPermission } from "@/shared/hooks/useHasPermission";
import {
  getGarageDefaultBranchApi,
  setGarageDefaultBranchApi,
  type Branch,
} from "../api/branchApi";

/** Dùng chung key với form garage (V2) để form nhận chi nhánh mới ngay sau khi lưu. */
const QUERY_KEY = ["v2-branches", "garage-default"];
const K = "thietlap.garageDefaultBranch.";

/** Ô chọn chi nhánh mặc định của garage trên trang Danh mục Chi nhánh. */
export function GarageDefaultBranchField({ branches }: { branches: Branch[] }) {
  const t = useT();
  const queryClient = useQueryClient();
  const canUpdate = useHasPermission(
    ErpResource.ACCOUNTING_CONFIGS,
    ErpAction.UPDATE,
  );
  const [picked, setPicked] = useState<Branch | null>(null);

  const { data: current, isLoading } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: getGarageDefaultBranchApi,
    staleTime: 5 * 60_000,
  });

  const save = useMutation({
    mutationFn: setGarageDefaultBranchApi,
    onSuccess: () => {
      toast.success(t(`${K}saved`, "Đã đổi chi nhánh mặc định của garage"));
      return queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message || e.message),
    onSettled: () => setPicked(null),
  });

  const options = branches
    .filter((b) => b.is_active)
    .map((b) => ({ value: b.id, label: b.name, code: b.code }));

  const pick = (id: string) => {
    if (!id || id === current?.id) return;
    setPicked(branches.find((b) => b.id === id) ?? null);
  };

  return (
    <div
      className="flex items-center gap-2"
      data-testid="garage-default-branch"
      title={
        canUpdate
          ? undefined
          : t(`${K}noPermission`, "Cần quyền sửa Cấu hình kế toán để đổi")
      }
    >
      <span className="whitespace-nowrap text-xs text-muted-foreground">
        {t(`${K}label`, "Chi nhánh mặc định của garage")}
      </span>
      <Combobox
        className="w-52 py-1.5"
        options={options}
        value={current?.id ?? ""}
        fallbackLabel={current?.name}
        onChange={pick}
        allowClear={false}
        disabled={!canUpdate || isLoading || save.isPending}
      />
      <ConfirmModal
        open={!!picked}
        danger={false}
        title={t(`${K}confirmTitle`, "Đổi chi nhánh mặc định của garage")}
        message={t(
          `${K}confirmMessage`,
          "Đơn mua và phiếu dịch vụ tạo mới sẽ điền sẵn {branch}. Chứng từ đã lưu không đổi.",
        ).replace("{branch}", picked?.name ?? "")}
        loading={save.isPending}
        onCancel={() => setPicked(null)}
        onConfirm={() => picked && save.mutate(picked.id)}
      />
    </div>
  );
}
