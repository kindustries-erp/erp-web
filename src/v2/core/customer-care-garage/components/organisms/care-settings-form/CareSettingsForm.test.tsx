import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { CareSettingFormValue } from "../../../domain/customerCareRules";
import { CareSettingsForm } from "./CareSettingsForm";

const form: CareSettingFormValue = {
  enabled: false,
  delayDays: 3,
  sendHourFrom: 8,
  sendHourTo: 21,
  skipSunday: true,
  templateId: "678505",
  params: [],
  dedupeDays: 7,
  maxPerPhone30d: 2,
  lowRatingThreshold: 3,
  lowRatingNotifyUserIds: [],
};

const t = (_key: string, fallback?: string) => fallback ?? "";

const renderForm = (campaign: "THANKS_AFTER_SERVICE" | "RECEPTION_RECEIVED") =>
  render(
    <CareSettingsForm
      t={t}
      campaign={campaign}
      form={form}
      disabled={false}
      recipientOptions={[]}
      onChange={vi.fn()}
    />,
  );

describe("CareSettingsForm", () => {
  it("tin cảm ơn có số ngày gửi sau, giới hạn tin/30 ngày và người nhận báo đánh giá", () => {
    renderForm("THANKS_AFTER_SERVICE");
    expect(screen.getByText("Gửi sau (ngày)")).toBeInTheDocument();
    expect(screen.getByText("Tối đa tin/30 ngày")).toBeInTheDocument();
    expect(screen.getByText("Người nhận báo đánh giá")).toBeInTheDocument();
  });

  it("tin xác nhận nhận xe chỉ có bật/tắt, khung giờ, template và tham số", () => {
    renderForm("RECEPTION_RECEIVED");
    expect(screen.getByText("Mã template ZBS")).toBeInTheDocument();
    expect(screen.getByText("Từ giờ")).toBeInTheDocument();
    expect(screen.queryByText("Gửi sau (ngày)")).not.toBeInTheDocument();
    expect(screen.queryByText("Tối đa tin/30 ngày")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Người nhận báo đánh giá"),
    ).not.toBeInTheDocument();
  });
});
