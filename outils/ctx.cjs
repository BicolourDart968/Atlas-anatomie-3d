// usage: node ctx.cjs <file> <line|0=all> <literal> [before=300] [after=600] [max=5]
const fs = require('fs');
const [, , file, line, needle, b = 300, a = 600, max = 5] = process.argv;
const lines = fs.readFileSync(file, 'utf8').split('\n');
let n = 0;
for (let i = 0; i < lines.length; i++) {
  if (+line && i + 1 !== +line) continue;
  const s = lines[i];
  let p = -1;
  while ((p = s.indexOf(needle, p + 1)) >= 0 && n < +max) {
    n++;
    console.log(`--- ${i + 1}:${p}\n` + s.slice(Math.max(0, p - +b), p + needle.length + +a));
    p += +a;
  }
}
