import { expect, test } from "vitest";
import { wrap } from "./banner";

const measure = (text) => text.length;

test("lines never pass the width when words can be split", () => {
  expect(wrap("wish you a very happy new year", 12, measure)).toEqual(["wish you a", "very happy", "new year"]);
});
test("a very long word gets a line of its own", () => {
  expect(wrap("a verylongwordindeed b", 5, measure)).toEqual(["a", "verylongwordindeed", "b"]);
});
test("empty text gives no lines", () => expect(wrap("   ", 10, measure)).toEqual([]));
