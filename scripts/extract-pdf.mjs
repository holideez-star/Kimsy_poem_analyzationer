import { readFileSync, writeFileSync, copyFileSync, existsSync } from "fs";
import { PDFParse } from "pdf-parse";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, "../data");

const JOBS = [
  {
    src: join(dataDir, "Kim_Sooyoung_104_Poems_FullText.pdf"),
    out: join(dataDir, "poems_104.txt"),
    fallback: "c:/Users/User/Downloads/Kim_Sooyoung_104_Poems_FullText.pdf",
  },
  {
    src: join(dataDir, "Kim_Sooyoung_51_Poems_FullText.pdf"),
    out: join(dataDir, "poems_51.txt"),
    fallback: "c:/Users/User/Downloads/Kim_Sooyoung_51_Poems_FullText.pdf",
  },
];

async function extractOne(job) {
  let pdfPath = job.src;
  if (!existsSync(pdfPath) && job.fallback && existsSync(job.fallback)) {
    copyFileSync(job.fallback, pdfPath);
    pdfPath = job.src;
  }
  if (!existsSync(pdfPath)) {
    console.warn("skip missing:", pdfPath);
    return;
  }
  const buf = readFileSync(pdfPath);
  const parser = new PDFParse({ data: buf });
  const result = await parser.getText();
  writeFileSync(job.out, result.text.trim() + "\n", "utf8");
  console.log("extracted", job.out.split(/[/\\]/).pop(), "chars:", result.text.length);
}

for (const job of JOBS) {
  await extractOne(job);
}
