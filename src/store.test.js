import { beforeEach, expect, test } from "vitest";
import * as rules from "./store";

const { buildMessage, createStore, messageLink, normalMobile } = rules;

let store, saved;
const form = { type: "single", fullName: "Asha Rao", mobileNo: "+91 98765-43210", password: "Secret123" };

beforeEach(() => {
  saved = new Map();
  store = createStore({ getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v) });
});

test("mobile numbers in every common form", () => {
  for (const text of ["9876543210", "98765 43210", "+91 98765-43210", "09876543210"]) expect(normalMobile(text)).toBe("9876543210");
  for (const text of ["12345", "1234567890", "", null]) expect(normalMobile(text)).toBeNull();
});
test("logging out keeps the account and its data", async () => {
  const { userId } = await store.register(form);
  store.setData(userId, { ...store.getData(userId), blocked: [{ mobile: "9000000000", name: "" }] });
  store.logout();
  expect(store.currentUser()).toBeNull();
  await store.login("9876543210", "Secret123");
  expect(store.getData(userId).blocked).toHaveLength(1);
  await store.login(userId.toLowerCase(), "Secret123");
});
test("corporate users can log in too", async () => {
  await expect(store.register({ ...form, type: "corporate" })).rejects.toThrow("business name");
  await store.register({ ...form, type: "corporate", businessName: "Rao Sweets" });
  store.logout();
  expect((await store.login("9876543210", "Secret123")).businessName).toBe("Rao Sweets");
});
test("passwords are not stored, and wrong ones are refused", async () => {
  const user = await store.register(form);
  expect(JSON.stringify([...saved])).not.toContain("Secret123");
  expect(user).not.toHaveProperty("hash");
  await expect(store.login("9876543210", "wrong")).rejects.toThrow("Wrong");
  await expect(store.register(form)).rejects.toThrow("already registered");
});
test("two accounts do not share data, and deleting one keeps the other", async () => {
  const a = await store.register(form);
  const b = await store.register({ ...form, mobileNo: "9123456789" });
  store.setData(a.userId, { ...store.getData(a.userId), sent: [1] });
  expect(store.getData(b.userId).sent).toEqual([]);
  store.deleteAccount(b.userId);
  expect((await store.login("9876543210", "Secret123")).userId).toBe(a.userId);
});
test("message links are safe to open", () => {
  const text = buildMessage("Sale & more?", { fullName: "Asha", businessName: "Rao Sweets" }, { signature: true });
  expect(text).toBe("Sale & more?\n\nAsha\nRao Sweets");
  expect(messageLink("whatsapp", "9876543210", text)).toBe("https://wa.me/919876543210?text=Sale%20%26%20more%3F%0A%0AAsha%0ARao%20Sweets");
  expect(messageLink("sms", "9876543210", "Hi")).toBe("sms:+919876543210?body=Hi");
});
test("the name of the receiver is put into the message", () => {
  expect(rules.fillName("Hello {name}, bye {name}", " Ravi $& ")).toBe("Hello Ravi $&, bye Ravi $&");
  expect(rules.fillName("Hello {name}, welcome", "")).toBe("Hello, welcome");
});
test("SMS parts for English and for other scripts", () => {
  expect(rules.smsParts("")).toEqual({ length: 0, parts: 0 });
  expect(rules.smsParts("a".repeat(160)).parts).toBe(1);
  expect(rules.smsParts("a".repeat(161)).parts).toBe(2);
  expect(rules.smsParts("न".repeat(70)).parts).toBe(1);
  expect(rules.smsParts("न".repeat(135)).parts).toBe(3);
});
test("recent numbers are listed once and without blocked ones", () => {
  const sent = ["3", "1", "3", "2"].map((mobile) => ({ mobile }));
  expect(rules.recentNumbers(sent, [{ mobile: "1" }])).toEqual(["3", "2"]);
});
test("a number counts as messaged for 24 hours", () => {
  const sent = [{ mobile: "9876543210", at: "2026-01-01T10:00:00.000Z" }];
  expect(rules.sentToday(sent, "9876543210", Date.parse("2026-01-02T09:59:00Z"))).toBe(true);
  expect(rules.sentToday(sent, "9876543210", Date.parse("2026-01-02T10:01:00Z"))).toBe(false);
  expect(rules.sentToday(sent, "9123456789", Date.parse("2026-01-01T10:01:00Z"))).toBe(false);
});
test("the history file is safe to open in a spreadsheet", () => {
  const csv = rules.historyCsv([{ at: "2026-01-01", mobile: "9876543210", channel: "sms", text: '=1+1 "hi"' }]);
  expect(csv).toBe('"Date","Mobile","Channel","Message"\r\n"2026-01-01","9876543210","sms","\'=1+1 ""hi"""');
});
test("messages are counted for each of the last seven days", () => {
  const now = new Date(2026, 0, 7, 12);
  const at = (day) => ({ at: new Date(2026, 0, day, 23, 59).toISOString() });
  const week = rules.lastWeek([at(7), at(7), at(1), { at: new Date(2025, 11, 31).toISOString() }], now);
  expect(week.map((day) => day.count)).toEqual([1, 0, 0, 0, 0, 0, 2]);
  expect(week.at(-1).label).toBe("Wed");
});
test("the last name of a number is found", () => {
  const sent = [{ mobile: "1" }, { mobile: "1", name: "Ravi" }, { mobile: "1", name: "Old" }];
  expect(rules.nameFor(sent, "1")).toBe("Ravi");
  expect(rules.nameFor(sent, "2")).toBe("");
});
test("many numbers are read at once", () => {
  expect(rules.readNumbers("98765 43210\n+91 9123456789, 9876543210;12345\n\n")).toEqual({ mobiles: ["9876543210", "9123456789"], wrong: ["12345"] });
  expect(rules.readNumbers("")).toEqual({ mobiles: [], wrong: [] });
});
test("the greeting follows the clock", () => {
  const at = (hour) => rules.greeting(new Date(2026, 0, 1, hour));
  expect([4, 5, 11, 12, 16, 17, 23].map(at)).toEqual(["Good evening", "Good morning", "Good morning", "Good afternoon", "Good afternoon", "Good evening", "Good evening"]);
});
