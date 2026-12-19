/** Vòng đời phiếu: nháp → đã nhận xe → đã giao xe; hủy từ DRAFT hoặc RECEIVED. */
export enum ReceptionStatus {
  DRAFT = "DRAFT",
  RECEIVED = "RECEIVED",
  DELIVERED = "DELIVERED",
  CANCELLED = "CANCELLED",
}

/** Lần kiểm: lúc nhận xe hoặc lúc giao xe. */
export enum ReceptionStage {
  RECEPTION = "RECEPTION",
  DELIVERY = "DELIVERY",
}

/** Kiểu kết quả của khối: OK/NG, Có/Không, đánh dấu. */
export enum CheckResultType {
  OK_NG = "OK_NG",
  YES_NO = "YES_NO",
  CHECK = "CHECK",
}

export enum CheckResult {
  OK = "OK",
  NG = "NG",
  YES = "YES",
  NO = "NO",
  CHECKED = "CHECKED",
  NA = "NA",
}

/** Kiểu thân xe, ứng với 3 sheet của mẫu phiếu Excel. */
export enum VehicleBodyType {
  SEDAN_4D = "SEDAN_4D",
  HATCHBACK_5D = "HATCHBACK_5D",
  MINIVAN = "MINIVAN",
}

/** Loại dòng cấu hình: khối, hạng mục trong khối, góc chụp. */
export enum CheckTemplateKind {
  SECTION = "SECTION",
  ITEM = "ITEM",
  PHOTO_ANGLE = "PHOTO_ANGLE",
}

export enum PhotoDamageType {
  SCRATCH = "SCRATCH",
  DENT = "DENT",
  CRACK = "CRACK",
  PAINT = "PAINT",
  BROKEN = "BROKEN",
  OTHER = "OTHER",
}

/** Mã góc khi ảnh không thuộc góc cấu hình nào. */
export const OTHER_PHOTO_ANGLE = "OTHER";
/** Mức nhiên liệu 0..4: E, 1/4, 1/2, 3/4, F. */
export const FUEL_LEVEL_MAX = 4;

export interface ReceptionListItem {
  id: string;
  receptionNo: string;
  caseId: string | null;
  /** Số RO (`cases_garage.case_code`) */
  caseCode: string | null;
  /** Trạng thái phiếu dịch vụ đang gắn; `INTAKE` thì vẫn tạo phiếu dịch vụ được từ phiếu tiếp nhận. */
  caseStatus?: string | null;
  status: ReceptionStatus;
  bodyType: VehicleBodyType;
  /** Khách garage (`garage_customers`); null với phiếu cũ. */
  customerId: string | null;
  customerCode: string | null;
  customerName: string;
  /** SĐT dạng `84` + 9 số (phiếu cũ có thể khác). */
  customerPhone: string | null;
  licensePlate: string;
  vehicleBrandName: string | null;
  vehicleModelName: string | null;
  odometerKm: number | null;
  fuelLevel: number | null;
  receivedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReceptionPhoto {
  id: string;
  fileId: string;
  stage: ReceptionStage;
  angle: string;
  angleName: string | null;
  checkId: string | null;
  damageType: PhotoDamageType | null;
  note: string | null;
  fileName: string | null;
  mimeType: string | null;
  takenAt: string;
  sortOrder: number;
}

export interface ReceptionCheckItem {
  id: string;
  itemId: string | null;
  itemCode: string;
  itemName: string;
  result: CheckResult | null;
  note: string | null;
  requirePhotoWhenNg: boolean;
  sortOrder: number;
  photoIds: string[];
}

export interface ReceptionCheckSection {
  sectionCode: string;
  sectionName: string;
  resultType: CheckResultType;
  /** Ô "Khác…" của khối (chỉ lần nhận) */
  otherNote: string | null;
  items: ReceptionCheckItem[];
}

export type ByStage<T> = Record<ReceptionStage, T[]>;

export interface ReceptionDetail extends ReceptionListItem {
  customerRequest: string | null;
  advisorNotes: string | null;
  sectionNotes: Record<string, string>;
  testDriveConsent: boolean;
  receivedBy: string | null;
  deliveredBy: string | null;
  cancelledReason: string | null;
  createdBy: string | null;
  extraData: Record<string, unknown>;
  checks: ByStage<ReceptionCheckSection>;
  photos: ByStage<ReceptionPhoto>;
}

/** Một dòng cấu hình (khối, hạng mục hoặc góc chụp). */
export interface CheckTemplate {
  id: string;
  kind: CheckTemplateKind;
  parentId: string | null;
  code: string;
  name: string;
  resultType: CheckResultType | null;
  allowOtherNote: boolean;
  bodyTypes: VehicleBodyType[];
  icon: string | null;
  defaultResult: CheckResult | null;
  requirePhotoWhenNg: boolean;
  isRequired: boolean;
  sortOrder: number;
  isActive: boolean;
  isSystem: boolean;
  updatedAt: string;
}

export interface CheckTemplateSection extends CheckTemplate {
  items: CheckTemplate[];
}

export interface CheckTemplateTree {
  sections: CheckTemplateSection[];
  photoAngles: CheckTemplate[];
}

/** Giá trị form header phiếu (chuỗi để bind vào ô nhập). */
export interface ReceptionFormValue {
  bodyType: VehicleBodyType;
  caseId: string | null;
  /** Khách garage đã gắn (chọn gợi ý hoặc tra đúng SĐT); null là khách mới, lưu phiếu sẽ tạo. */
  customerId: string | null;
  customerCode: string;
  customerName: string;
  /** 9 số thuê bao sau `+84` (ô nhập có sẵn tiền tố). */
  customerPhone: string;
  licensePlate: string;
  vehicleBrandName: string;
  vehicleModelName: string;
  odometerKm: number | null;
  fuelLevel: number | null;
  customerRequest: string;
  advisorNotes: string;
  testDriveConsent: boolean;
}

/** Kết quả đang sửa của một hạng mục, khóa theo `itemCode`. */
export interface CheckDraftValue {
  result: CheckResult | null;
  note: string;
}

export interface ChecklistDraft {
  items: Record<string, CheckDraftValue>;
  sectionNotes: Record<string, string>;
}
