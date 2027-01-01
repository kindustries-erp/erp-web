import type { Meta } from "@storybook/react";
import { V2TableRowLeadInfo } from "./V2TableRowLeadInfo";

const meta: Meta = {
  title: "Components/Molecules/V2TableRowLeadInfo",
  tags: ["autodocs"],
};
export default meta;

interface Demo {
  code: string;
  plate: string;
  customer: string;
}

export const Default = () => (
  <div
    data-lead-visible="true"
    className="group/lead relative h-10 w-[800px] bg-surface [container-type:inline-size]"
  >
    <V2TableRowLeadInfo<Demo>
      row={{ code: "PDV-0123", plate: "51A-123.45", customer: "Nguyễn Văn A" }}
      items={[
        {
          key: "code",
          label: "Số chứng từ",
          value: (r) => r.code,
          className: () => "font-semibold text-success",
          width: 110,
        },
        { key: "plate", label: "Biển số", value: (r) => r.plate, width: 84 },
        { key: "customer", label: "Khách hàng", value: (r) => r.customer },
      ]}
    />
  </div>
);
