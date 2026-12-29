import { describe, expect, it } from "vitest";
import {
  caseDetail,
  quoteDetail,
} from "../garage-case-quote/mocks/garageQuote.fixture";
import { createNewGarageCaseEntryDraft } from "./garageCaseEntryDraft.helper";
import {
  applyGarageCasePreviousCase,
  applyGarageCasePreviousCustomer,
} from "./garageCaseEntryPrevious.helper";

const previous = caseDetail({
  origin: "NATIVE",
  customerId: "g1",
  customerCode: "KHG-0001",
  customerName: "Công ty An",
  customerPhone: "84912345678",
  licensePlate: "51L-906.83",
  chassisNumber: "VIN123",
  vehicleBrandName: "Omoda",
  vehicleModelName: "C5",
  diagnosis: "Phanh kêu",
  requestDescription: "Thay má phanh",
  quoteDetail: quoteDetail({
    customerAddress: "12 Lê Lợi",
    taxCode: "0312345678",
    driverName: "Anh Nam",
    engineNumber: "ENG1",
    odometerKm: 45000,
  }),
});

describe("applyGarageCasePreviousCustomer", () => {
  it.each(["", "51l90683"])(
    "biển đang nhập %j: điền cả khách và xe",
    (licensePlate) => {
      const next = applyGarageCasePreviousCustomer(
        createNewGarageCaseEntryDraft({ licensePlate }),
        previous,
      );
      expect(next.header).toMatchObject({
        customerId: "g1",
        licensePlate: "51L-906.83",
        chassisNumber: "VIN123",
      });
    },
  );

  it("đang nhập biển số xe khác: chỉ điền khách, giữ xe đang nhập", () => {
    const next = applyGarageCasePreviousCustomer(
      createNewGarageCaseEntryDraft({ licensePlate: "60A-111.22" }),
      previous,
    );
    expect(next.header).toMatchObject({
      customerId: "g1",
      customerPhone: "912345678",
      licensePlate: "60A-111.22",
      chassisNumber: "",
      vehicleBrandName: "",
    });
    expect(next.quote).toMatchObject({ customerAddress: "12 Lê Lợi" });
    expect(next.quote.engineNumber).toBeFalsy();
  });
});

describe("applyGarageCasePreviousCase", () => {
  it("điền khách và xe từ phiếu cũ; không chép km, chẩn đoán, yêu cầu, hạng mục", () => {
    const draft = createNewGarageCaseEntryDraft({ licensePlate: "51l906" });
    draft.quote.odometerKm = 46000;
    const next = applyGarageCasePreviousCase(draft, previous);

    expect(next.header).toMatchObject({
      customerId: "g1",
      customerCode: "KHG-0001",
      customerName: "Công ty An",
      customerPhone: "912345678",
      licensePlate: "51L-906.83",
      chassisNumber: "VIN123",
      vehicleBrandName: "Omoda",
      vehicleModelName: "C5",
      diagnosis: "",
      requestDescription: "",
    });
    expect(next.quote).toMatchObject({
      customerAddress: "12 Lê Lợi",
      taxCode: "0312345678",
      driverName: "Anh Nam",
      engineNumber: "ENG1",
      odometerKm: 46000,
    });
    expect(next.quote.previousOdometerKm).toBe(draft.quote.previousOdometerKm);
    expect(next.lines).toBe(draft.lines);
  });

  it("ghi đè khách đang nhập bằng khách phiếu cũ (cả khối, kể cả ô trống)", () => {
    const draft = createNewGarageCaseEntryDraft({});
    draft.header.customerName = "Khách khác";
    draft.header.customerId = "g9";
    draft.header.voucherCustomerName = "Tên in khác";
    const next = applyGarageCasePreviousCase(draft, previous);
    expect(next.header.customerId).toBe("g1");
    expect(next.header.customerName).toBe("Công ty An");
    expect(next.header.voucherCustomerName).toBe("");
  });

  it("phiếu cũ để trống ô xe thì giữ giá trị đang nhập", () => {
    const draft = createNewGarageCaseEntryDraft({});
    draft.header.vehicleBrandName = "Toyota";
    const next = applyGarageCasePreviousCase(
      draft,
      caseDetail({ ...previous, vehicleBrandName: null }),
    );
    expect(next.header.vehicleBrandName).toBe("Toyota");
  });
});
