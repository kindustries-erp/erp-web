import { ACCOUNTING_PROCESS } from "./accounting.process.data";
import { DEPARTMENT_PROCESSES } from "./departments.process.data";
import { GARAGE_PROCESS } from "./garage.process.data";
import type { SectionProcessDef } from "./sectionProcess.type";
import { LVL_PROCESS, VINFAST_PROCESS } from "./units.process.data";

/** Mọi phòng ban, phân hệ và đơn vị con đã có trang quy trình. */
export const SECTION_PROCESSES: readonly SectionProcessDef[] = [
  ...DEPARTMENT_PROCESSES,
  ACCOUNTING_PROCESS,
  GARAGE_PROCESS,
  VINFAST_PROCESS,
  LVL_PROCESS,
];

export const findSectionProcess = (
  group: string | null | undefined,
): SectionProcessDef | undefined =>
  SECTION_PROCESSES.find((process) => process.group === group);

export const findSectionProcessBySection = (
  sectionId: string,
): SectionProcessDef | undefined =>
  SECTION_PROCESSES.find((process) => process.sectionId === sectionId);
