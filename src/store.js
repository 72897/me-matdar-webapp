// Everything is kept in this browser. Each account has its own messages, blocked numbers and settings.
const KEY = "meeMatadar";
const EMPTY = { templates: { sms: "", whatsapp: "", file: null }, blocked: [], sent: [], settings: { channel: "whatsapp", signature: true } };

const hex = (bytes) => [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

async function hash(password, salt) {
  const encode = (text) => new TextEncoder().encode(text);
  const key = await crypto.subtle.importKey("raw", encode(password), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: 210_000, salt: encode(salt) }, key, 256));
}

/** Accepts "98765 43210", "+91 98765-43210" or "098765 43210". Returns ten digits, or null. */
export function normalMobile(text) {
  const digits = String(text ?? "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export const showMobile = (mobile) => `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}`;

/** The link that opens the message in the phone's SMS app or in WhatsApp. */
export function messageLink(channel, mobile, text) {
  const body = encodeURIComponent(text);
  return channel === "sms" ? `sms:+91${mobile}?body=${body}` : `https://wa.me/91${mobile}?text=${body}`;
}

export function buildMessage(text, user, settings) {
  const signature = [user.fullName, user.businessName, user.address].filter(Boolean).join("\n");
  return settings.signature ? `${text.trim()}\n\n${signature}` : text.trim();
}

/** Replaces {name}. Without a name the word disappears together with the space before it. */
export const fillName = (text, name) => (name.trim() ? text.replaceAll("{name}", () => name.trim()) : text.replace(/ ?\{name\}/g, ""));

// The basic GSM alphabet. Any other letter, such as Hindi or an emoji, makes every part shorter.
const GSM = /^[\n\r !"#$%&'()*+,\-./0-9:;<=>?@A-Z_a-z£¥èéùìòÇØøÅåΔΦΓΛΩΠΨΣΘΞÆæßÉ¤¡ÄÖÑÜ§¿äöñüà]*$/;

export function smsParts(text) {
  const [single, joined] = GSM.test(text) ? [160, 153] : [70, 67];
  const length = text.length;
  return { length, parts: length === 0 ? 0 : length <= single ? 1 : Math.ceil(length / joined) };
}

/** Every number once, the last used first. */
export const recentNumbers = (sent, blocked = []) =>
  [...new Set(sent.map((item) => item.mobile))].filter((mobile) => !blocked.some((entry) => entry.mobile === mobile)).slice(0, 50);

export const sentToday = (sent, mobile, now = Date.now()) =>
  sent.some((item) => item.mobile === mobile && now - Date.parse(item.at) < 24 * 60 * 60 * 1000);

// A leading = + - or @ would run as a formula in a spreadsheet
const cell = (value) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`;

export const historyCsv = (sent) =>
  [["Date", "Mobile", "Channel", "Message"], ...sent.map((item) => [item.at, item.mobile, item.channel, item.text])]
    .map((row) => row.map(cell).join(","))
    .join("\r\n");

/** [{ label: "Mon", count }] from six days ago until today. */
export function lastWeek(sent, now = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i);
    const count = sent.filter((item) => new Date(item.at).toDateString() === day.toDateString()).length;
    return { label: day.toLocaleDateString("en", { weekday: "short" }), count };
  });
}

/** The last name that was used for a number. Older messages have none. */
export const nameFor = (sent, mobile) => sent.find((item) => item.mobile === mobile && item.name)?.name ?? "";

/** One number per line, or separated by commas. Returns the good ones once and the text of the others. */
export function readNumbers(text) {
  const mobiles = new Set();
  const wrong = [];
  for (const part of text.split(/[\n,;]+/).map((item) => item.trim()).filter(Boolean)) {
    const mobile = normalMobile(part);
    if (mobile) mobiles.add(mobile);
    else wrong.push(part);
  }
  return { mobiles: [...mobiles], wrong };
}

export function greeting(now = new Date()) {
  const hour = now.getHours();
  return hour >= 5 && hour < 12 ? "Good morning" : hour >= 12 && hour < 17 ? "Good afternoon" : "Good evening";
}

export function createStore(storage = localStorage) {
  function read() {
    try {
      return { users: [], data: {}, session: null, ...JSON.parse(storage.getItem(KEY)) };
    } catch {
      return { users: [], data: {}, session: null };
    }
  }
  const write = (state) => storage.setItem(KEY, JSON.stringify(state));
  const open = ({ salt, hash: _hash, ...user }) => user;

  return {
    currentUser() {
      const { users, session } = read();
      const user = users.find((u) => u.userId === session);
      return user ? open(user) : null;
    },

    async register(form) {
      const mobile = normalMobile(form.mobileNo);
      if (!form.fullName?.trim()) throw new Error("Enter your full name");
      if (!mobile) throw new Error("Enter a 10 digit mobile number");
      if ((form.password ?? "").length < 8) throw new Error("The password needs at least 8 characters");
      if (form.type === "corporate" && !form.businessName?.trim()) throw new Error("Enter the business name");
      if (read().users.some((u) => u.mobileNo === mobile)) throw new Error("This mobile number is already registered");

      const { password, ...details } = form;
      const salt = crypto.randomUUID();
      const user = { ...details, mobileNo: mobile, userId: `USER-${salt.slice(0, 8).toUpperCase()}`, salt, hash: await hash(password, salt) };
      const state = read();
      write({ ...state, users: [...state.users, user], session: user.userId });
      return open(user);
    },

    async login(name, password) {
      const mobile = normalMobile(name);
      const id = name.trim().toUpperCase();
      const user = read().users.find((u) => u.userId === id || (mobile && u.mobileNo === mobile));
      if (!user || user.hash !== (await hash(password, user.salt))) throw new Error("Wrong mobile number, user ID or password");
      write({ ...read(), session: user.userId });
      return open(user);
    },

    // Only ends the session. The account and its data stay.
    logout: () => write({ ...read(), session: null }),

    getData: (userId) => ({ ...structuredClone(EMPTY), ...read().data[userId] }),

    setData(userId, data) {
      const state = read();
      write({ ...state, data: { ...state.data, [userId]: data } });
    },

    deleteAccount(userId) {
      const { users, data } = read();
      delete data[userId];
      write({ users: users.filter((u) => u.userId !== userId), data, session: null });
    },
  };
}
