import { describe, expect, it } from "vitest";
import { caseDetail } from "../garage-case-quote/mocks/garageQuote.fixture";
import { createNewGarageCaseEntryDraft } from "./garageCaseEntryDraft.helper";
import {
  applyGarageCaseAdvisor,
  buildGarageCaseCreateHeader,
  buildGarageCaseHeaderPayload,
  createGarageCaseHeaderDraft,
  getGarageCaseAdvisor,
  withGarageCaseDefaultAdvisor,
} from "./garageCaseEntryHeader.helper";

const me = { code: "NV001", name: "Trần Cố Vấn" };

describe("Cố vấn dịch vụ trên đầu phiếu", () => {
  it("phiếu mới: điền sẵn người đang đăng nhập, gửi cả tên và mã khi tạo", () => {
    const draft = createNewGarageCaseEntryDraft(
      withGarageCaseDefaultAdvisor({}, me),
    );
    expect(getGarageCaseAdvisor(draft.header)).toEqual(me);
    expect(buildGarageCaseCreateHeader(draft.header)).toMatchObject({
      advisorCode: "NV001",
      advisorName: "Trần Cố Vấn",
    });
  });

  it("nguồn điền sẵn đã có cố vấn thì giữ; không có người đăng nhập thì để trống", () => {
    const prefill = { advisorCode: "NV009", advisorName: "Cố vấn tiếp nhận" };
    expect(withGarageCaseDefaultAdvisor(prefill, me)).toBe(prefill);
    const empty = createNewGarageCaseEntryDraft(
      withGarageCaseDefaultAdvisor({}, null),
    );
    expect(getGarageCaseAdvisor(empty.header)).toBeNull();
  });

  it("sửa phiếu: đổi cố vấn gửi cả mã và tên; bỏ chọn gửi null cả hai", () => {
    const record = caseDetail({
      origin: "NATIVE",
      advisorCode: "NV002",
      advisorName: "Cũ",
    });
    const draft = createGarageCaseHeaderDraft(record);
    expect(
      buildGarageCaseHeaderPayload(record, applyGarageCaseAdvisor(draft, me)),
    ).toEqual({ advisorCode: "NV001", advisorName: "Trần Cố Vấn" });
    expect(
      buildGarageCaseHeaderPayload(record, applyGarageCaseAdvisor(draft, null)),
    ).toEqual({ advisorCode: null, advisorName: null });
  });
});
