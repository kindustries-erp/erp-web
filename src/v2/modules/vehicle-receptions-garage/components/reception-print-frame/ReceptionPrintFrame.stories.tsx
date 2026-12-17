import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { receptionDetail } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { ReceptionPrintFrame } from "./ReceptionPrintFrame";

/**
 * Khung in nằm ẩn trên trang (react-to-print lấy nội dung qua `printRef`).
 * Story bỏ lớp ẩn để xem bản in; giao diện bản in xem ở Core/VehicleReceptions/ReceptionPrintSheet.
 */
const Visible = () => {
  const ref = React.useRef<HTMLDivElement>(null);
  return (
    <div className="[&>.hidden]:block">
      <ReceptionPrintFrame
        detail={receptionDetail()}
        photoSrcs={{}}
        printRef={ref}
      />
    </div>
  );
};

const meta: Meta<typeof Visible> = {
  title: "Modules/VehicleReceptionsGarage/ReceptionPrintFrame",
  component: Visible,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
export default meta;

export const Default: StoryObj<typeof Visible> = {};
