import { readFileSync, writeFileSync } from "fs";
import { PDFParse } from "pdf-parse";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pdfPath = join(__dirname, "../data/Kim_Sooyoung_51_Poems_FullText.pdf");
const outPath = join(__dirname, "../data/poems_51.txt");

const buf = readFileSync(pdfPath);
const parser = new PDFParse({ data: buf });
const result = await parser.getText();
writeFileSync(outPath, result.text.trim() + "\n", "utf8");
console.log("extracted", outPath, "chars:", result.text.length);
