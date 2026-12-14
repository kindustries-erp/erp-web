import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { refreshChartAccounts } from "./useChartAccountMutations";

describe("refreshChartAccounts", () => {
  it("làm mới cả cache của các ô chọn tài khoản, không đụng khóa khác", async () => {
    const client = new QueryClient();
    const keys = [
      ["v2-chart-of-accounts", "options"],
      ["chart-of-accounts"],
      ["chart-of-accounts-combobox", true],
      ["chartOfAccounts-flat"],
      ["branches"],
    ];
    keys.forEach((key) => client.setQueryData(key, []));
    await refreshChartAccounts(client);
    expect(keys.map((key) => client.getQueryState(key)?.isInvalidated)).toEqual(
      [true, true, true, true, false],
    );
  });
});
