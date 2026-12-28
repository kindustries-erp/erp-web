import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { V2DrawerInfoGrid } from "@/v2/shared/components/molecules/v2-drawer-info-grid";
import { CashflowVoucherDetailPane } from "./CashflowVoucherDetailPane";

function Demo() {
  const [tab, setTab] = React.useState("netoff");
  return (
    <CashflowVoucherDetailPane
      info={
        <V2DrawerInfoGrid
          rows={[
            { key: "type", label: "Loại", value: "Thu" },
            { key: "amount", label: "Số tiền", value: "5.000.000" },
            { key: "date", label: "Ngày", value: "27/12/2026" },
            { key: "method", label: "Hình thức", value: "Chuyển khoản" },
          ]}
        />
      }
      activeKey={tab}
      onTabChange={setTab}
      tabs={[
        { key: "netoff", label: "Cấn trừ", content: "Chưa cấn trừ" },
        { key: "files", label: "Đính kèm", badgeCount: 2, content: "2 tệp" },
      ]}
    />
  );
}

const meta: Meta<typeof Demo> = {
  title: "V2/Core/CashflowVouchers/DetailPane",
  component: Demo,
};
export default meta;
export const Default: StoryObj<typeof Demo> = {};
