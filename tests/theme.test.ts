import { describe, test, expect } from "vitest";
import { resolveInitialTheme, nextTheme, themeToggleIcon, THEME_STORAGE_KEY } from "@/lib/theme";

describe("theme", () => {
  test("storage key is inherited from vanilla", () => {
    expect(THEME_STORAGE_KEY).toBe("pasuya-theme");
  });
  test("only light resolves to light", () => {
    expect(resolveInitialTheme("light")).toBe("light");
    expect(resolveInitialTheme("dark")).toBe("dark");
    expect(resolveInitialTheme(null)).toBe("dark");
    expect(resolveInitialTheme("bogus")).toBe("dark");
  });
  test("toggle", () => {
    expect(nextTheme("dark")).toBe("light");
    expect(nextTheme("light")).toBe("dark");
    expect(themeToggleIcon("light")).toBe("☀️");
    expect(themeToggleIcon("dark")).toBe("🌙");
  });
});
