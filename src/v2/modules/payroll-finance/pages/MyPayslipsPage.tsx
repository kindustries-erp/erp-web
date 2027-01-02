import { ReceiptText } from "lucide-react";
import { MyPayslipsPanel, usePayrollText } from "@/v2/core/payroll";
import { V2ModulePage } from "@/v2/shared/components/templates/v2-module-page";

/** `/my-payslips`: ai đăng nhập cũng mở được, API chỉ trả phiếu của chính người đó. */
export function MyPayslipsPage() {
  const p = usePayrollText();
  return (
    <V2ModulePage
      title={p("mine.title")}
      description={p("mine.description")}
      icon={<ReceiptText className="h-4 w-4" />}
      tabs={[
        {
          kind: "dashboard",
          key: "mine",
          label: p("mine.title"),
          content: <MyPayslipsPanel />,
        },
      ]}
    />
  );
}
