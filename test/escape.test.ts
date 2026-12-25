import { describe, expect, test } from "vitest";
import type { OptionsType } from "../src/type";
import { makeList, select } from "./helper";

const markup = 'x"><i>added</i>';

/** 型では受け付けない値も、data 属性などから渡されることがある */
const options = (value: Record<string, unknown>): OptionsType =>
  value as OptionsType;

const inspect = (result: HTMLElement) => ({
  added: result.querySelectorAll("i").length,
  listTag: result.firstElementChild?.tagName,
  listClass: result.firstElementChild?.className,
  itemClass: result.querySelector("li")?.className,
  linkClass: result.querySelector("a")?.className,
  href: result.querySelector("a")?.getAttribute("href"),
  text: result.querySelector("a")?.textContent,
});

describe("設定と見出しの id を HTML として解釈しない", () => {
  test.each([
    ["listClassName", "listClass", `level-1 ${markup}`],
    ["itemClassName", "itemClass", markup],
    ["linkClassName", "linkClass", markup],
  ])("%s", (option, key, expected) => {
    const result = inspect(
      makeList("<h1>Heading</h1>", options({ [option]: markup })),
    );
    expect(result).toMatchObject({
      added: 0,
      [key]: expected,
      text: "Heading",
    });
  });

  test("クラス名に & や > を含められる", () => {
    const result = makeList("<h1>Heading</h1>", {
      listClassName: "mt-2 [&>li]:mt-2",
    });
    expect(inspect(result).listClass).toBe("level-1 mt-2 [&>li]:mt-2");
  });

  test.each(["ol", "ul"])("listType に %s を指定できる", (listType) => {
    for (const value of [listType, [listType]]) {
      const result = makeList("<h1>Heading</h1>", options({ listType: value }));
      expect(inspect(result).listTag).toBe(listType.toUpperCase());
    }
  });

  test.each([[`ul ${markup}`], [[`ul ${markup}`]], [["ol", `ul ${markup}`]]])(
    "listType が ol・ul 以外なら ol にする: %j",
    (listType) => {
      const result = makeList(
        "<h1>Heading</h1><h2>Child</h2>",
        options({ listType }),
      );
      expect(inspect(result)).toMatchObject({ added: 0, listTag: "OL" });
    },
  );

  test("anchorName は、見出しの id とリンク先が一致する", () => {
    const result = makeList("<h1>Heading</h1>", {
      anchorName: `${markup}-$1`,
    });
    expect(select("h1").id).toBe(`${markup}-1`);
    expect(inspect(result)).toMatchObject({ added: 0, href: `#${markup}-1` });
  });

  test("見出しの id は書き換えず、その見出しへのリンクになる", () => {
    const id = markup.replace(/"/g, "&quot;");
    const result = makeList(`<h1 id="${id}">Heading</h1>`);
    expect(select("h1").id).toBe(markup);
    expect(inspect(result)).toMatchObject({ added: 0, href: `#${markup}` });
  });

  test("クラス名と anchorName に数値を指定できる", () => {
    const result = makeList(
      "<h1>Heading</h1>",
      options({ listClassName: 1, anchorName: 2 }),
    );
    expect(inspect(result)).toMatchObject({
      listClass: "level-1 1",
      href: "#2",
    });
  });
});
