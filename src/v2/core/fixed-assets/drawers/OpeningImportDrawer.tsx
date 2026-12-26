import * as React from "react";
import { Download } from "lucide-react";
import { saveBlob } from "@/v2/core/export-jobs";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  V2FileUpload,
  type V2RejectedFile,
} from "@/v2/shared/components/molecules/v2-file-upload";
import { V2DrawerLinesTable } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { fixedAssetsApi } from "../api/fixedAssetsApi";
import { useAssetAction } from "../api/fixedAssetsQueries";
import type { OpeningImportPreview } from "../domain/fixedAssets.types";
import { useAssetText } from "../hooks/useAssetText";

const TEMPLATE_NAME = "mau-dau-ky-tai-san.xlsx";
const ACCEPT = [".xlsx"];
const MAX_BYTES = 10 * 1024 * 1024;
const ERRORS_MAX_HEIGHT = "26rem";

/** Nhập đầu kỳ bằng Excel: tải mẫu, kiểm tra file, hết lỗi mới cho ghi. */
export function OpeningImportDrawer({ onClose }: { onClose: () => void }) {
  const a = useAssetText();
  const { t } = useV2Translation();
  const [file, setFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<OpeningImportPreview | null>(
    null,
  );
  const [rejected, setRejected] = React.useState(false);
  const check = useAssetAction(
    (picked: File) => fixedAssetsApi.importOpening(picked, true),
    "importChecked",
    setPreview,
  );
  const commit = useAssetAction(
    (picked: File) => fixedAssetsApi.importOpening(picked, false),
    "importCommitted",
    onClose,
  );
  const template = useAssetAction(
    () => fixedAssetsApi.openingTemplate(),
    "templateDownloaded",
    (blob) => saveBlob(blob, TEMPLATE_NAME),
  );

  const pick = (accepted: File[], bad: V2RejectedFile[]) => {
    const picked = accepted[0] ?? null;
    setRejected(bad.length > 0);
    setPreview(null);
    setFile(picked);
    if (picked) check.mutate(picked);
  };
  const ready = Boolean(
    file && preview && preview.errorCount === 0 && preview.validCount > 0,
  );

  return (
    <V2StandardDrawer
      id="fixed-asset-opening-import"
      open
      mode="edit"
      onClose={onClose}
      title={a("opening.importTitle")}
      subtitle={a("opening.subtitle")}
      layout="1-column"
      size="md"
      actions={[
        {
          label: t("v2.common.cancel", "Hủy"),
          variant: "outline",
          onClick: onClose,
        },
        {
          label: a("opening.importSubmit", { count: preview?.validCount ?? 0 }),
          primary: true,
          disabled: !ready || commit.isPending,
          loading: commit.isPending,
          onClick: () => file && commit.mutate(file),
        },
      ]}
    >
      <DrawerSection
        title={a("opening.file")}
        titleExtra={
          <V2Button
            size="sm"
            variant="outline"
            leftIcon={<Download className="h-4 w-4" />}
            isLoading={template.isPending}
            onClick={() => template.mutate(undefined)}
          >
            {a("opening.template")}
          </V2Button>
        }
      >
        <V2FileUpload
          accept={ACCEPT}
          maxFiles={1}
          maxSizeBytes={MAX_BYTES}
          disabled={check.isPending || commit.isPending}
          hint={a("opening.fileHint")}
          onFilesSelected={pick}
        />
        {rejected && (
          <V2Text as="p" variant="helper" color="destructive" className="mt-2">
            {a("opening.rejected")}
          </V2Text>
        )}
        {file && (
          <V2Text as="p" variant="body-sm" className="mt-2">
            {file.name}
            {check.isPending && `: ${a("opening.checking")}`}
          </V2Text>
        )}
      </DrawerSection>
      {preview && (
        <DrawerSection
          title={a("opening.result")}
          count={preview.errors.length || undefined}
        >
          <V2Text as="p" variant="body-sm">
            {a("opening.summary", {
              valid: preview.validCount,
              errors: preview.errorCount,
            })}
          </V2Text>
          {preview.errors.length > 0 && (
            <div className="mt-3 space-y-3">
              <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
                {a("opening.fixFirst")}
              </V2AlertBanner>
              <V2DrawerLinesTable
                ariaLabel={a("opening.result")}
                maxHeight={ERRORS_MAX_HEIGHT}
                columns={[
                  { id: "row", header: a("opening.row"), width: 80 },
                  { id: "column", header: a("opening.column"), width: 170 },
                  {
                    id: "message",
                    header: a("opening.message"),
                    grow: true,
                    minWidth: 220,
                    wrap: true,
                  },
                ]}
                rows={preview.errors}
                getRowKey={(row, index) => `${row.row}-${index}`}
                renderCell={(col, row) =>
                  col.id === "row"
                    ? row.row
                    : col.id === "column"
                      ? (row.column ?? "—")
                      : row.message
                }
              />
            </div>
          )}
        </DrawerSection>
      )}
    </V2StandardDrawer>
  );
}
