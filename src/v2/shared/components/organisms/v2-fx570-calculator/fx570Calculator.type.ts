export type Fx570AngleMode = "DEG" | "RAD" | "GRAD";

export type Fx570ErrorCode = "SyntaxError" | "MathError";

export interface Fx570EvalOptions {
  angleMode?: Fx570AngleMode;
  ans?: number;
  memory?: number;
  locale?: "vi" | "en";
}

export interface Fx570EvalSuccess {
  ok: true;
  expression: string;
  value: number;
  rawValue: string;
  formattedValue: string;
}

export interface Fx570EvalFailure {
  ok: false;
  expression: string;
  errorCode: Fx570ErrorCode;
}

export type Fx570EvalResult = Fx570EvalSuccess | Fx570EvalFailure;

export interface Fx570HistoryEntry {
  id: string;
  seq: number;
  expression: string;
  rawValue: string;
  formattedValue: string;
  angleMode: Fx570AngleMode;
  note?: string;
  createdAt: number;
}
