// 🎨 テーマ（ダーク／ライト）の解決ロジック。localStorage のキーと既定値はバニラ版と同一。

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "pasuya-theme";

export function resolveInitialTheme(saved: string | null | undefined): Theme {
  return saved === "light" ? "light" : "dark";
}

export function nextTheme(current: Theme): Theme {
  return current === "light" ? "dark" : "light";
}

export function themeToggleIcon(theme: Theme): string {
  return theme === "light" ? "☀️" : "🌙";
}

/** 描画前に保存済みテーマを <html data-theme> に反映し、ちらつきを防ぐ。 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t);}}catch(e){}})();`;
