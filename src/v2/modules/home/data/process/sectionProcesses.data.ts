import { ACCOUNTING_PROCESS } from "./accounting.process.data";
import type { SectionProcessDef } from "./sectionProcess.type";

/** Mọi phân hệ đã có trang quy trình. */
export const SECTION_PROCESSES: readonly SectionProcessDef[] = [
  ACCOUNTING_PROCESS,
];

export const findSectionProcess = (
  group: string | null | undefined,
): SectionProcessDef | undefined =>
  SECTION_PROCESSES.find((process) => process.group === group);

export const findSectionProcessBySection = (
  sectionId: string,
): SectionProcessDef | undefined =>
  SECTION_PROCESSES.find((process) => process.sectionId === sectionId);
