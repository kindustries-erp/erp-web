import "./garageProcurementRequests.locale";
import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  type AiReadSource,
  useAiAttachmentFiles,
  useAiAttachmentReader,
} from "@/v2/core/ai-hub";
import {
  showProcurementError,
  showProcurementSuccess,
  type ProcurementRequestPanelContext,
} from "@/v2/core/procurement";
import {
  createV2OwnerFilesApi,
  useV2OwnerFilesQuery,
  useV2UploadFilesMutation,
  v2FilesKeys,
} from "@/v2/shared/files";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { garageInvoiceAssistantApi } from "./garageAiHub.api";
import {
  applyAiLinesToForm,
  garagePrAttachmentsPath,
  isAiReadableFile,
  isFilledLine,
} from "./garageRequestAi.helper";

const UPLOAD_CATEGORY = "HOA_DON";

/** Tệp đính kèm + AI đọc tệp của drawer đề nghị mua garage. */
export function useGarageRequestFilesPanel(
  ctx: ProcurementRequestPanelContext,
) {
  const { t } = useV2Translation();
  const queryClient = useQueryClient();
  const canUseAi = useV2HasPermission({
    collection: V2ErpResource.AI_HUB_GARAGE,
    action: V2ErpAction.CREATE,
  });
  const canCreateItems = useV2HasPermission({
    collection: V2ErpResource.GARAGE_ITEMS,
    action: V2ErpAction.CREATE,
  });
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.GARAGE_PROCUREMENT_REQUESTS,
    action: V2ErpAction.UPDATE,
  });
  const canRead = canUseAi && ctx.linesEditable;

  const filesApi = React.useMemo(
    () =>
      createV2OwnerFilesApi(garagePrAttachmentsPath(ctx.documentId ?? "new")),
    [ctx.documentId],
  );
  const saved = useV2OwnerFilesQuery(
    filesApi,
    Boolean(ctx.documentId) && canRead,
  );
  const upload = useV2UploadFilesMutation(filesApi);
  const local = useAiAttachmentFiles();

  const linesRef = React.useRef(ctx.lines);
  linesRef.current = ctx.lines;
  const unitNote = (unit: string) =>
    t("v2.garageProcurementRequests.ai.unitNote", {
      defaultValue: "ĐVT: {{unit}}",
      unit,
    });

  const reader = useAiAttachmentReader({
    api: garageInvoiceAssistantApi,
    canCreateItems,
    hasExistingLines: () => linesRef.current.some(isFilledLine),
    onApply: (lines, mode) => {
      ctx.setLines(applyAiLinesToForm(linesRef.current, lines, mode, unitNote));
      showProcurementSuccess(
        t("v2.aiHub.attachment.applied", {
          defaultValue:
            "Đã điền {{count}} dòng hàng từ AI. Kiểm tra lại trước khi lưu.",
          count: lines.length,
        }),
      );
    },
  });

  const savedSources: AiReadSource[] = (saved.data?.items ?? [])
    .filter(isAiReadableFile)
    .map((file) => ({
      id: `saved-${file.id}`,
      name: file.fileName,
      load: async () => {
        const blob = await filesApi.downloadBlob!(file.id);
        return new File([blob], file.fileName, {
          type: file.mimeType ?? blob.type,
        });
      },
    }));

  // Phiếu mới: tệp bật "Lưu vào phiếu" được tải lên sau khi lưu xong (drawer gọi lại với id mới)
  const filesRef = React.useRef(local.files);
  filesRef.current = local.files;
  const { registerAfterSave, creating } = ctx;
  const { dropSaved } = local;
  React.useEffect(() => {
    if (!creating) return;
    registerAfterSave((id) => {
      const pending = filesRef.current.filter((item) => item.save);
      if (!pending.length) return;
      const api = createV2OwnerFilesApi(garagePrAttachmentsPath(id));
      api
        .upload(
          pending.map((item) => item.file),
          UPLOAD_CATEGORY,
        )
        .then(() => {
          dropSaved(pending.map((item) => item.id));
          return queryClient.invalidateQueries({
            queryKey: v2FilesKeys.list(api.basePath),
          });
        })
        .catch((error) =>
          showProcurementError(
            error,
            t(
              "v2.aiHub.attachment.uploadError",
              "Đã lưu phiếu nhưng chưa lưu được tệp đính kèm.",
            ),
          ),
        );
    });
    return () => registerAfterSave(null);
  }, [creating, registerAfterSave, dropSaved, queryClient, t]);

  // Phiếu đã có id: bật "Lưu vào phiếu" là tải lên ngay
  const toggleSave = (id: string, save: boolean) => {
    local.toggleSave(id, save);
    const item = local.files.find((f) => f.id === id);
    if (!save || !ctx.documentId || !item) return;
    upload.mutate(
      { files: [item.file], category: UPLOAD_CATEGORY },
      {
        onSuccess: () => local.dropSaved([id]),
        onError: (error) => {
          local.toggleSave(id, false);
          showProcurementError(
            error,
            t(
              "v2.aiHub.attachment.uploadError",
              "Đã lưu phiếu nhưng chưa lưu được tệp đính kèm.",
            ),
          );
        },
      },
    );
  };

  return {
    filesApi,
    canRead,
    canSave: canUpdate,
    canUpdate,
    canCreateItems,
    local,
    savedSources,
    reader,
    toggleSave,
  };
}
