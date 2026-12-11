import * as React from "react";
import { V2Button, V2Text } from "@/v2/shared/components/atoms";
import { V2AlertBanner } from "@/v2/shared/components/molecules/v2-alert-banner";
import { V2EmptyState } from "@/v2/shared/components/molecules/v2-empty-state";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2ExcelSheetData } from "./V2FilePreviewPanel.type";

export const V2ExcelPreviewView: React.FC<{ sheets: V2ExcelSheetData[] }> = ({
  sheets,
}) => {
  const { t } = useV2Translation();
  const [activeIdx, setActiveIdx] = React.useState(0);
  const current = sheets[activeIdx] ?? sheets[0];

  if (!current || current.rows.length === 0) {
    return (
      <V2EmptyState
        title={t("v2.preview.emptySheet", "Bảng tính không có dữ liệu")}
      />
    );
  }

  const colCount = Math.max(...current.rows.map((r) => r.length), 1);

  return (
    <div className="flex h-full flex-col rounded-md border border-border bg-background overflow-hidden">
      {sheets.length > 1 && (
        <div className="flex items-center gap-1 overflow-x-auto border-b border-border bg-muted/40 px-2 py-1.5 shrink-0">
          {sheets.map((s, idx) => (
            <V2Button
              key={s.name}
              type="button"
              size="xs"
              variant={idx === activeIdx ? "secondary" : "ghost"}
              onClick={() => setActiveIdx(idx)}
            >
              <V2Text as="span" variant="caption" className="text-inherit">
                {s.name}
              </V2Text>
            </V2Button>
          ))}
        </div>
      )}
      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse text-left text-xs">
          <tbody>
            {current.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className={
                  rIdx === 0
                    ? "sticky top-0 z-10 bg-muted font-semibold"
                    : "hover:bg-surface-hover/50"
                }
              >
                <td className="border-b border-r border-border bg-muted/50 px-2 py-1 text-center font-mono text-[11px] text-muted-fg w-10">
                  {rIdx + 1}
                </td>
                {Array.from({ length: colCount }).map((_, cIdx) => (
                  <td
                    key={cIdx}
                    className="border-b border-r border-border px-2.5 py-1.5 whitespace-nowrap max-w-[260px] truncate text-foreground"
                  >
                    {row[cIdx] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const V2DocxPreviewView: React.FC<{ buffer: ArrayBuffer | null }> = ({
  buffer,
}) => {
  const { t } = useV2Translation();
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [renderError, setRenderError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!buffer || !container) {
      if (container) container.innerHTML = "";
      return;
    }

    let cancelled = false;
    setRenderError(null);

    const renderDocx = async () => {
      try {
        const { renderAsync } = await import("docx-preview");
        if (cancelled) return;
        container.innerHTML = "";
        await renderAsync(buffer, container, undefined, {
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          breakPages: true,
          renderHeaders: true,
          renderFooters: true,
          useBase64URL: true,
        });
      } catch (err) {
        if (!cancelled) {
          setRenderError(
            err instanceof Error ? err.message : "Failed to render DOCX",
          );
        }
      }
    };

    void renderDocx();

    return () => {
      cancelled = true;
    };
  }, [buffer]);

  if (!buffer) {
    return (
      <V2EmptyState
        title={t("v2.preview.emptyDoc", "Tài liệu không có nội dung văn bản")}
      />
    );
  }

  if (renderError) {
    return <V2AlertBanner>{renderError}</V2AlertBanner>;
  }

  return (
    <div
      ref={containerRef}
      data-testid="v2-docx-preview"
      className="h-full w-full overflow-auto rounded-md border border-border bg-muted/40 [&_.docx-wrapper]:!bg-transparent [&_.docx-wrapper]:!p-4 [&_.docx-wrapper]:flex [&_.docx-wrapper]:flex-col [&_.docx-wrapper]:items-center [&_section.docx]:!shadow-md [&_section.docx]:!mb-4"
    />
  );
};
