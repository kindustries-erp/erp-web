export interface FormulaParamDoc {
  name: string;
  optional?: boolean;
  description: string;
}

export interface FormulaDocEntry {
  name: string;
  signature: string;
  summaryVi: string;
  example: string;
  params: FormulaParamDoc[];
}
