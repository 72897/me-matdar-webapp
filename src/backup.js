import { normalMobile } from "./store";

export const makeBackup = (data) => JSON.stringify({ app: "me-matdar", version: 1, data }, null, 2);

const text = (value, most) => (typeof value === "string" ? value.slice(0, most) : "");
const list = (value) => (Array.isArray(value) ? value : []);
const isNumber = (item) => typeof item?.mobile === "string" && normalMobile(item.mobile) === item.mobile;

/** Takes over only what the app knows, so a changed file cannot break it or smuggle in a link. */
export function readBackup(content) {
  let file;
  try {
    file = JSON.parse(content);
  } catch {
    throw new Error("This file is not a backup");
  }
  if (file?.app !== "me-matdar" || !file.data) throw new Error("This file is not a backup of this app");
  const { templates, blocked, sent, settings } = file.data;
  const saved = templates?.file;
  return {
    templates: {
      sms: text(templates?.sms, 1000),
      whatsapp: text(templates?.whatsapp, 1000),
      file: /^data:(image\/(?!svg)|application\/pdf)/.test(saved?.url) ? { name: text(saved.name, 200), url: saved.url } : null,
    },
    blocked: list(blocked).filter(isNumber).map(({ mobile, name }) => ({ mobile, name: text(name, 60) })),
    sent: list(sent)
      .filter((item) => isNumber(item) && !Number.isNaN(Date.parse(item.at)))
      .slice(0, 500)
      .map((item) => ({
        id: text(item.id, 60) || crypto.randomUUID(),
        mobile: item.mobile,
        name: text(item.name, 60),
        channel: item.channel === "sms" ? "sms" : "whatsapp",
        text: text(item.text, 1000),
        at: item.at,
      })),
    settings: { channel: settings?.channel === "sms" ? "sms" : "whatsapp", signature: settings?.signature !== false },
  };
}
