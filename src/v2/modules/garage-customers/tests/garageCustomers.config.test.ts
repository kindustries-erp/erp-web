import { describe, expect, it } from "vitest";
import { garageCustomersConfig } from "../garageCustomers.config";

describe("garageCustomersConfig", () => {
  it("ghép API, khóa cache riêng và quyền garage_customers", () => {
    expect(garageCustomersConfig.keys.all).toEqual([
      "v2-garage-customer-profiles",
    ]);
    expect(garageCustomersConfig.permissionCollection).toBe("garage_customers");
    expect(garageCustomersConfig.requiredFields).toEqual([
      "name",
      "phoneLocal",
    ]);
    expect(typeof garageCustomersConfig.api.list).toBe("function");
  });
});
