import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useT } from "@/core/i18n";
import {
  StandardFormDrawer,
  DrawerAuditTimeline,
  type DrawerTopTabItem,
  type DrawerAuditLogItem,
} from "@/shared/components/StandardFormDrawer";
import {
  DrawerSection,
  DrawerField,
  DrawerRow,
  type DrawerAction,
} from "@/shared/components/DrawerModal";
import { Badge } from "@/shared/components/ui/badge";
import {
  CheckCircle2,
  AlertCircle,
  FileText,
  History,
  Receipt,
  ExternalLink,
  Landmark,
} from "lucide-react";
import {
  accountingApi,
  type ChartOfAccountItem,
} from "@/modules/accounting/api/accountingApi";
import { getBranchesApi, type Branch } from "@/modules/branches/api/branchApi";
import { money } from "@/shared/utils/format";
import { cn } from "@/shared/utils";

export interface JournalEntryDetailDrawerProps {
  open: boolean;
  journalEntryId: string | null;
  initialData?: any;
  onClose: () => void;
}

interface FormLine {
  id: string;
  accountId: string;
  debit: number;
  credit: number;
  description: string;
}

function generateLineId() {
  return `line-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
}

export function JournalEntryDetailDrawer({
  open,
  journalEntryId,
  initialData,
  onClose,
}: JournalEntryDetailDrawerProps) {
  const t = useT();

  // Form states
  const [entryNo, setEntryNo] = useState("");
  const [postingDate, setPostingDate] = useState("");
  const [documentDate, setDocumentDate] = useState("");
  const [branchId, setBranchId] = useState("");
  const [description, setDescription] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [lines, setLines] = useState<FormLine[]>([]);
  // Fetch Journal Entry details
  const { data: journalEntry } = useQuery({
    queryKey: ["journal-entry-detail", journalEntryId],
    queryFn: () => accountingApi.getJournalEntryById(journalEntryId!),
    enabled: open && !!journalEntryId,
  });

  // Fetch Chart of Accounts
  const { data: accountsData } = useQuery({
    queryKey: ["chart-of-accounts-dropdown"],
    queryFn: () => accountingApi.getChartOfAccountOptions(),
    enabled: open,
    staleTime: 60 * 1000,
  });

  // Fetch Branches for Combobox
  const { data: branchesData } = useQuery({
    queryKey: ["branches-dropdown"],
    queryFn: () => getBranchesApi(),
    enabled: open,
    staleTime: 60 * 1000,
  });

  const accountOptions = useMemo(() => {
    const list: ChartOfAccountItem[] = accountsData ?? [];
    return list
      .filter((a) => a.isActive !== false && a.is_active !== false)
      .map((a) => {
        const code = a.accountCode || a.account_code || "";
        const name = a.accountName || a.account_name || "";
        return {
          value: a.id,
          label: `${code} - ${name}`,
          code,
          name,
        };
      });
  }, [accountsData]);

  const branchOptions = useMemo(() => {
    const list: Branch[] = Array.isArray(branchesData) ? branchesData : [];
    return list.map((b) => ({
      value: b.id,
      label: b.code ? `${b.code} - ${b.name}` : b.name,
    }));
  }, [branchesData]);

  // Populate form state from loaded data or initialData
  const activeData = journalEntry || initialData;

  const populateForm = useCallback((data: any) => {
    if (!data) return;
    setEntryNo(data.entryNo || data.entry_no || data._entryNo || "");
    setPostingDate(
      data.date
        ? String(data.date).slice(0, 10)
        : data._date
          ? String(data._date).slice(0, 10)
          : "",
    );
    setDocumentDate(
      data.documentDate
        ? String(data.documentDate).slice(0, 10)
        : data._documentDate
          ? String(data._documentDate).slice(0, 10)
          : "",
    );
    setBranchId(data.branchId || data.branch_id || data.branch?.id || "");
    setDescription(
      data.description || data._description || data.generalDescription || "",
    );
    setSubjectName(
      data.subjectName || data.subject_name || data._subjectName || "",
    );

    const rawLines = Array.isArray(data.lines)
      ? data.lines
      : Array.isArray(data._lines)
        ? data._lines
        : [];

    if (rawLines.length > 0) {
      setLines(
        rawLines.map((l: any) => ({
          id: l.id || generateLineId(),
          accountId: l.accountId || l.account_id || l.account?.id || "",
          debit: Number(l.debit || 0),
          credit: Number(l.credit || 0),
          description: l.description || "",
        })),
      );
    } else {
      setLines([
        {
          id: generateLineId(),
          accountId: "",
          debit: 0,
          credit: 0,
          description: "",
        },
        {
          id: generateLineId(),
          accountId: "",
          debit: 0,
          credit: 0,
          description: "",
        },
      ]);
    }
  }, []);

  useEffect(() => {
    if (open && activeData) {
      populateForm(activeData);
    }
  }, [open, activeData, populateForm]);

  // Calculations
  const totalDebit = useMemo(() => {
    return lines.reduce((sum, l) => sum + (Number(l.debit) || 0), 0);
  }, [lines]);

  const totalCredit = useMemo(() => {
    return lines.reduce((sum, l) => sum + (Number(l.credit) || 0), 0);
  }, [lines]);

  const difference = useMemo(() => {
    return Math.abs(totalDebit - totalCredit);
  }, [totalDebit, totalCredit]);

  const isBalanced = useMemo(() => {
    return difference < 0.01 && totalDebit > 0;
  }, [difference, totalDebit]);

  // Status mapping
  const status = activeData?.status || "POSTED";
  const getStatusBadge = () => {
    switch (status) {
      case "POSTED":
        return (
          <Badge
            variant="default"
            className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50"
          >
            {t("journalEntries.drawer.statusPosted", "Đã ghi sổ")}
          </Badge>
        );
      case "DRAFT":
        return (
          <Badge variant="outline" className="bg-muted text-muted-foreground">
            {t("journalEntries.drawer.statusDraft", "Bản nháp")}
          </Badge>
        );
      case "CANCELLED":
        return (
          <Badge
            variant="destructive"
            className="bg-destructive/10 text-destructive border-destructive/20"
          >
            {t("journalEntries.drawer.statusCancelled", "Đã hủy")}
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Source Type mapping
  const sourceType =
    activeData?.sourceType || activeData?._sourceType || "OTHER";
  const getSourceTypeBadge = () => {
    switch (sourceType) {
      case "BANK":
        return (
          <Badge variant="outline" className="bg-slate-100 text-slate-800">
            {t("journalEntries.tabs.bank", "Ngân hàng")}
          </Badge>
        );
      case "CASH":
        return (
          <Badge variant="outline" className="bg-amber-50 text-amber-800">
            {t("journalEntries.tabs.cash", "Tiền mặt")}
          </Badge>
        );
      case "INVOICE":
        return (
          <Badge variant="outline" className="bg-purple-50 text-purple-800">
            {t("journalEntries.tabs.invoice", "Hóa đơn VAT")}
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="bg-muted text-muted-foreground">
            {t("journalEntries.tabs.other", "Tổng hợp / Khác")}
          </Badge>
        );
    }
  };

  const handleOpenSourceDocument = useCallback(
    (type: string, id: string | null | undefined) => {
      if (!id) return;
      if (type === "INVOICE") {
        window.dispatchEvent(
          new CustomEvent("open_erp_document", {
            detail: { type: "erp_invoice", id },
          }),
        );
      } else if (type === "BANK") {
        window.dispatchEvent(
          new CustomEvent("open_erp_document", {
            detail: { type: "bank_transaction", id },
          }),
        );
      }
    },
    [],
  );

  const actions: DrawerAction[] = [
    { label: t("common.close", "Đóng"), variant: "outline", onClick: onClose },
  ];

  const branchName = useMemo(() => {
    const found = branchOptions.find((b) => b.value === branchId);
    return (
      found?.label || activeData?.branch?.name || activeData?._branch || "—"
    );
  }, [branchOptions, branchId, activeData]);

  const auditItems: DrawerAuditLogItem[] = useMemo(() => {
    if (!activeData) return [];
    const items: DrawerAuditLogItem[] = [];

    if (activeData.createdAt) {
      items.push({
        id: "created",
        actionType: "CREATE",
        actionLabel: t(
          "journalEntries.drawer.auditCreated",
          "Khởi tạo bút toán",
        ),
        timestamp: activeData.createdAt,
        message: `Bút toán số ${entryNo || activeData.entryNo || activeData._entryNo || "—"} (${sourceType})`,
      });
    }

    if (activeData.date || activeData._date) {
      items.push({
        id: "posted",
        actionType: "SYNC",
        actionLabel: t("journalEntries.drawer.auditPosted", "Ghi nhận sổ cái"),
        timestamp: activeData.date || activeData._date,
        message: `Đã ghi nhận hạch toán kế toán vào sổ cái ngày ${postingDate || String(activeData.date || activeData._date).slice(0, 10)}.`,
      });
    }

    if (activeData.updatedAt && activeData.updatedAt !== activeData.createdAt) {
      items.push({
        id: "updated",
        actionType: "UPDATE",
        actionLabel: t(
          "journalEntries.drawer.auditUpdated",
          "Cập nhật bút toán",
        ),
        timestamp: activeData.updatedAt,
        message: t(
          "journalEntries.drawer.auditUpdatedDesc",
          "Bút toán đã được điều chỉnh định khoản hoặc thông tin chung.",
        ),
      });
    }

    return items;
  }, [activeData, entryNo, sourceType, postingDate, t]);

  const drawerTabs: DrawerTopTabItem[] = useMemo(() => {
    return [
      {
        key: "details",
        label: t("journalEntries.drawer.tabDetails", "Chi tiết"),
        icon: <FileText className="w-3.5 h-3.5" />,
        content: (
          <div className="space-y-4 pb-4">
            {/* Section 1: Chi tiết dòng định khoản Nợ / Có */}
            <DrawerSection
              title={`${t("journalEntries.drawer.linesSection", "Chi tiết dòng định khoản Nợ / Có")} (${lines.length})`}
              collapsible
              defaultCollapsed={false}
            >
              {/* Multi-line Posting Table */}
              <div className="border border-border/70 rounded-lg overflow-hidden bg-background">
                <div className="overflow-x-auto max-h-[420px]">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-muted/60 text-muted-foreground sticky top-0 z-10 border-b border-border/70 backdrop-blur-sm">
                      <tr>
                        <th className="py-2 px-2.5 text-center font-semibold w-10 min-w-[40px]">
                          #
                        </th>
                        <th className="py-2 px-3 font-semibold min-w-[220px]">
                          {t(
                            "journalEntries.drawer.account",
                            "Tài khoản kế toán",
                          )}
                        </th>
                        <th className="py-2 px-3 font-semibold text-right w-36 min-w-[140px]">
                          {t("journalEntries.drawer.debit", "Phát sinh Nợ")}
                        </th>
                        <th className="py-2 px-3 font-semibold text-right w-36 min-w-[140px]">
                          {t("journalEntries.drawer.credit", "Phát sinh Có")}
                        </th>
                        <th className="py-2 px-3 font-semibold min-w-[200px]">
                          {t(
                            "journalEntries.drawer.lineDesc",
                            "Diễn giải dòng",
                          )}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {lines.map((line, idx) => {
                        const accountName =
                          accountOptions.find((a) => a.value === line.accountId)
                            ?.label ||
                          line.accountId ||
                          "—";

                        return (
                          <tr
                            key={line.id || idx}
                            className="hover:bg-muted/30 transition-colors group"
                          >
                            {/* STT (1-based) */}
                            <td className="py-2 px-2.5 text-center font-mono text-muted-foreground align-top pt-3">
                              {idx + 1}
                            </td>

                            {/* Tài khoản kế toán */}
                            <td className="py-2 px-3 align-top">
                              <div className="pt-1 font-mono text-xs font-medium text-slate-800 dark:text-slate-200">
                                {accountName}
                              </div>
                            </td>

                            {/* Phát sinh Nợ */}
                            <td className="py-2 px-3 text-right align-top">
                              <div
                                className={cn(
                                  "pt-1 tabular-nums font-mono text-xs",
                                  Number(line.debit) > 0
                                    ? "font-semibold text-slate-900 dark:text-slate-100"
                                    : "text-muted-foreground/40",
                                )}
                              >
                                {Number(line.debit) > 0
                                  ? money(line.debit)
                                  : "—"}
                              </div>
                            </td>

                            {/* Phát sinh Có */}
                            <td className="py-2 px-3 text-right align-top">
                              <div
                                className={cn(
                                  "pt-1 tabular-nums font-mono text-xs",
                                  Number(line.credit) > 0
                                    ? "font-semibold text-slate-900 dark:text-slate-100"
                                    : "text-muted-foreground/40",
                                )}
                              >
                                {Number(line.credit) > 0
                                  ? money(line.credit)
                                  : "—"}
                              </div>
                            </td>

                            {/* Diễn giải dòng */}
                            <td className="py-2 px-3 align-top">
                              <div className="pt-1 text-slate-600 dark:text-slate-300 text-xs break-words">
                                {line.description || description || "—"}
                              </div>
                            </td>

                            {/* Nút Xóa dòng (Edit mode) */}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Summary Footer */}
                <div className="p-3 bg-muted/40 border-t border-border/70 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 font-medium">
                      <span className="text-muted-foreground">
                        {t("journalEntries.drawer.totalDebit", "Tổng Nợ")}:
                      </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                        {money(totalDebit)}
                      </span>
                    </div>
                    <div className="h-3.5 w-[1px] bg-border/80" />
                    <div className="flex items-center gap-1.5 font-medium">
                      <span className="text-muted-foreground">
                        {t("journalEntries.drawer.totalCredit", "Tổng Có")}:
                      </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                        {money(totalCredit)}
                      </span>
                    </div>
                  </div>

                  {/* Balance Status Badge */}
                  <div className="flex items-center gap-2">
                    {isBalanced ? (
                      <Badge
                        variant="default"
                        className="bg-emerald-50 text-emerald-700 border-emerald-200 flex items-center gap-1.5 py-1 px-2.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>
                          {t(
                            "journalEntries.drawer.balanced",
                            "Cân đối (Δ = 0 đ)",
                          )}
                        </span>
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="bg-amber-50 text-amber-800 border-amber-200 flex items-center gap-1.5 py-1 px-2.5 animate-pulse"
                      >
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                        <span>
                          {t("journalEntries.drawer.difference", "Lệch")}:{" "}
                          {money(difference)}
                        </span>
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </DrawerSection>

            {/* Section 2: Diễn giải & Đối tượng liên quan */}
            <DrawerSection
              title={t(
                "journalEntries.drawer.description",
                "Diễn giải & Thông tin đối tượng",
              )}
              collapsible
              defaultCollapsed={false}
            >
              <div className="space-y-3">
                <DrawerField
                  label={t(
                    "journalEntries.drawer.description",
                    "Diễn giải chung",
                  )}
                >
                  <div className="p-2.5 bg-surface/50 border border-border/50 rounded-lg text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {description || "—"}
                  </div>
                </DrawerField>

                <DrawerField
                  label={t(
                    "journalEntries.drawer.subjectName",
                    "Đối tượng (Khách hàng / Nhà cung cấp / Người nộp)",
                  )}
                >
                  <div className="pt-1 text-xs font-medium text-slate-800 dark:text-slate-200">
                    {subjectName || "—"}
                  </div>
                </DrawerField>
              </div>
            </DrawerSection>
          </div>
        ),
      },
      {
        key: "history",
        label: t("journalEntries.drawer.tabHistory", "Lịch sử & Kiểm duyệt"),
        icon: <History className="w-3.5 h-3.5" />,
        badgeCount: auditItems.length,
        content: (
          <div className="p-3 bg-surface/50 rounded-xl border border-border/70">
            <DrawerAuditTimeline
              items={auditItems}
              emptyLabel={t(
                "journalEntries.drawer.noAuditLogs",
                "Chưa có ghi nhận lịch sử.",
              )}
            />
          </div>
        ),
      },
    ];
  }, [
    t,
    lines,
    difference,
    accountOptions,
    description,
    totalDebit,
    totalCredit,
    isBalanced,
    subjectName,
    auditItems,
  ]);

  const rightPanelContent = (
    <div className="space-y-3 pb-3">
      {/* Right Section 1: Thông tin chứng từ */}
      <DrawerSection
        title={t("journalEntries.drawer.entryInfo", "Thông tin chứng từ")}
        collapsible
        defaultCollapsed={false}
      >
        <div className="space-y-2.5">
          <>
            <DrawerRow
              label={t("journalEntries.drawer.entryNo", "Số chứng từ")}
              value={
                <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                  {entryNo || "—"}
                </span>
              }
            />
            <DrawerRow
              label={t("journalEntries.drawer.postingDate", "Ngày hạch toán")}
              value={postingDate || "—"}
            />
            <DrawerRow
              label={t("journalEntries.drawer.documentDate", "Ngày chứng từ")}
              value={documentDate || "—"}
            />
            <DrawerRow
              label={t("journalEntries.drawer.branch", "Chi nhánh")}
              value={branchName}
            />
          </>
        </div>
      </DrawerSection>

      {/* Right Section 2: Nguồn gốc & Tham chiếu */}
      <DrawerSection
        title={t(
          "journalEntries.drawer.sourceSection",
          "Nguồn gốc & Tham chiếu",
        )}
        collapsible
        defaultCollapsed={false}
      >
        <div className="space-y-2">
          <DrawerRow
            label={t("journalEntries.drawer.sourceType", "Loại nguồn")}
            value={getSourceTypeBadge()}
          />
          <DrawerRow
            label={t("journalEntries.drawer.reference", "Mã tham chiếu")}
            value={(() => {
              const ref = activeData?.reference || activeData?._reference;
              const srcId = activeData?.sourceId || activeData?._sourceId;
              if (!ref) return "—";

              if (sourceType === "INVOICE" && srcId) {
                return (
                  <button
                    type="button"
                    onClick={() => handleOpenSourceDocument("INVOICE", srcId)}
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono text-xs font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 hover:bg-purple-100 dark:hover:bg-purple-900/60 hover:border-purple-300 transition-all cursor-pointer group shadow-xs"
                    title={t(
                      "journalEntries.drawer.viewInvoice",
                      "Xem hóa đơn VAT liên quan",
                    )}
                  >
                    <Receipt className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform" />
                    <span>{ref}</span>
                    <ExternalLink className="w-3 h-3 text-purple-500 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </button>
                );
              }

              if (sourceType === "BANK" && srcId) {
                return (
                  <button
                    type="button"
                    onClick={() => handleOpenSourceDocument("BANK", srcId)}
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 hover:border-blue-300 transition-all cursor-pointer group shadow-xs"
                    title={t(
                      "journalEntries.drawer.viewBankTxn",
                      "Xem giao dịch ngân hàng",
                    )}
                  >
                    <Landmark className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
                    <span>{ref}</span>
                    <ExternalLink className="w-3 h-3 text-blue-500 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </button>
                );
              }

              return (
                <span className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200">
                  {ref}
                </span>
              );
            })()}
          />
        </div>
      </DrawerSection>

      {/* Right Section 3: Trạng thái & Thời gian */}
      <DrawerSection
        title={t(
          "journalEntries.drawer.historySection",
          "Trạng thái & Thời gian",
        )}
        collapsible
        defaultCollapsed={true}
      >
        <div className="space-y-2 text-xs">
          <DrawerRow
            label={t("journalEntries.columns.status", "Trạng thái")}
            value={getStatusBadge()}
          />
          <DrawerRow
            label={t("journalEntries.drawer.createdAt", "Ngày tạo")}
            value={
              activeData?.createdAt
                ? new Date(activeData.createdAt).toLocaleString("vi-VN")
                : "—"
            }
          />
          <DrawerRow
            label={t("journalEntries.drawer.updatedAt", "Cập nhật lần cuối")}
            value={
              activeData?.updatedAt
                ? new Date(activeData.updatedAt).toLocaleString("vi-VN")
                : "—"
            }
          />
        </div>
      </DrawerSection>
    </div>
  );

  return (
    <StandardFormDrawer
      open={open}
      mode="view"
      onClose={onClose}
      title={`${t("journalEntries.drawer.title", "Bút toán:")} ${entryNo || journalEntryId || ""}`}
      titleExtra={getStatusBadge()}
      subtitle={t(
        "journalEntries.drawer.subtitle",
        "Chi tiết và định khoản nghiệp vụ kế toán",
      )}
      layout="2-columns"
      size="xl"
      collapsibleRightPanel={true}
      actions={actions}
      tabs={drawerTabs}
      defaultTabKey="details"
      rightPanel={rightPanelContent}
    />
  );
}
