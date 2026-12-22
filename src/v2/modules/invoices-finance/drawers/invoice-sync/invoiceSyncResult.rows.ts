import type { DrawerRowConfig } from "@/v2/shared/components";
import type {
  PortalSyncResultDto,
  XmlImportResultDto,
} from "../../api/dtos/invoiceSync.dto";

type Translate = (key: string, fallback: string) => string;

const ISSUE_CLASS = "text-destructive";
const OK_CLASS = "text-success";

const row = (
  key: string,
  label: string,
  value: number,
  valueClassName?: string,
): DrawerRowConfig => ({
  key,
  label,
  value: value.toLocaleString("vi-VN"),
  valueClassName: value > 0 ? valueClassName : undefined,
});

/** Tổng kết một lượt đồng bộ Cổng Thuế */
export function buildGdtResultRows(
  result: PortalSyncResultDto,
  t: Translate,
): DrawerRowConfig[] {
  const k = "v2.invoicesSync.gdt.result";
  return [
    row("fetched", t(`${k}.fetched`, "Lấy từ Cổng"), result.totalItemsFetched),
    row("imported", t(`${k}.imported`, "Thêm mới"), result.imported, OK_CLASS),
    row("skipped", t(`${k}.skipped`, "Đã có"), result.skipped),
    row(
      "xmlQueued",
      t(`${k}.xmlQueued`, "XML chờ tải"),
      result.xmlDownloadQueued,
    ),
    row("errors", t(`${k}.errors`, "Lỗi"), result.errors.length, ISSUE_CLASS),
  ];
}

/** Tổng kết một lượt nhập XML/ZIP/PDF */
export function buildXmlResultRows(
  result: XmlImportResultDto,
  t: Translate,
): DrawerRowConfig[] {
  const k = "v2.invoicesSync.xml.result";
  return [
    row("total", t(`${k}.total`, "Tổng file XML"), result.total),
    row("created", t(`${k}.created`, "Thêm mới"), result.created, OK_CLASS),
    row("skipped", t(`${k}.skipped`, "Đã có"), result.skipped.length),
    row("errors", t(`${k}.errors`, "Lỗi"), result.errors.length, ISSUE_CLASS),
    row(
      "pdfAttached",
      t(`${k}.pdfAttached`, "PDF đã ghép"),
      result.pdfAttached.length,
      OK_CLASS,
    ),
    row(
      "pdfOrphans",
      t(`${k}.pdfOrphans`, "PDF chưa ghép"),
      result.pdfOrphans.length,
      ISSUE_CLASS,
    ),
    row(
      "pdfSkipped",
      t(`${k}.pdfSkipped`, "PDF bỏ qua (HĐ đã có PDF)"),
      result.pdfSkipped?.length ?? 0,
    ),
  ];
}
