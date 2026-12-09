import { describe, test, expect, vi } from "vitest";
import {
  SETS,
  AMBIGUOUS,
  MIN_LENGTH,
  MAX_LENGTH,
  makeRandomInt,
  randomInt,
  shuffle,
  buildSets,
  clampLength,
  generatePassword,
  entropyBits,
  strengthLabel,
} from "@/lib/password-core";

// バニラ版 tests/password-core.test.js の移植。期待値は一切変えていない。

const ALL = { lower: true, upper: true, digits: true, symbols: true };

describe("character sets", () => {
  test("exact contents", () => {
    expect(SETS.lower).toBe("abcdefghijklmnopqrstuvwxyz");
    expect(SETS.upper).toBe("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    expect(SETS.digits).toBe("0123456789");
    expect(SETS.symbols).toBe("!@#$%^&*()-_=+[]{}|;:,.<>?/");
    expect(SETS.symbols.length).toBe(27);
  });
  test("no duplicates", () => {
    for (const set of Object.values(SETS)) expect(new Set(set).size).toBe(set.length);
  });
  test("ambiguous is exactly six chars", () => {
    expect(AMBIGUOUS).toBe("0O1lI|");
    expect(MIN_LENGTH).toBe(8);
    expect(MAX_LENGTH).toBe(64);
  });
});

describe("buildSets / clampLength", () => {
  test("fixed order", () => {
    expect(buildSets(ALL, false)).toEqual([SETS.lower, SETS.upper, SETS.digits, SETS.symbols]);
    expect(buildSets({ lower: false, upper: false, digits: false, symbols: false }, false)).toEqual([]);
  });
  test("exclusion removes ambiguous", () => {
    expect(buildSets(ALL, true)).toEqual([
      "abcdefghijkmnopqrstuvwxyz",
      "ABCDEFGHJKLMNPQRSTUVWXYZ",
      "23456789",
      "!@#$%^&*()-_=+[]{};:,.<>?/",
    ]);
  });
  test("clampLength 8..64 fallback 8", () => {
    expect(clampLength(16)).toBe(16);
    expect(clampLength(7)).toBe(8);
    expect(clampLength(65)).toBe(64);
    expect(clampLength("abc")).toBe(8);
    expect(clampLength(undefined)).toBe(8);
  });
});

describe("randomInt", () => {
  test("rejects invalid max", () => {
    expect(() => randomInt(0)).toThrow();
    expect(() => randomInt(-1)).toThrow();
    expect(() => randomInt(2.5)).toThrow();
    expect(() => randomInt(4294967297)).toThrow();
    expect(randomInt(1)).toBe(0);
  });
  test("rejection sampling discards >= limit", () => {
    const limit = Math.floor(4294967296 / 10) * 10;
    expect(limit).toBe(4294967290);
    const feed = [limit, limit + 5, 4294967295, 42];
    let calls = 0;
    const rand = makeRandomInt(() => feed[calls++]);
    expect(rand(10)).toBe(2);
    expect(calls).toBe(4);
  });
  test("stays in range and uses crypto", () => {
    for (const max of [2, 10, 89]) {
      for (let i = 0; i < 500; i++) {
        const v = randomInt(max);
        expect(Number.isInteger(v) && v >= 0 && v < max).toBe(true);
      }
    }
    const spy = vi.spyOn(globalThis.crypto, "getRandomValues");
    randomInt(100);
    expect(spy.mock.calls.length).toBeGreaterThanOrEqual(1);
    spy.mockRestore();
  });
  test("shuffle keeps multiset", () => {
    const base = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    for (let i = 0; i < 50; i++) {
      expect([...shuffle([...base])].sort((a, b) => a - b)).toEqual(base);
    }
  });
});

describe("generatePassword", () => {
  test("length and pool-only", () => {
    const sets = buildSets(ALL, false);
    const pool = sets.join("");
    for (let i = 0; i < 200; i++) {
      const pw = generatePassword(16, sets);
      expect(pw.length).toBe(16);
      for (const c of pw) expect(pool.includes(c)).toBe(true);
    }
  });
  test("each set contributes at least one", () => {
    const sets = buildSets(ALL, false);
    for (let i = 0; i < 200; i++) {
      const pw = generatePassword(8, sets);
      for (const set of sets) expect([...pw].some((c) => set.includes(c))).toBe(true);
    }
  });
  test("ambiguous never appears when excluded", () => {
    const sets = buildSets(ALL, true);
    for (let i = 0; i < 200; i++) {
      const pw = generatePassword(64, sets);
      for (const c of AMBIGUOUS) expect(pw.includes(c)).toBe(false);
    }
  });
  test("deterministic under injected source", () => {
    const lcg = (seed: number) => () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed;
    };
    const sets = buildSets(ALL, false);
    expect(generatePassword(16, sets, makeRandomInt(lcg(1234)))).toBe(
      generatePassword(16, sets, makeRandomInt(lcg(1234))),
    );
  });
});

describe("entropy / label", () => {
  test("entropyBits", () => {
    expect(entropyBits(16, 89)).toBe(103);
    expect(entropyBits(8, 26)).toBe(37);
    expect(entropyBits(16, 1)).toBe(0);
  });
  test("strengthLabel thresholds", () => {
    expect(strengthLabel(49)).toBe("（やや弱め）");
    expect(strengthLabel(50)).toBe("（ふつう）");
    expect(strengthLabel(80)).toBe("（強い）");
    expect(strengthLabel(110)).toBe("（とても強い）");
  });
});
