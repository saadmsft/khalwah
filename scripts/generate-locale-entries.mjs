import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve(import.meta.dirname, "../dist");
const indexPath = path.join(distDir, "index.html");
const html = fs.readFileSync(indexPath, "utf8");

// Rewrite ./assets/, ./art/, and ./manifest.webmanifest to ../ for /ar/ and /ur/ subdirectories
const subDirHtml = html
  .replace(/(src|href)="\.\/assets\//g, '$1="../assets/')
  .replace(/(src|href)="\.\/art\//g, '$1="../art/')
  .replace('href="./manifest.webmanifest"', 'href="../manifest.webmanifest"');

const arHtml = subDirHtml
  .replace(
    '<html lang="en" data-theme="khanqah">',
    '<html lang="ar" dir="rtl" data-theme="khanqah" data-default-lang="ar" data-asset-prefix="../">'
  )
  .replace(
    /<title>[\s\S]*?<\/title>/,
    "<title>خلوة — الذِكر الصوفي، التنفّس، المقامات وبيت الحكمة</title>"
  );

const urHtml = subDirHtml
  .replace(
    '<html lang="en" data-theme="khanqah">',
    '<html lang="ur" dir="rtl" data-theme="khanqah" data-default-lang="ur" data-asset-prefix="../">'
  )
  .replace(
    /<title>[\s\S]*?<\/title>/,
    "<title>خلوة — صوفی ذکر، پاسِ انفاس، مقامات اور بیت الحکمت</title>"
  );

fs.mkdirSync(path.join(distDir, "ar"), { recursive: true });
fs.mkdirSync(path.join(distDir, "ur"), { recursive: true });

fs.writeFileSync(path.join(distDir, "ar", "index.html"), arHtml, "utf8");
fs.writeFileSync(path.join(distDir, "ur", "index.html"), urHtml, "utf8");
fs.writeFileSync(path.join(distDir, "404.html"), html, "utf8");
fs.writeFileSync(path.join(distDir, ".nojekyll"), "", "utf8");

console.log("Generated dist/ar/index.html, dist/ur/index.html, dist/404.html, and dist/.nojekyll");
