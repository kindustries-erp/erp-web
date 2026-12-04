import type { Meta } from "@storybook/react";
import React from "react";
import { V2AlertBanner } from "./V2AlertBanner";
import { V2AlertBannerTone } from "./V2AlertBanner.type";

const meta: Meta<typeof V2AlertBanner> = {
  title: "Components/Molecules/V2AlertBanner",
  component: V2AlertBanner,
  tags: ["autodocs"],
};
export default meta;

export const Error = () => (
  <V2AlertBanner>Không thể tải dữ liệu. Vui lòng thử lại.</V2AlertBanner>
);

export const Warning = () => (
  <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
    Có thay đổi chưa lưu.
  </V2AlertBanner>
);
