import { expect, test } from "vitest";
import { EXAMPLES } from "./examples";
import { fillName, smsParts } from "./store";

test("every example has a place for the name and fits into one SMS", () => {
  for (const [title, text] of Object.entries(EXAMPLES)) {
    expect(text, title).toContain("{name}");
    expect(smsParts(fillName(text, "Venkatanarasimha")).parts, title).toBe(1);
  }
});
