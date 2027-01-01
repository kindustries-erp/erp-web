import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";
import { flattenGuide } from "./buildGuide";
import { registerV2PdfFonts } from "@/v2/shared/utils/v2PdfFonts";
import { paginateGuideForPdf } from "./guidePdfMeasure";
import { renderGuideVectorPdf } from "./guidePdfVector";
import type { GuideDocument, GuideUnit } from "./guideTypes";

const loadRealFonts = () => {
  const dir = resolve(process.cwd(), "public/fonts");
  return {
    regular: readFileSync(resolve(dir, "DejaVuSans.ttf")).toString("base64"),
    bold: readFileSync(resolve(dir, "DejaVuSans-Bold.ttf")).toString("base64"),
  };
};

const createSampleDocument = (): GuideDocument => ({
  title: "Hướng dẫn quy trình vận hành ERP",
  subtitle: "Tài liệu vector đa trang tiếng Việt: → ← • ✓ – — …",
  tocTitle: "Mục lục",
  exampleLabel: "Ví dụ",
  sections: Array.from({ length: 12 }, (_, idx) => ({
    id: `sec-${idx + 1}`,
    title: `Phân hệ nghiệp vụ số ${idx + 1}: Đơn hàng & Kho vận`,
    blocks: [
      {
        type: "paragraph",
        text: "Mô tả tổng quan quy trình phối hợp giữa bộ phận bán hàng, kho vận và kế toán công nợ theo trạng thái chứng từ thực tế.",
      },
      {
        type: "steps",
        items: [
          {
            badge: "Bước 1",
            title: "Khởi tạo và kiểm tra điều kiện",
            text: "Kiểm tra thông tin khách hàng, hạn mức công nợ và tồn kho khả dụng trước khi xác nhận.",
            details: [
              "Mở chi tiết chứng từ và kiểm tra các dòng hàng hóa.",
              "Xác nhận trạng thái chuyển tiếp từ Nháp → Đang xử lý → Hoàn tất ✓.",
            ],
            example:
              "Đơn BH-2026-001 chuyển trạng thái Hoàn tất sau khi xuất đủ kho.",
          },
        ],
      },
      {
        type: "bullets",
        items: [
          {
            text: "Theo dõi đối soát công nợ và chứng từ liên kết trên cùng màn hình.",
            example:
              "Thu tiền mặt hoặc chuyển khoản gắn trực tiếp vào hóa đơn.",
          },
        ],
      },
    ],
  })),
});

describe("guidePdfVector", () => {
  it("dựng toàn bộ tài liệu hướng dẫn dạng vector có Tiếng Việt, mục lục và dung lượng nhẹ", () => {
    const doc = createSampleDocument();
    const units = flattenGuide(doc);

    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    registerV2PdfFonts(pdf, loadRealFonts());

    const start = performance.now();
    const pageCount = renderGuideVectorPdf(pdf, units, {
      headerTitle: doc.title,
      pageLabel: "Trang",
      reuseFirstPage: true,
    });
    const elapsedMs = performance.now() - start;

    const bytes = pdf.output("arraybuffer").byteLength;
    expect(pageCount).toBeGreaterThan(2);
    expect(pdf.getNumberOfPages()).toBe(pageCount);
    expect(bytes).toBeLessThan(1_000_000);
    expect(elapsedMs).toBeLessThan(5000);
  });

  it("giữ keepWithNext: tiêu đề mục luôn đi cùng đơn vị liền sau trên cùng trang", () => {
    const filler =
      "Đoạn văn dài để lấp đầy gần hết chiều cao một trang A4. ".repeat(22);
    const units: GuideUnit[] = [
      {
        id: "u1",
        keepWithNext: false,
        content: { kind: "paragraph", text: filler },
      },
      {
        id: "u2",
        keepWithNext: false,
        content: { kind: "paragraph", text: filler },
      },
      {
        id: "u3",
        keepWithNext: false,
        content: { kind: "paragraph", text: filler },
      },
      {
        id: "sec",
        keepWithNext: true,
        content: { kind: "sectionTitle", number: "1", text: "Mục giữ cùng" },
      },
      {
        id: "body",
        keepWithNext: false,
        content: { kind: "paragraph", text: "Nội dung liền sau" },
      },
    ];

    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    registerV2PdfFonts(pdf, loadRealFonts());
    const { pageByUnitId } = paginateGuideForPdf(pdf, units);

    expect(pageByUnitId.get("sec")).toBe(pageByUnitId.get("body"));
  });
});
