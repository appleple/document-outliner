import { describe, expect, test } from "vitest";
import { makeList, select } from "./helper";

const items = (result: HTMLElement): (string | null)[] =>
  [...result.querySelectorAll("a")].map((link) => link.textContent);

describe("見出しの中のリンク", () => {
  test.each([
    ["後ろ", '<h2 id="a">Title<a href="#a">#</a></h2>'],
    ["前", '<h2 id="a"><a href="#a">#</a> Title</h2>'],
    ["入れ子", '<h2 id="a">Title<span><a href="#a">#</a></span></h2>'],
  ])("見出し自身へのリンク（%s）は、目次に含めない", (_position, heading) => {
    const result = makeList(`${heading}<h2 id="b">Next</h2>`);
    expect(items(result).map((text) => text?.trim())).toEqual([
      "Title",
      "Next",
    ]);
  });

  test("エンコードされた見出しの id へのリンクも、目次に含めない", () => {
    const result = makeList(
      '<h2 id="目次 1">Title<a href="#%E7%9B%AE%E6%AC%A1%201">#</a></h2>',
    );
    expect(items(result)).toEqual(["Title"]);
  });

  test("このページの URL で書かれた見出し自身へのリンクも、目次に含めない", () => {
    const url = window.location.href;
    const result = makeList(`<h2 id="a">Title<a href="${url}#a">#</a></h2>`);
    expect(items(result)).toEqual(["Title"]);
  });

  test("画像だけの見出しでも、自身へのリンクを除く", () => {
    const result = makeList(
      '<h2 id="a"><img src="data:," alt="Title"><a href="#a">#</a></h2>',
    );
    expect(result.querySelector("img")?.alt).toBe("Title");
    expect(items(result)).toEqual([""]);
  });

  test("見出し全体が自身へのリンクなら、文字を残す", () => {
    const result = makeList('<h2 id="a"><a href="#a">Title</a></h2>');
    expect(result.innerHTML).toBe(
      '<ol class="level-1"><li><a href="#a">Title</a></li></ol>',
    );
  });

  test("ほかのページへのリンクは、文字と装飾だけを残す", () => {
    const result = makeList(
      '<h2 id="a">See <a href="https://example.com/#a"><em>docs</em></a></h2>',
    );
    expect(result.innerHTML).toBe(
      '<ol class="level-1"><li><a href="#a">See <em>docs</em></a></li></ol>',
    );
  });

  test("href の無い a 要素は、文字だけを残す", () => {
    const result = makeList('<h2 id="a"><a name="old">Title</a></h2>');
    expect(result.innerHTML).toBe(
      '<ol class="level-1"><li><a href="#a">Title</a></li></ol>',
    );
  });

  test("デコードできないリンク先でも、目次を作れる", () => {
    const result = makeList('<h2 id="a">Title<a href="#%">!</a></h2>');
    expect(items(result)).toEqual(["Title!"]);
  });

  test("link が false なら、ほかのページへのリンクは残す", () => {
    const result = makeList(
      '<h2 id="a">See <a href="/docs">docs</a><a href="#a">#</a></h2>',
      { link: false },
    );
    expect(result.innerHTML).toBe(
      '<ol class="level-1"><li>See <a href="/docs">docs</a></li></ol>',
    );
  });

  test("元の見出しは書き換えない", () => {
    const heading = '<h2 id="a">Title<a href="#a">#</a></h2>';
    makeList(heading);
    expect(select(".src").innerHTML).toBe(heading);
  });
});
