import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import "../../../garage-customers.locale";
import type { GarageCustomerRecord } from "../../../domain/garageCustomer";
import { CustomerPhoneField } from "./CustomerPhoneField";

const an = {
  id: "g1",
  code: "KHG-0001",
  name: "Nguyễn An",
  phone: "84912345678",
} as GarageCustomerRecord;

function Harness(props: { api: { suggest: never; lookup: never } }) {
  const [phone, setPhone] = React.useState("");
  const [customer, setCustomer] = React.useState<GarageCustomerRecord | null>(
    null,
  );
  return (
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <CustomerPhoneField
        label="SĐT"
        phoneLocal={phone}
        customerId={customer?.id ?? null}
        customerCode={customer?.code}
        onPhoneChange={(v) => {
          setPhone(v);
          setCustomer(null);
        }}
        onCustomerResolved={setCustomer}
        api={props.api}
      />
      <output data-testid="picked">{customer?.name ?? ""}</output>
    </QueryClientProvider>
  );
}

const input = () => screen.getByRole("combobox", { name: "SĐT" });

describe("CustomerPhoneField", () => {
  it("gõ phần SĐT thì hiện gợi ý; chọn gợi ý thì gắn khách và hiện Khách cũ", async () => {
    const api = {
      suggest: vi.fn().mockResolvedValue([an]),
      lookup: vi.fn().mockResolvedValue(an),
    };
    render(<Harness api={api as never} />);
    expect(screen.getByText("+84")).toBeInTheDocument();

    fireEvent.focus(input());
    fireEvent.change(input(), { target: { value: "0912" } });
    const option = await screen.findByText("+84 912 345 678 · Nguyễn An");
    fireEvent.click(option);

    expect(screen.getByTestId("picked")).toHaveTextContent("Nguyễn An");
    expect(input()).toHaveValue("912345678");
    expect(screen.getByText(/KHG-0001/)).toBeInTheDocument();
  });

  it("đủ 9 số mà chưa có khách thì báo Khách mới", async () => {
    const api = {
      suggest: vi.fn().mockResolvedValue([]),
      lookup: vi.fn().mockResolvedValue(null),
    };
    render(<Harness api={api as never} />);
    fireEvent.change(input(), { target: { value: "0987654321" } });

    await waitFor(() => expect(api.lookup).toHaveBeenCalledWith("84987654321"));
    expect(await screen.findByText(/Khách mới/)).toBeInTheDocument();
    expect(screen.getByTestId("picked")).toHaveTextContent("");
  });
});
