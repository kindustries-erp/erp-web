import hatchbackFront from "../../../assets/cars/hatchback-front.png";
import hatchbackLeft from "../../../assets/cars/hatchback-left.png";
import hatchbackRear from "../../../assets/cars/hatchback-rear.png";
import hatchbackRight from "../../../assets/cars/hatchback-right.png";
import hatchbackTop from "../../../assets/cars/hatchback-top.png";
import minivanFront from "../../../assets/cars/minivan-front.png";
import minivanLeft from "../../../assets/cars/minivan-left.png";
import minivanRear from "../../../assets/cars/minivan-rear.png";
import minivanRight from "../../../assets/cars/minivan-right.png";
import minivanTop from "../../../assets/cars/minivan-top.png";
import sedanFront from "../../../assets/cars/sedan-front.png";
import sedanLeft from "../../../assets/cars/sedan-left.png";
import sedanRear from "../../../assets/cars/sedan-rear.png";
import sedanRight from "../../../assets/cars/sedan-right.png";
import sedanTop from "../../../assets/cars/sedan-top.png";
import abs from "../../../assets/warning-lights/abs.png";
import airbag from "../../../assets/warning-lights/airbag.png";
import battery from "../../../assets/warning-lights/battery.svg";
import brake from "../../../assets/warning-lights/brake.png";
import coolant from "../../../assets/warning-lights/coolant.png";
import engine from "../../../assets/warning-lights/engine.png";
import eps from "../../../assets/warning-lights/eps.svg";
import esp from "../../../assets/warning-lights/esp.png";
import fuel from "../../../assets/warning-lights/fuel.png";
import oil from "../../../assets/warning-lights/oil.svg";
import reduce from "../../../assets/warning-lights/reduce.svg";
import stop from "../../../assets/warning-lights/stop.png";
import tpms from "../../../assets/warning-lights/tpms.png";
import { VehicleBodyType } from "../../../domain/types/vehicleReception.types";

export interface CarViews {
  left: string;
  right: string;
  top: string;
  front: string;
  rear: string;
}

/** Hình xe nét mảnh lấy từ mẫu Excel, theo kiểu xe (3 sheet). */
export const CAR_VIEWS: Record<VehicleBodyType, CarViews> = {
  [VehicleBodyType.SEDAN_4D]: {
    left: sedanLeft,
    right: sedanRight,
    top: sedanTop,
    front: sedanFront,
    rear: sedanRear,
  },
  [VehicleBodyType.HATCHBACK_5D]: {
    left: hatchbackLeft,
    right: hatchbackRight,
    top: hatchbackTop,
    front: hatchbackFront,
    rear: hatchbackRear,
  },
  [VehicleBodyType.MINIVAN]: {
    left: minivanLeft,
    right: minivanRight,
    top: minivanTop,
    front: minivanFront,
    rear: minivanRear,
  },
};

export const FUEL_ICON = fuel;

/** Biểu tượng đèn cảnh báo theo mã hạng mục (in chỉ icon); mã do người dùng thêm mà không có ảnh thì in tên. */
export const WARNING_LIGHT_ICONS: Record<string, string> = {
  ENGINE_CHECK: engine,
  OIL_PRESSURE: oil,
  COOLANT_TEMP: coolant,
  BATTERY_CHARGE: battery,
  BRAKE_SYSTEM: brake,
  ABS: abs,
  AIRBAG: airbag,
  TIRE_PRESSURE: tpms,
  STABILITY_CONTROL: esp,
  POWER_STEERING: eps,
  STOP: stop,
  REDUCE_POWER: reduce,
};
