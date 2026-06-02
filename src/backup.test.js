import { expect, test } from "vitest";
import { makeBackup, readBackup } from "./backup";

const data = {
  templates: { sms: "Hi", whatsapp: "", file: { name: "a.png", url: "data:image/png;base64,AA" } },
  blocked: [{ mobile: "9876543210", name: "Ravi" }],
  sent: [{ id: "1", mobile: "9123456789", name: "", channel: "sms", text: "Hi", at: "2026-01-01T10:00:00.000Z" }],
  settings: { channel: "sms", signature: false },
};

test("a backup gives back the same data", () => {
  expect(readBackup(makeBackup(data))).toEqual(data);
});
test("other files are refused", () => {
  for (const content of ["", "[]", "null", '{"app":"other","data":{}}']) expect(() => readBackup(content)).toThrow("not a backup");
});
test("damaged parts are left out", () => {
  const changed = { templates: { file: { name: "x", url: "javascript:alert(1)" } }, blocked: [{ mobile: "1" }, null], sent: [{ mobile: "9123456789", at: "never" }] };
  expect(readBackup(makeBackup(changed))).toEqual({
    templates: { sms: "", whatsapp: "", file: null },
    blocked: [],
    sent: [],
    settings: { channel: "whatsapp", signature: true },
  });
});
