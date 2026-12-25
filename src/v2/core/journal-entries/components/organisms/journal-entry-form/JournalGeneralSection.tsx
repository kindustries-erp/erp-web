import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2DatePicker } from "@/v2/shared/components/molecules/v2-date-picker";
import { V2DrawerFieldGrid } from "@/v2/shared/components/molecules/v2-drawer-field-grid";
import { V2DrawerInfoGrid } from "@/v2/shared/components/molecules/v2-drawer-info-grid";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2_FIELD_SIZE_CLASS } from "@/v2/shared/utils/v2FieldSize";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import {
  formatJournalDate,
  journalBookLabel,
  type JournalEntry,
  type JournalEntryFormValue,
} from "../../../domain/journalEntry";
import { JournalStatusBadge } from "../journal-entry-table";
import { JournalSourceLink } from "./JournalSourceLink";

interface Props {
  entry: JournalEntry | undefined;
  form: JournalEntryFormValue;
  viewing: boolean;
  branchNames?: Map<string, string>;
  t: (key: string, fallback?: string) => string;
  setForm: (patch: Partial<JournalEntryFormValue>) => void;
}

const C = "v2.journalEntries.columns";

/** Thông tin chung của bút toán: xem thì là lưới nhãn và giá trị, sửa thì là ô nhập ngày và diễn giải */
export function JournalGeneralSection({
  entry,
  form,
  viewing,
  branchNames,
  t,
  setForm,
}: Props) {
  const labels = {
    date: t(`${C}.entryDate`, "Ngày hạch toán"),
    description: t(`${C}.description`, "Diễn giải"),
  };
  const branches = (entry?.branchIds ?? [])
    .map((id) => branchNames?.get(id))
    .filter(Boolean)
    .join(", ");

  return (
    <DrawerSection
      title={t("v2.journalEntries.general", "Thông tin chung")}
      collapsible={false}
      className="mb-0"
      headerClassName="flex-wrap gap-y-1"
      titleExtra={
        entry && (
          <>
            {entry.entryNo && (
              <V2Badge variant="outline" size="sm">
                {entry.entryNo}
              </V2Badge>
            )}
            <JournalStatusBadge status={entry.status} t={t} />
            <V2Badge variant="secondary" size="sm">
              {journalBookLabel(t, entry.invoiceFlag)}
            </V2Badge>
          </>
        )
      }
    >
      {viewing ? (
        <V2DrawerInfoGrid
          rows={[
            {
              key: "entryDate",
              label: labels.date,
              value: formatJournalDate(form.entryDate || null),
            },
            {
              key: "source",
              label: t("v2.journalEntries.sourceDocument", "Chứng từ gốc"),
              value: entry ? <JournalSourceLink entry={entry} t={t} /> : "—",
            },
            {
              key: "subjectName",
              label: t(`${C}.subjectName`, "Đối tượng"),
              value: entry?.subjectName || "—",
            },
            {
              key: "totalAmount",
              label: t(`${C}.totalAmount`, "Số tiền"),
              value: formatAmount(entry?.totalAmount ?? 0),
            },
            {
              key: "description",
              label: labels.description,
              value: form.description || "—",
              className: "col-span-2",
            },
            {
              key: "branch",
              label: t("v2.journalEntries.lines.branch", "Chi nhánh"),
              value: branches || "—",
            },
            {
              key: "origin",
              label: t(`${C}.origin`, "Cách tạo"),
              value: entry
                ? t(`v2.journalEntries.origins.${entry.origin}`, entry.origin)
                : "—",
            },
          ]}
        />
      ) : (
        <V2DrawerFieldGrid
          columns={4}
          fields={[
            {
              key: "entryDate",
              label: labels.date,
              render: () => (
                <V2DatePicker
                  value={form.entryDate || null}
                  onValueChange={(value) => setForm({ entryDate: value ?? "" })}
                />
              ),
            },
            {
              key: "description",
              label: labels.description,
              className: "sm:col-span-1 lg:col-span-3",
              render: () => (
                <V2Input
                  aria-label={labels.description}
                  value={form.description}
                  maxLength={1000}
                  className={V2_FIELD_SIZE_CLASS}
                  onChange={(event) =>
                    setForm({ description: event.target.value })
                  }
                />
              ),
            },
          ]}
        />
      )}
    </DrawerSection>
  );
}
