import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import {
  journalBookLabel,
  type JournalEntry,
} from "../../../domain/journalEntry";
import { JournalStatusBadge } from "../../organisms/journal-entry-table";

interface Props {
  entry: Pick<JournalEntry, "status" | "siblings">;
  t: (key: string, fallback?: string) => string;
  /** Mở bút toán cặp; không truyền thì chỉ hiện thông tin */
  onOpenEntry?: (id: string) => void;
}

/**
 * Bút toán cặp của cùng chứng từ ở sổ còn lại. Chứng từ nằm ở hai sổ được tách thành hai bút toán,
 * mỗi cái duyệt riêng; hai cái chưa cùng trạng thái thì nhắc để kế toán duyệt cho đủ cặp.
 */
export function JournalSiblingEntries({ entry, t, onOpenEntry }: Props) {
  const siblings = entry.siblings ?? [];
  if (!siblings.length) return null;
  const unpaired = siblings.some((s) => s.status !== entry.status);

  return (
    <DrawerSection
      title={t(
        "v2.journalEntries.siblings.title",
        "Bút toán cặp cùng chứng từ",
      )}
      collapsible={false}
      className="mb-0"
    >
      <ul className="space-y-1">
        {siblings.map((sibling) => (
          <li key={sibling.id} className="flex flex-wrap items-center gap-2">
            <JournalStatusBadge status={sibling.status} t={t} />
            <V2Text as="span">
              {[
                journalBookLabel(t, sibling.invoiceFlag),
                sibling.entryNo,
                formatNumber(sibling.totalAmount),
              ]
                .filter(Boolean)
                .join(" · ")}
            </V2Text>
            {onOpenEntry && (
              <V2Button
                variant="link"
                size="sm"
                onClick={() => onOpenEntry(sibling.id)}
              >
                {t("v2.journalEntries.siblings.open", "Mở bút toán cặp")}
              </V2Button>
            )}
          </li>
        ))}
      </ul>
      {unpaired && (
        <V2Text as="p" className="mt-1.5">
          {t(
            "v2.journalEntries.siblings.pendingNotice",
            "Chứng từ này nằm ở hai sổ. Bút toán ở sổ còn lại chưa cùng trạng thái, nên số liệu hai sổ chưa khớp nhau cho tới khi duyệt cả hai",
          )}
        </V2Text>
      )}
    </DrawerSection>
  );
}
