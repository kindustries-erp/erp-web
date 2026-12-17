import { describe, expect, it } from "vitest";
import { lookupV2ModuleKey, walkV2Dictionary } from "@/v2/shared/locales";
import "./vehicle-receptions.locale";
import {
  ReceptionStatus,
  VehicleBodyType,
} from "./domain/types/vehicleReception.types";
import { vehicleReceptionsEn } from "./locales/vehicleReceptions.en";
import { vehicleReceptionsVi } from "./locales/vehicleReceptions.vi";

const leafPaths = (obj: object, prefix: string[] = []): string[][] =>
  Object.entries(obj).flatMap(([k, v]) =>
    typeof v === "object" ? leafPaths(v, [...prefix, k]) : [[...prefix, k]],
  );

describe("vehicle-receptions locale", () => {
  it("đăng ký namespace v2.vehicleReceptions", () => {
    expect(
      lookupV2ModuleKey("vi", "v2.vehicleReceptions.status.RECEIVED"),
    ).toBe("Đã nhận xe");
  });

  it("EN đủ khóa như VI", () => {
    for (const path of leafPaths(vehicleReceptionsVi)) {
      expect(walkV2Dictionary(vehicleReceptionsEn, path)).toBeTruthy();
    }
  });

  it("mọi trạng thái và kiểu xe có nhãn", () => {
    Object.values(ReceptionStatus).forEach((s) =>
      expect(vehicleReceptionsVi.status[s]).toBeTruthy(),
    );
    Object.values(VehicleBodyType).forEach((b) =>
      expect(vehicleReceptionsVi.bodyType[b]).toBeTruthy(),
    );
  });
});
