"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildSets,
  clampLength,
  entropyBits,
  generatePassword,
  strengthLabel,
  type Selection,
} from "@/lib/password-core";
import { resolveInitialTheme, nextTheme, themeToggleIcon, THEME_STORAGE_KEY, type Theme } from "@/lib/theme";

type Result = { id: number; value: string; copied: boolean };

export function PasswordGenerator() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [length, setLength] = useState(16);
  const [selection, setSelection] = useState<Selection>({ lower: true, upper: true, digits: true, symbols: true });
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [count, setCount] = useState(5);
  const [results, setResults] = useState<Result[]>([]);
  const [copyMsg, setCopyMsg] = useState("");
  const idRef = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const sets = useMemo(() => buildSets(selection, excludeAmbiguous), [selection, excludeAmbiguous]);
  const poolSize = sets.join("").length;
  const bits = sets.length ? entropyBits(length, poolSize) : 0;

  const generate = useCallback(() => {
    setCopyMsg("");
    if (sets.length === 0) {
      setResults([]);
      return;
    }
    const next: Result[] = Array.from({ length: count }, () => ({
      id: ++idRef.current,
      value: generatePassword(length, sets),
      copied: false,
    }));
    setResults(next);
  }, [sets, count, length]);

  // 初回生成（バニラ版は読み込み時に生成）
  useEffect(() => { generate(); }, [generate]);

  // テーマ初期化（layout の初期化スクリプトが付けた data-theme を正とする）
  useEffect(() => {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "light" || attr === "dark") { setTheme(attr); return; }
    try { setTheme(resolveInitialTheme(localStorage.getItem(THEME_STORAGE_KEY))); } catch { setTheme("dark"); }
  }, []);

  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  const toggleTheme = () => {
    const next = nextTheme(theme);
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch { /* 保存できなくても切替は有効 */ }
  };

  const onCopy = async (item: Result, el: HTMLElement | null) => {
    try {
      await navigator.clipboard.writeText(item.value);
      setCopyMsg("コピーしました。");
      setResults((prev) => prev.map((r) => (r.id === item.id ? { ...r, copied: true } : r)));
      const t = setTimeout(() => setResults((prev) => prev.map((r) => (r.id === item.id ? { ...r, copied: false } : r))), 1600);
      timers.current.push(t);
    } catch {
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      setCopyMsg("コピーできませんでした。選択状態にしたので手動でコピーしてください。");
    }
  };

  const setSel = (key: keyof Selection) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setSelection((s) => ({ ...s, [key]: e.target.checked }));

  return (
    <>
      <nav className="topbar">
        <div className="wrap topbar-in">
          <a className="brand" href="#top">ぱすや</a>
          <span className="topbar-links">
            <button type="button" className="theme-toggle" aria-label="テーマ切り替え" onClick={toggleTheme}>
              {themeToggleIcon(theme)}
            </button>
          </span>
        </div>
      </nav>

      <header className="site-header" id="top">
        <div className="wrap">
          <h1>ぱすや</h1>
          <p className="tagline">パスワード生成</p>
          <p className="privacy-note">生成したパスワードは<strong>どこにも保存・送信されません</strong>。履歴も残しません。すべての処理はこの端末のブラウザ内だけで行われます。</p>
        </div>
      </header>

      <main className="wrap">
        <section className="card">
          <h2>設定</h2>
          <div className="length-row">
            <label htmlFor="lengthRange">長さ</label>
            <input id="lengthRange" type="range" min={8} max={64} step={1} value={length}
              onChange={(e) => setLength(clampLength(e.target.value))} />
            <input id="lengthNumber" type="number" min={8} max={64} step={1} value={length}
              aria-label="長さ（数値入力）"
              onChange={(e) => setLength(clampLength(e.target.value))} />
            <span className="note-inline">文字（8〜64）</span>
          </div>

          <fieldset className="sets">
            <legend>使う文字の種類</legend>
            <label className="check"><input type="checkbox" checked={selection.lower} onChange={setSel("lower")} /> 小文字 <span className="sample">abc…z</span></label>
            <label className="check"><input type="checkbox" checked={selection.upper} onChange={setSel("upper")} /> 大文字 <span className="sample">ABC…Z</span></label>
            <label className="check"><input type="checkbox" checked={selection.digits} onChange={setSel("digits")} /> 数字 <span className="sample">012…9</span></label>
            <label className="check"><input type="checkbox" checked={selection.symbols} onChange={setSel("symbols")} /> 記号 <span className="sample">!@#$%^&amp;*()-_=+[]&#123;&#125;|;:,.&lt;&gt;?/</span></label>
          </fieldset>

          <label className="check">
            <input type="checkbox" checked={excludeAmbiguous} onChange={(e) => setExcludeAmbiguous(e.target.checked)} />
            紛らわしい文字を除外する
            <span className="sample">除外対象: 0（ゼロ）/ O（大文字オー）/ 1（いち）/ l（小文字エル）/ I（大文字アイ）/ |（縦線）</span>
          </label>

          <div className="count-row">
            <label htmlFor="countSelect">生成する個数</label>
            <select id="countSelect" value={count} onChange={(e) => setCount(Number.parseInt(e.target.value, 10) || 5)}>
              <option value={1}>1個</option>
              <option value={3}>3個</option>
              <option value={5}>5個</option>
              <option value={10}>10個</option>
            </select>
          </div>

          <p className="entropy" aria-live="polite">
            エントロピー: <strong>{sets.length ? `${bits} ビット` : "—"}</strong>{" "}
            {sets.length ? <span className="note-inline">プール {poolSize} 文字 × {length} 文字 {strengthLabel(bits)}</span> : null}
          </p>
          <p className="note">エントロピーは「長さ × log₂（文字プールの大きさ）」で計算した目安です。プールが大きいほど、長さが長いほど大きくなります。</p>
          {sets.length === 0 ? <p className="error" role="alert">文字の種類を1つ以上選んでください。</p> : null}

          <div className="actions">
            <button className="btn btn-primary" type="button" onClick={generate}>生成する</button>
          </div>
        </section>

        <section className="card">
          <h2>生成結果</h2>
          <ul className="result-list">
            {results.map((item) => (
              <li className="result-item" key={item.id}>
                <span className="pw">{item.value}</span>
                <button type="button" className="btn copy-btn" aria-label="このパスワードをコピー"
                  onClick={(e) => onCopy(item, e.currentTarget.closest("li")?.querySelector(".pw") as HTMLElement | null)}>
                  {item.copied ? "コピー済み" : "コピー"}
                </button>
              </li>
            ))}
          </ul>
          {sets.length === 0 ? <p className="note">文字の種類を1つ以上選んでください。</p> : null}
          <p className="note" aria-live="polite">{copyMsg}</p>
          <p className="note">各候補の「コピー」ボタンでクリップボードにコピーできます。ページを閉じたり再読み込みしたりすると、表示中のパスワードは消えます（保存されません）。</p>
        </section>

        <section className="card">
          <h2>安全性について</h2>
          <p>乱数にはブラウザの暗号学的乱数 <code>crypto.getRandomValues</code> のみを使い、偏りが出ないよう棄却サンプリング（rejection sampling）で文字を選んでいます。<code>Math.random</code> は使っていません。</p>
          <p>選択した文字種が複数ある場合、長さが許す限り、各文字種から最低1文字ずつ含めるように生成します。</p>
          <p>生成したパスワード・設定はサーバーへ送信されず、<code>localStorage</code> 等にも保存されません。履歴機能はありません。</p>
        </section>
      </main>

      <footer className="site-footer wrap">
        <p>ぱすや — 何も保存・送信しません。履歴も残しません。</p>
      </footer>
    </>
  );
}
