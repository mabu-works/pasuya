// 🔐 ぱすや 生成ロジック（DOM 非依存）
// バニラ版 js/password-core.js の TypeScript 移植。仕様・文字列・閾値は一切変えない。

export const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}|;:,.<>?/",
} as const;

export const AMBIGUOUS = "0O1lI|";
export const MIN_LENGTH = 8;
export const MAX_LENGTH = 64;
export const UINT32_RANGE = 4294967296; // 2^32

export type Selection = {
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
};

function nextUint32(): number {
  const buf = new Uint32Array(1);
  globalThis.crypto.getRandomValues(buf);
  return buf[0];
}

/** 棄却サンプリングで [0, max) の一様な整数を返すジェネレータを作る。 */
export function makeRandomInt(next: () => number) {
  return function randomInt(max: number): number {
    if (!Number.isInteger(max) || max <= 0 || max > UINT32_RANGE) {
      throw new Error("randomInt: max が不正です");
    }
    const limit = Math.floor(UINT32_RANGE / max) * max;
    let x: number;
    do {
      x = next();
    } while (x >= limit);
    return x % max;
  };
}

export const randomInt = makeRandomInt(nextUint32);

export function pickChar(chars: string, randInt: (max: number) => number = randomInt): string {
  return chars[randInt(chars.length)];
}

export function shuffle<T>(arr: T[], randInt: (max: number) => number = randomInt): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function buildSets(selection: Selection, excludeAmbiguous: boolean): string[] {
  const raw: string[] = [];
  if (selection.lower) raw.push(SETS.lower);
  if (selection.upper) raw.push(SETS.upper);
  if (selection.digits) raw.push(SETS.digits);
  if (selection.symbols) raw.push(SETS.symbols);
  if (!excludeAmbiguous) return raw;
  return raw
    .map((s) => s.split("").filter((c) => !AMBIGUOUS.includes(c)).join(""))
    .filter((s) => s.length > 0);
}

export function clampLength(value: unknown): number {
  let n = Number.parseInt(String(value), 10);
  if (!Number.isFinite(n)) n = MIN_LENGTH;
  return Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, n));
}

export function generatePassword(
  length: number,
  sets: string[],
  randInt: (max: number) => number = randomInt,
): string {
  const pool = sets.join("");
  const chars: string[] = [];
  if (length >= sets.length) {
    sets.forEach((s) => chars.push(pickChar(s, randInt)));
  }
  while (chars.length < length) {
    chars.push(pickChar(pool, randInt));
  }
  shuffle(chars, randInt);
  return chars.join("");
}

export function entropyBits(length: number, poolSize: number): number {
  if (poolSize <= 1) return 0;
  return Math.floor(length * Math.log2(poolSize));
}

export function strengthLabel(bits: number): string {
  if (bits < 50) return "（やや弱め）";
  if (bits < 80) return "（ふつう）";
  if (bits < 110) return "（強い）";
  return "（とても強い）";
}
