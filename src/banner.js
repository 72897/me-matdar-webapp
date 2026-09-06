export const DESIGNS = {
  Purple: ["#581c87", "#c026d3"],
  Saffron: ["#9a3412", "#d97706"],
  Green: ["#14532d", "#15803d"],
  Night: ["#0f172a", "#1d4ed8"],
};
export const OCCASIONS = ["Happy Diwali", "Happy Holi", "Happy Republic Day", "Happy Independence Day", "Shubh Gudi Padwa", "Eid Mubarak", "Merry Christmas", "Good Morning"];

/** Splits text into lines no wider than maxWidth. measure(text) returns a width. */
export function wrap(text, maxWidth, measure) {
  const lines = [];
  for (const word of text.trim().split(/\s+/).filter(Boolean)) {
    const last = lines.at(-1);
    if (last && measure(`${last} ${word}`) <= maxWidth) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

export function drawBanner(canvas, { title, message, name, contact, design }) {
  const size = 1080;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const [from, to] = DESIGNS[design] ?? DESIGNS.Purple;
  const background = ctx.createLinearGradient(0, 0, size, size);
  background.addColorStop(0, from);
  background.addColorStop(1, to);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * 2 * Math.PI;
    ctx.beginPath();
    ctx.arc(size / 2 + Math.cos(angle) * 430, 400 + Math.sin(angle) * 430, 110, 0, 2 * Math.PI);
    ctx.fill();
  }

  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  const write = (text, font, height, y, most) => {
    ctx.font = font;
    const lines = wrap(text, size - 160, (part) => ctx.measureText(part).width).slice(0, most);
    lines.forEach((line, i) => ctx.fillText(line, size / 2, y + i * height, size - 160));
    return y + lines.length * height;
  };
  const next = write(title, "bold 104px sans-serif", 120, 330, 3);
  write(message, "44px sans-serif", 60, next + 10, 4);

  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.fillRect(0, 880, size, 200);
  ctx.fillStyle = "#fff";
  write(name, "bold 56px sans-serif", 60, 965, 1);
  write(contact, "40px sans-serif", 50, 1030, 1);
}
