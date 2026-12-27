import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export type AssetText = (
  key: string,
  options?: Record<string, unknown>,
) => string;

/** Chữ của họ tài sản: khóa ngắn, tự thêm `v2.fixedAssets.`. */
export function useAssetText(): AssetText {
  const { t } = useV2Translation();
  return React.useCallback(
    (key, options) => t(`v2.fixedAssets.${key}`, options),
    [t],
  );
}
