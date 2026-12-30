// Turns README.fa.md into the Persian page of the site. It knows only the Markdown that the file uses.
const escape = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const inline = (text: string): string =>
  text
    .split(/(`[^`]+`)/)
    .map((part, i) =>
      i % 2
        ? '<code dir="ltr">' + escape(part.slice(1, -1)) + "</code>"
        : escape(part)
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
            .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"),
    )
    .join("")
    // Bold text may have code inside it.
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");

export function guide(markdown: string, css: string) {
  // A heading takes its address from the <a name> above it, so both languages have the same addresses.
  const titles: [string, string][] = [];
  let name = "";
  const blocks = markdown
    .replace(/^<\/?div.*>$/gm, "")
    .split(/(^```[\s\S]*?^```$)/m)
    .flatMap((part, i) => (i % 2 ? [part] : part.split(/\n{2,}/)))
    .map((part) => part.trim())
    .filter(Boolean);
  const [title, lead, , ...rest] = blocks;
  const body = rest
    .map((block) => {
      if (block.startsWith("```"))
        return '<pre dir="ltr" tabindex="0"><code>' + escape(block.split("\n").slice(1, -1).join("\n")) + "</code></pre>";
      const anchor = block.match(/^<a name="([a-z]+)"><\/a>$/);
      if (anchor) {
        name = anchor[1]!;
        return "";
      }
      const id = name && ` id="${name}"`;
      if (block.startsWith("### ")) {
        name = "";
        return `<h3${id}>` + inline(block.slice(4)) + "</h3>";
      }
      if (block.startsWith("## ")) {
        titles.push([name, block.slice(3)]);
        name = "";
        return `<h2${id}>` + inline(block.slice(3)) + "</h2>";
      }
      if (block.startsWith("| ")) {
        const [head, , ...rows] = block.split("\n").map((row) => row.split("|").slice(1, -1).map((cell) => inline(cell.trim())));
        return (
          "<table><thead><tr>" + head!.map((cell) => "<th>" + cell + "</th>").join("") + "</tr></thead><tbody>" +
          rows.map((row) => "<tr>" + row.map((cell) => "<td>" + cell + "</td>").join("") + "</tr>").join("") +
          "</tbody></table>"
        );
      }
      if (block.startsWith("- "))
        return "<ul>" + block.split("\n").map((item) => "<li>" + inline(item.slice(2)) + "</li>").join("") + "</ul>";
      return "<p>" + inline(block) + "</p>";
    })
    .join("\n");
  const url = "https://spirket.github.io/datewheel/";
  const summary = lead!.replace(/ \[English\].*$/, "");
  return `<!doctype html>
<html lang="fa" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>مستندات Datewheel: انتخاب تاریخ شمسی و میلادی در React و Vue | اسپرکت</title>
<meta name="description" content="${escape(summary)}">
<link rel="canonical" href="${url}fa/">
<link rel="alternate" hreflang="en" href="${url}"><link rel="alternate" hreflang="fa" href="${url}fa/"><link rel="alternate" hreflang="x-default" href="${url}">
<meta property="og:title" content="${escape(title!.slice(2))}"><meta property="og:description" content="${escape(summary)}">
<meta property="og:image" content="https://spirket.github.io/package-media/datewheel.png">
<meta name="theme-color" content="#fcfaf1">
<script src="https://spirket.github.io/assets/packages-menu.js" defer></script>
<style>${css}</style></head>
<body><header class="wrap"><div class="names"><a class="spirket" href="https://spirket.github.io/fa/">اسپرکت</a><a class="brand" href="../">Datewheel</a></div>
<nav><a href="../#play">آزمایشگاه</a><a href="#install">نصب</a><a href="https://www.npmjs.com/package/@spirket/datewheel">npm</a><a href="https://github.com/spirket/datewheel">GitHub</a><spirket-packages lang="fa" current="datewheel"><a href="https://spirket.github.io/fa/packages/">پکیج‌ها</a></spirket-packages><a href="../" lang="en" hreflang="en">English</a></nav></header>
<main class="wrap manual"><h1>${escape(title!.slice(2))}</h1><p>${inline(summary)}</p>
<div class="docs"><aside>${titles.map(([to, title]) => `<a href="#${to}">${inline(title)}</a>`).join("")}</aside><div class="guide">
${body}
</div></div></main></body></html>
`;
}
