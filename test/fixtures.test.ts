import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import jquery from "jquery";
import { beforeAll, describe, expect, test } from "vitest";
import DocumentOutliner from "../src/index";
import type { OptionsType } from "../src/type";
import { minify, select } from "./helper";

const load = (name: string): void => {
  document.documentElement.innerHTML = readFileSync(
    resolve(__dirname, `fixtures/${name}.html`),
    "utf8",
  );
};

const expectSameList = (): void => {
  expect(minify(select(".result").innerHTML)).toBe(
    minify(select(".test").innerHTML),
  );
};

describe("見出しの構造どおりの目次を作る", () => {
  const fullOption: OptionsType = {
    link: true,
    listType: "ul",
    listClassName: "list-group",
    itemClassName: "list-group-item",
    linkClassName: "scrollTo",
    anchorName: "heading-$1",
    levelLimit: 3,
  };

  test.each<[string, OptionsType | undefined]>([
    ["spec-1", undefined],
    ["spec-2", undefined],
    ["spec-3", undefined],
    ["spec-4", undefined],
    ["spec-5", undefined],
    ["spec-6", undefined],
    ["default-option", undefined],
    ["full-option", fullOption],
  ])("%s", (name, options) => {
    load(name);
    new DocumentOutliner(".src").makeList(".result", options as OptionsType);
    expectSameList();
  });
});

describe("jQuery プラグイン", () => {
  beforeAll(async () => {
    Object.assign(globalThis, { jQuery: jquery });
    await import("../src/adaptor/jquery");
  });

  test("documentOutliner で目次を作り、jQuery オブジェクトを返す", () => {
    load("jquery-plugin");
    const source = jquery(".src");
    expect(source.documentOutliner(".result", {})).toBe(source);
    expectSameList();
  });

  test("対象の要素が無ければ例外を投げる", () => {
    load("jquery-plugin");
    expect(() => jquery(".not-found").documentOutliner(".result", {})).toThrow(
      "No sectioning contents.",
    );
  });
});
