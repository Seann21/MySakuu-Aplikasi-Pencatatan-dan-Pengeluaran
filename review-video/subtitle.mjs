// Divide each voice paragraph into readable cues before the voice track is available.
import fs from "node:fs";
const chapters = JSON.parse(fs.readFileSync("src/cues.json", "utf8"));
const srt = [];
const stamp = (t) =>
  new Date(Math.round(t * 1000)).toISOString().slice(11, 23).replace(".", ",");
for (const { start, end, voice } of chapters) {
  const sentences = voice
    .replaceAll("My Sakuu", "MySakuu")
    .replace("C S V", "CSV")
    .match(/[^.!?]+[.!?]/g);
  const blocks = [];
  for (const sentence of sentences) {
    let text = sentence.trim();
    while (text.length > 76) {
      const words = text.split(" ");
      const positions = words.map(
        (w, i) => words.slice(0, i + 1).join(" ").length,
      );
      const limit = Math.min(
        70,
        Math.round(text.length / Math.ceil(text.length / 74)),
      );
      const split =
        positions
          .filter(
            (p) => p > limit - 14 && p <= limit + 6 && text[p - 1] === ",",
          )
          .at(-1) ?? positions.filter((p) => p <= limit).at(-1);
      blocks.push(text.slice(0, split));
      text = text.slice(split).trim();
    }
    if (text) blocks.push(text);
  }
  const units = blocks.map((v) => Math.max(21, v.length));
  const sum = units.reduce((a, b) => a + b, 0);
  let time = start;
  blocks.forEach((block, i) => {
    const next = time + (units[i] / sum) * (end - start);
    if (block.length > 39) {
      let pos = block.indexOf(" ", Math.floor(block.length / 2) - 4);
      if (pos > 42) pos = block.lastIndexOf(" ", 42);
      block = block.slice(0, pos) + "\n" + block.slice(pos + 1);
    }
    srt.push(
      [srt.length + 1, stamp(time) + " --> " + stamp(next), block].join("\n"),
    );
    time = next;
  });
}
fs.writeFileSync("MySakuu.srt", srt.join("\n\n") + "\n");
console.log(srt.length + " subtitle cues");
