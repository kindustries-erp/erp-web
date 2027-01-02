import type { CellScalarValue } from "../domain/types/spreadsheet.types";
import { matchesCriteria, toText } from "./formula-values.helper";

/** Vùng ngắn thì dò thẳng, khỏi lập bảng tra. */
const MIN_INDEXED = 32;
const OPERATOR = /^(<=|>=|<>|<|>|=)/;

interface RangeIndex {
  text: Map<string, number[]>;
  number: Map<number, number[]>;
  /** Vị trí đầu tiên theo kiểu so của MATCH: số chỉ khớp số. */
  first: Map<string, number>;
}

/** Theo chính mảng giá trị: nhiều công thức đọc cùng một vùng thì dùng chung một bảng tra. */
const indexes = new WeakMap<CellScalarValue[], RangeIndex>();

const push = <K>(map: Map<K, number[]>, key: K, at: number) => {
  const list = map.get(key);
  if (list) list.push(at);
  else map.set(key, [at]);
};
const exactKey = (v: CellScalarValue) =>
  typeof v === "number" ? `n:${v}` : `t:${toText(v).toLowerCase()}`;

function indexOf(values: CellScalarValue[]): RangeIndex {
  const known = indexes.get(values);
  if (known) return known;
  const index: RangeIndex = {
    text: new Map(),
    number: new Map(),
    first: new Map(),
  };
  values.forEach((v, i) => {
    push(index.text, toText(v).toLowerCase(), i);
    push(index.number, Number(v), i);
    const key = exactKey(v);
    if (!index.first.has(key)) index.first.set(key, i);
  });
  indexes.set(values, index);
  return index;
}

/** Các vị trí khớp một điều kiện bằng; `null` khi điều kiện có phép so, phải dò từng ô. */
function equalPositions(
  values: CellScalarValue[],
  criteria: CellScalarValue,
): number[] | null {
  if (values.length < MIN_INDEXED || typeof criteria === "boolean") return null;
  if (typeof criteria === "number")
    return indexOf(values).number.get(criteria) ?? [];
  const text = toText(criteria).trim();
  if (OPERATOR.test(text)) return null;
  return indexOf(values).text.get(text.toLowerCase()) ?? [];
}

/** Vị trí (tăng dần) thỏa mọi cặp vùng và điều kiện, như SUMIFS. */
export function matchingPositions(
  length: number,
  pairs: [CellScalarValue[], CellScalarValue][],
): number[] {
  const narrowed = pairs
    .map(([values, criteria]) => equalPositions(values, criteria))
    .filter((list): list is number[] => list !== null)
    .sort((a, b) => a.length - b.length)[0];
  const ok = (i: number) =>
    i < length &&
    pairs.every(([values, criteria]) =>
      matchesCriteria(values[i] ?? null, criteria),
    );
  if (narrowed) return narrowed.filter(ok);
  const out: number[] = [];
  for (let i = 0; i < length; i += 1) if (ok(i)) out.push(i);
  return out;
}

/** Ô đầu tiên bằng đúng giá trị (số so số, chữ không phân biệt hoa thường); không có thì -1. */
export function exactPosition(
  values: CellScalarValue[],
  target: CellScalarValue,
): number {
  const key = exactKey(target);
  return values.length < MIN_INDEXED
    ? values.findIndex((v) => exactKey(v) === key)
    : (indexOf(values).first.get(key) ?? -1);
}
