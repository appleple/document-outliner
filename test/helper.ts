import DocumentOutliner from "../src/index";
import type { OptionsType } from "../src/type";

const select = (selector: string): HTMLElement => {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) {
    throw new Error(`${selector} が見つかりません`);
  }
  return element;
};

/** 見出しから目次を作り、出力先の要素を返す */
const makeList = (html: string, options: OptionsType = {}): HTMLElement => {
  document.body.innerHTML = `<div class="src">${html}</div><div class="result"></div>`;
  new DocumentOutliner(".src").makeList(".result", options);
  return select(".result");
};

/** タグの間の空白を取り除く */
const minify = (html: string): string =>
  html.replace(/>\s+/g, ">").replace(/\s+</g, "<").trim();

export { makeList, minify, select };
