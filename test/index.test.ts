import { describe, expect, test } from "vitest";
import DocumentOutliner from "../src/index";
import { makeList, select } from "./helper";

const texts = (element: ParentNode, selector: string): (string | null)[] =>
  [...element.querySelectorAll(selector)].map((item) => item.textContent);

describe("出力先", () => {
  const setup = (): DocumentOutliner => {
    document.body.innerHTML =
      '<div class="src"><h1>Heading</h1></div><p class="a"></p><p class="a"></p>';
    return new DocumentOutliner(select(".src"));
  };

  test("セレクターに一致するすべての要素へ出力する", () => {
    setup().makeList(".a", {});
    expect(texts(document, ".a li")).toEqual(["Heading", "Heading"]);
  });

  test("NodeList を指定できる", () => {
    setup().makeList(document.querySelectorAll<HTMLElement>(".a"), {});
    expect(texts(document, ".a li")).toEqual(["Heading", "Heading"]);
  });

  test("要素を指定できる", () => {
    setup().makeList(select(".a") as unknown as NodeListOf<HTMLElement>, {});
    expect(texts(document, ".a li")).toEqual(["Heading"]);
  });

  test("出力先が空なら例外を投げる", () => {
    expect(() => setup().makeList("", {})).toThrow(TypeError);
  });

  test("目次の対象となる要素が無ければ例外を投げる", () => {
    const outliner = new DocumentOutliner(".not-found");
    expect(outliner.getOutlineObject()).toBe(false);
    expect(() => outliner.makeList(".a", {})).toThrow(
      "No sectioning contents.",
    );
  });
});

describe("オプション", () => {
  test("link が false ならリンクにせず、見出しに id を付けない", () => {
    const result = makeList("<h1>A <em>B</em></h1>", { link: false });
    expect(result.innerHTML).toBe(
      '<ol class="level-1"><li>A <em>B</em></li></ol>',
    );
    expect(select("h1").id).toBe("");
  });

  test("levelLimit より深い見出しを出力しない", () => {
    expect(
      texts(makeList("<h1>A</h1><h2>B</h2><h3>C</h3>", { levelLimit: 2 }), "a"),
    ).toEqual(["A", "B"]);
  });

  test("exceptClass を付けた見出しを出力しない", () => {
    expect(
      texts(
        makeList('<h1>A</h1><h1 class="x">B</h1>', { exceptClass: "x" }),
        "a",
      ),
    ).toEqual(["A"]);
  });

  test("hidden の要素にある見出しを出力しない", () => {
    expect(
      texts(makeList("<h1>A</h1><div hidden><h2>B</h2></div><h2>C</h2>"), "a"),
    ).toEqual(["A", "C"]);
  });

  test("listType を配列でも指定できる", () => {
    const result = makeList("<h1>A</h1>", {
      listType: ["ul"] as unknown as "ul",
    });
    expect(result.firstElementChild?.tagName).toBe("UL");
  });

  test("listType が文字列でも配列でもなければ ol にする", () => {
    const result = makeList("<h1>A</h1>", { listType: undefined });
    expect(result.firstElementChild?.tagName).toBe("OL");
  });

  test("配列の listType が階層より短ければ、最初の種類を使う", () => {
    const result = makeList("<h1>A</h1><h2>B</h2>", {
      listType: ["ul"] as unknown as "ul",
    });
    expect(texts(result, "ul > li > ul > li")).toEqual(["B"]);
  });

  test("引用の中の見出しは、外側の目次に含めない", () => {
    const quote =
      "<blockquote><h1>Q</h1><blockquote><p>text</p></blockquote></blockquote>";
    expect(texts(makeList(`<h1>A</h1>${quote}<h2>B</h2>`), "a")).toEqual([
      "A",
      "B",
    ]);
  });

  test("見出しの無いセクションは、項目を作らずに中の見出しを出力する", () => {
    const html =
      "<section><p>text</p><section><h1>A</h1></section></section><section><p>text</p></section>";
    expect(texts(makeList(html), "a")).toEqual(["A"]);
  });

  test("listType を階層ごとに変えても、すべての項目をリストの中に出力する", () => {
    const result = makeList("<h1>A</h1><h2>B</h2><h1>C</h1>", {
      listType: ["ul", "ol"] as unknown as "ul",
    });
    expect(result.innerHTML).toBe(
      '<ul class="level-1"><li><a href="#header-1">A</a>' +
        '<ol class="level-2"><li><a href="#header-2">B</a></li></ol></li>' +
        '<li><a href="#header-3">C</a></li></ul>',
    );
  });

  test("中の見出しをすべて除いても、外側の見出しの文字を欠けさせない", () => {
    const excluded =
      '<section><p>text</p><section><h2 class="x">B</h2></section></section>';
    const result = makeList(`<h1>Heading</h1>${excluded}`, {
      exceptClass: "x",
      link: false,
    });
    expect(result.innerHTML).toBe('<ol class="level-1"><li>Heading</li></ol>');
  });

  test("見出しが無ければ空にする", () => {
    expect(makeList("<p>text</p>").innerHTML).toBe("");
  });
});
