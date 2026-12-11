import * as React from "react";
import { Paperclip } from "lucide-react";
import { V2AttachmentsPanel } from "@/v2/shared/components/organisms/v2-attachments-panel";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import type { ProcurementDrawerAttachments } from "../../../procurement.drawer.type";
import { formatProcurementMoney } from "../../../procurement.rules";
import type { ProcurementRequestRow } from "../../../procurement.types";

type T = (key: string, fallback: string) => string;

/** Lớp khung xem tệp, phải nổi trên modal. */
const PREVIEW_Z_INDEX = 600;

const stop = (event: React.SyntheticEvent) => event.stopPropagation();

/** Đề nghị kèm gì: số tệp (bấm để xem) và số dòng hàng cùng tổng tiền. */
export function ProcurementRequestContentCell({
  row,
  t,
  attachments,
}: {
  row: ProcurementRequestRow;
  t: T;
  attachments?: ProcurementDrawerAttachments;
}) {
  const [open, setOpen] = React.useState(false);
  const files = row.attachmentCount ?? 0;
  const lines = row.lineCount ?? 0;
  if (!files && !lines) return <>—</>;
  const total = Number(row.estimatedTotal ?? 0);

  return (
    // Sự kiện từ modal (portal) vẫn nổi bọt theo cây React: chặn để không mở drawer của dòng.
    <div
      className="flex items-center gap-2"
      onClick={stop}
      onDoubleClick={stop}
    >
      {files > 0 && (
        <V2Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 gap-1 px-1.5 py-0"
          disabled={!attachments}
          aria-label={`${t("v2.procurement.columns.viewFiles", "Xem tệp đính kèm")} (${files})`}
          onClick={() => setOpen(true)}
        >
          <Paperclip className="h-3.5 w-3.5" />
          {files}
        </V2Button>
      )}
      {lines > 0 && (
        <V2Text as="span" variant="body-sm" className="truncate">
          {`${lines} ${t("v2.procurement.columns.lineUnit", "dòng")}`}
          {total > 0 ? ` · ${formatProcurementMoney(total)}` : ""}
        </V2Text>
      )}
      {open && attachments && (
        <V2Modal
          open
          onOpenChange={setOpen}
          title={`${t("v2.procurement.sectionNav.attachments", "Tệp đính kèm")} · ${row.requestNo}`}
        >
          <V2AttachmentsPanel
            api={attachments.api(row.id)}
            canEdit={false}
            drawerZIndex={PREVIEW_Z_INDEX}
          />
        </V2Modal>
      )}
    </div>
  );
}
