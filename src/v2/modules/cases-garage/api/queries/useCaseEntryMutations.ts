import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  GarageCaseEntrySaveStep,
  type GarageCaseEntrySavePlan,
} from "@/v2/core/cases-garage";
import { casesApi } from "../casesApi";
import { invalidateCaseData } from "./invalidateCaseData";

/** Lưu dở: các nhóm trước `step` đã ghi xong, từ `step` trở đi chưa ghi. */
export class CaseEntrySaveError extends Error {
  constructor(
    readonly step: GarageCaseEntrySaveStep,
    readonly cause: unknown,
  ) {
    super(`Lưu phiếu dừng ở bước ${step}`);
    this.name = "CaseEntrySaveError";
  }
}

const runStep = async (
  step: GarageCaseEntrySaveStep,
  work: () => Promise<unknown>,
) => {
  try {
    await work();
  } catch (error) {
    throw new CaseEntrySaveError(step, error);
  }
};

/**
 * Gửi tuần tự: header → xóa dòng → sửa dòng → thêm dòng → báo giá → cấu hình. Báo giá gửi sau dòng vì
 * server kiểm chiết khấu và BH trả theo tổng các dòng đã lưu.
 */
export async function saveCaseEntry(
  caseId: string,
  plan: GarageCaseEntrySavePlan,
) {
  const { header, quote, config } = plan;
  if (header) {
    await runStep(GarageCaseEntrySaveStep.HEADER, () =>
      casesApi.update(caseId, header),
    );
  }
  await runStep(GarageCaseEntrySaveStep.LINES, async () => {
    for (const lineId of plan.removedLineIds) {
      await casesApi.removeLine(caseId, lineId);
    }
    for (const { lineId, payload } of plan.changedLines) {
      await casesApi.replaceLine(caseId, lineId, payload);
    }
    for (const payload of plan.addedLines) {
      await casesApi.addLine(caseId, payload);
    }
  });
  if (quote) {
    await runStep(GarageCaseEntrySaveStep.QUOTE, () =>
      casesApi.update(caseId, { quote }),
    );
  }
  if (config) {
    await runStep(GarageCaseEntrySaveStep.CONFIG, () =>
      casesApi.updateConfig(caseId, config),
    );
  }
}

interface RevertVariables {
  /** Bỏ trống: về KGara cho header theo `fields`. */
  lineId?: string;
  fields?: string[];
}

/** Lưu nhập liệu của một phiếu và về giá trị KGara. Xong (kể cả lỗi giữa chừng) thì tải lại một lần. */
export function useCaseEntryMutations(caseId: string) {
  const client = useQueryClient();
  const refresh = () => invalidateCaseData(client);

  const save = useMutation({
    mutationFn: (plan: GarageCaseEntrySavePlan) => saveCaseEntry(caseId, plan),
    onSettled: refresh,
  });
  const revert = useMutation({
    mutationFn: ({ lineId, fields }: RevertVariables) =>
      lineId
        ? casesApi.revertLine(caseId, lineId)
        : casesApi.revert(caseId, fields),
    onSettled: refresh,
  });

  return {
    saveEntry: save.mutateAsync,
    saving: save.isPending,
    revert: revert.mutateAsync,
    reverting: revert.isPending,
  };
}
