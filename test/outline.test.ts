import { describe, expect, test } from "vitest";
import DocumentOutliner from "../src/index";
import Outline from "../src/outline";
import Section from "../src/section";
import { select } from "./helper";

type Tree = [title: string | null | undefined, ...children: Tree[]];

const toTree = (section: Section): Tree => [
  section.getHeading()?.textContent,
  ...section.getSections().map(toTree),
];

const outlineOf = (html: string): Outline => {
  document.body.innerHTML = html;
  const root = document.body.firstElementChild as HTMLElement;
  return new DocumentOutliner(root).getOutlineObject() as Outline;
};

const treeOf = (html: string): Tree[] =>
  outlineOf(html).getSections().map(toTree);

describe("getOutlineObject が返す構造", () => {
  test.each<[string, string, Tree[]]>([
    [
      "低い階層の見出しを、直前の高い階層の見出しに入れる",
      "<div><h1>A</h1><h2>B</h2><h3>C</h3><h2>D</h2><h1>E</h1></div>",
      [["A", ["B", ["C"]], ["D"]], ["E"]],
    ],
    [
      "階層を飛ばした見出しのあとの、間の階層の見出しを並べる",
      "<div><h1>A</h1><h3>B</h3><h2>C</h2></div>",
      [["A", ["B"], ["C"]]],
    ],
    [
      "article などの要素自身を対象にできる",
      "<article><h1>A</h1><section><h1>B</h1></section></article>",
      [["A", ["B"]]],
    ],
    [
      "見出しの無いセクションに、仮の見出しを付ける",
      "<div><section><h1>A</h1></section><section><p>text</p></section></div>",
      [["No title.", ["A"], ["No title."]]],
    ],
    [
      "仮の見出しのあとの見出しは、新しいセクションにする",
      "<div><section><h1>A</h1></section><h2>B</h2></div>",
      [["No title.", ["A"]], ["B"]],
    ],
    [
      "引用のあとの見出しを、引用の前の見出しに続ける",
      "<div><h1>A</h1><h2>B</h2><blockquote><h1>Q</h1></blockquote><h3>C</h3></div>",
      [["A", ["B", ["C"]]]],
    ],
    [
      "hidden の要素と、その中を無視する",
      "<div><h1>A</h1><section hidden><h1>B</h1></section><h2 hidden>C</h2><h2>D</h2></div>",
      [["A", ["D"]]],
    ],
    ["空の要素でも、仮の見出しを付ける", "<div></div>", [["No title."]]],
  ])("%s", (_name, html, expected) => {
    expect(treeOf(html)).toEqual(expected);
  });

  test("各セクションから、対応する要素と親のセクションをたどれる", () => {
    const outline = outlineOf(
      '<div><h1>A</h1><section id="x"><h1>B</h1></section></div>',
    );
    const [parent] = outline.getSections();
    const [child] = parent.getSections();
    expect(outline.getNode()).toBe(document.body.firstElementChild);
    expect(child.getNode()).toBe(select("#x"));
    expect(child.getParent()).toBe(parent);
    expect(parent.getParent()).toBeNull();
    expect(child.getImplied()).toBe(false);
  });
});

describe("Outline", () => {
  test("setSections で、セクションを入れ替える", () => {
    const outline = new Outline(null, new Section(null));
    const sections = [new Section(null), new Section(null)];
    outline.setSections(sections);
    expect(outline.getSections()).toBe(sections);
    expect(outline.getLastSection()).toBe(sections[1]);
  });
});

describe("Section", () => {
  test("setParent で、親のセクションを設定する", () => {
    const [parent, child] = [new Section(null), new Section(null)];
    child.setParent(parent);
    expect(child.getParent()).toBe(parent);
    expect(parent.getSections()).toEqual([]);
  });
});
