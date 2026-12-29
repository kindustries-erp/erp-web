import * as React from "react";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  V2PostingLinesEditor,
  type PostingAccountOption,
} from "@/v2/shared/components/organisms/v2-posting-lines-editor";
import {
  type JournalEntry,
  type JournalEntryFormValue,
} from "../../../domain/journalEntry";
import { livePairOf } from "../../../domain/journalPair";
import type { JournalTLine } from "../../../domain/journalTDiagram";
import { JournalLinesTable } from "../journal-lines-table";
import { JournalTDiagram } from "../journal-t-diagram";
import { JournalGeneralSection } from "./JournalGeneralSection";
import { journalNotices } from "./journalNotices";

type Translate = (key: string, fallback?: string) => string;

export interface JournalAccountInfo {
  code: string;
  name: string;
}

interface Props {
  entry: JournalEntry | undefined;
  form: JournalEntryFormValue;
  disabled: boolean;
  accounts: PostingAccountOption[];
  /** Số và tên tài khoản theo id, để sơ đồ đổi theo dòng đang sửa */
  accountInfo?: Map<string, JournalAccountInfo>;
  errorMessage: string;
  /** Tên chi nhánh theo id */
  branchNames?: Map<string, string>;
  /** Mở bút toán cặp của cùng chứng từ */
  onOpenEntry?: (id: string) => void;
  t: Translate;
  setForm: (patch: Partial<JournalEntryFormValue>) => void;
}

export function JournalEntryFormSections(props: Props) {
  const { entry, form, disabled: viewing, accountInfo, t, setForm } = props;
  const [picked, setPicked] = React.useState<string | null>(null);
  const saved = new Map((entry?.lines ?? []).map((line) => [line.id, line]));
  const notices = journalNotices(entry, t);

  const lines: JournalTLine[] = viewing
    ? (entry?.lines ?? [])
    : form.lines.map((line) => {
        const info = accountInfo?.get(line.accountId);
        const original = saved.get(line.id);
        const same = original?.accountId === line.accountId;
        return {
          ...line,
          accountCode: info?.code ?? (same ? original.accountCode : null),
          accountName: info?.name ?? (same ? original.accountName : null),
        };
      });

  return (
    <div className="space-y-3">
      <JournalGeneralSection
        entry={entry}
        form={form}
        viewing={viewing}
        branchNames={props.branchNames}
        t={t}
        setForm={setForm}
      />
      {notices.map((notice) => (
        <V2AlertBanner
          key={notice}
          tone={V2AlertBannerTone.WARNING}
          className="px-3 py-2"
        >
          {notice}
        </V2AlertBanner>
      ))}
      {entry && (
        <JournalTDiagram
          current={{
            id: entry.id,
            status: entry.status,
            invoiceFlag: entry.invoiceFlag,
            lines,
          }}
          pair={livePairOf(entry).map((sibling) => ({
            ...sibling,
            lines: sibling.lines ?? [],
          }))}
          activeAccountId={picked}
          onPickAccount={
            viewing
              ? (id) => setPicked((current) => (current === id ? null : id))
              : undefined
          }
          onOpenEntry={props.onOpenEntry}
          t={t}
        />
      )}
      <DrawerSection
        title={t("v2.journalEntries.lines.title", "Dòng định khoản")}
        count={lines.length}
        collapsible={false}
        className="mb-0"
      >
        {viewing ? (
          <JournalLinesTable
            lines={entry?.lines ?? []}
            branchNames={props.branchNames}
            activeAccountId={picked}
            t={t}
          />
        ) : (
          <V2PostingLinesEditor
            lines={form.lines}
            accounts={props.accounts}
            onChange={(next) => setForm({ lines: next })}
            extraColumn={{
              header: t("v2.journalEntries.lines.branch", "Chi nhánh"),
              render: (line) => {
                const branchId = saved.get(line.id)?.branchId;
                return (branchId && props.branchNames?.get(branchId)) || "—";
              },
            }}
            autoBalance
          />
        )}
      </DrawerSection>
      {props.errorMessage && (
        <V2AlertBanner className="px-3 py-2">
          {props.errorMessage}
        </V2AlertBanner>
      )}
    </div>
  );
}
