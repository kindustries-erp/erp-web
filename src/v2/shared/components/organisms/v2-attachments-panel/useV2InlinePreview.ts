import * as React from "react";
import type { V2OwnerFile, V2OwnerFilesApi } from "@/v2/shared/files";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { V2FilePreviewFile } from "../v2-file-preview-panel";
import { fetchV2PreviewFile } from "./V2AttachmentsPanel.helper";

interface UseV2InlinePreviewParams {
  api: V2OwnerFilesApi;
  items: V2OwnerFile[];
  enabled: boolean;
  errorFallback: string;
}

/** Tải và đồng bộ tệp đang chọn để xem trước nội tuyến cho variant PREVIEW */
export function useV2InlinePreview({
  api,
  items,
  enabled,
  errorFallback,
}: UseV2InlinePreviewParams) {
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [file, setFile] = React.useState<V2FilePreviewFile | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const activeItem = React.useMemo(() => {
    if (!enabled || items.length === 0) return null;
    if (selectedId) {
      const found = items.find((item) => item.id === selectedId);
      if (found) return found;
    }
    // Có tệp gốc của chứng từ thì mở sẵn tệp đó.
    return items.find((item) => item.isOriginal) ?? items[0];
  }, [enabled, items, selectedId]);

  const activeId = activeItem?.id ?? null;

  React.useEffect(() => {
    if (!enabled || !activeItem) {
      setFile(null);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchV2PreviewFile(api, activeItem)
      .then((loaded) => {
        if (!cancelled) {
          setFile(loaded);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setFile(null);
          setError(extractV2ApiError(err, errorFallback));
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeId, activeItem, api, enabled, errorFallback]);

  return {
    activeItem,
    selectItem: setSelectedId,
    inlineFile: file,
    inlineLoading: loading,
    inlineError: error,
  };
}
