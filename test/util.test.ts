import { describe, expect, test } from "vitest";
import {
  escapeHtml,
  getHeadingLevel,
  isHeadingContent,
  isHidden,
  isSectioningContent,
  isSectioningRoot,
} from "../src/util";

const create = (tagName: string): HTMLElement =>
  document.createElement(tagName);

const roots = ["blockquote", "body", "details", "fieldset", "figure", "td"];
const contents = ["article", "aside", "nav", "section"];
const headings = ["h1", "h2", "h3", "h4", "h5", "h6"];
const others = ["div", "p", "header", "hgroup"];

describe("要素の種類の判定", () => {
  test.each([
    ["isSectioningRoot", isSectioningRoot, roots],
    ["isSectioningContent", isSectioningContent, contents],
    ["isHeadingContent", isHeadingContent, headings],
  ])("%s", (_name, check, expected) => {
    const all = [...roots, ...contents, ...headings, ...others];
    expect(all.filter((name) => check(create(name)))).toEqual(expected);
    expect(check(document.createTextNode("text"))).toBe(false);
    expect(check(null)).toBe(false);
  });
});

test("isHidden は、hidden 属性のある要素だけを true にする", () => {
  const hidden = create("div");
  hidden.hidden = true;
  expect(isHidden(hidden)).toBe(true);
  expect(isHidden(create("div"))).toBe(false);
  expect(isHidden(document.createTextNode("text"))).toBe(false);
  expect(isHidden(null)).toBe(false);
});

test("getHeadingLevel は見出しの階層を返し、見出し以外は 0 にする", () => {
  expect(headings.map((name) => getHeadingLevel(create(name)))).toEqual([
    1, 2, 3, 4, 5, 6,
  ]);
  expect(getHeadingLevel(create("div"))).toBe(0);
  expect(getHeadingLevel(document.createTextNode("text"))).toBe(0);
  expect(getHeadingLevel(null)).toBe(0);
});

test("escapeHtml は、同じ記号が何度あってもすべて置き換える", () => {
  expect(escapeHtml('<a b="&">&"')).toBe(
    "&lt;a b=&quot;&amp;&quot;&gt;&amp;&quot;",
  );
  expect(escapeHtml(1)).toBe("1");
});
