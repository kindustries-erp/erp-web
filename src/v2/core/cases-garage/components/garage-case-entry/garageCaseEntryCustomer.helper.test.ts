import { describe, expect, it } from "vitest";
import { caseDetail } from "../garage-case-quote/mocks/garageQuote.fixture";
import {
  applyGarageCaseCustomer,
  applyGarageCasePhone,
  buildGarageCaseHeaderPayload,
  createGarageCaseHeaderDraft,
  validateGarageCaseHeaderDraft,
} from "./garageCaseEntryHeader.helper";

const native = caseDetail({ origin: "NATIVE", customerPhone: null });
const sync = caseDetail({ origin: "KGARA_SYNC", customerPhone: null });
const an = { id: "g1", code: "KHG-0001", name: "Nguyễn An" };

describe("SĐT và khách garage trên đầu phiếu", () => {
  it("nháp giữ 9 số; payload gửi dạng 84… kèm id khách", () => {
    const draft = createGarageCaseHeaderDraft(caseDetail());
    expect(draft.customerPhone).toBe("912345678");
    const next = applyGarageCaseCustomer(
      native,
      applyGarageCasePhone(native, draft, "987654321"),
      an,
    );
    expect(buildGarageCaseHeaderPayload(native, next)).toMatchObject({
      customerPhone: "84987654321",
      customerId: "g1",
      customerCode: "KHG-0001",
      customerName: "Nguyễn An",
    });
  });

  it("chọn gợi ý SĐT: gắn khách trên bản nháp cũ vẫn điền đủ 9 số của khách", () => {
    const stale = {
      ...createGarageCaseHeaderDraft(native),
      customerPhone: "357573",
    };
    const next = applyGarageCaseCustomer(native, stale, {
      ...an,
      phone: "84357573951",
    });
    expect(next.customerPhone).toBe("357573951");
    expect(next.customerId).toBe("g1");
    expect(next.customerName).toBe("Nguyễn An");
  });

  it("chỉ đổi id khách (tra ra khách cho phiếu cũ) vẫn gửi kèm SĐT", () => {
    const record = caseDetail();
    const draft = { ...createGarageCaseHeaderDraft(record), customerId: "g1" };
    expect(buildGarageCaseHeaderPayload(record, draft)).toEqual({
      customerId: "g1",
      customerPhone: "84912345678",
    });
  });

  it("phiếu KGara: giữ mã và tên khách KGara khi gắn khách", () => {
    const draft = createGarageCaseHeaderDraft(sync);
    const next = applyGarageCaseCustomer(sync, draft, an);
    expect(next.customerCode).toBe(draft.customerCode);
    expect(next.customerName).toBe(draft.customerName);
    expect(next.customerId).toBe("g1");
  });

  it("SĐT bắt buộc với phiếu ERP, không bắt buộc với KGara; nhập thiếu số thì báo sai", () => {
    expect(
      validateGarageCaseHeaderDraft(
        createGarageCaseHeaderDraft(native),
        native,
      ),
    ).toContain("customerPhone");
    expect(
      validateGarageCaseHeaderDraft(createGarageCaseHeaderDraft(sync), sync),
    ).not.toContain("customerPhone");
    const partial = {
      ...createGarageCaseHeaderDraft(sync),
      customerPhone: "91",
    };
    expect(validateGarageCaseHeaderDraft(partial, sync)).toContain(
      "customerPhone",
    );
  });

  it("tên khách bắt buộc với phiếu ERP, không bắt buộc với KGara", () => {
    const blank = (record: typeof native) => ({
      ...createGarageCaseHeaderDraft(record),
      customerName: "  ",
    });
    expect(validateGarageCaseHeaderDraft(blank(native), native)).toContain(
      "customerName",
    );
    expect(validateGarageCaseHeaderDraft(blank(sync), sync)).not.toContain(
      "customerName",
    );
  });
});
