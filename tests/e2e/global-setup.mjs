import fs from 'node:fs';
import path from 'node:path';

// ~5 MB document with many headings, code blocks and tables for the performance check.
export default function globalSetup() {
  const out = path.resolve(import.meta.dirname, '.generated');
  fs.mkdirSync(out, { recursive: true });
  const file = path.join(out, 'buyuk.md');
  const medium = path.join(out, 'orta.md');
  if (fs.existsSync(file) && fs.existsSync(medium)) return;
  const section = (i) => `## Bölüm ${i}\n\nLorem ipsum dolor sit amet, **kalın** ve _italik_ metin, \`kod\` ve [bağlantı](#bölüm-${i}). Çalışma ğüşİıçö.\n\n- madde bir\n- madde iki\n\n| a | b |\n|---|---|\n| ${i} | ${i * 2} |\n\n\`\`\`js\nconst x${i} = ${i};\n\`\`\`\n\n`;
  const parts = ['# Büyük Belge\n\n'];
  let size = 0;
  for (let i = 1; size < 5_100_000; i++) { const s = section(i); parts.push(s); size += Buffer.byteLength(s); }
  const text = parts.join('');
  fs.writeFileSync(file, text);
  // ~1 MB: the size of a very long real-world README or changelog.
  fs.writeFileSync(medium, text.slice(0, text.indexOf('## Bölüm 4000')));
}
