// The pages of the guide. English comes from site/guide.html and Persian from README.fa.md.
// Each article there, and each heading with a name here, is one page with the same address in both languages.
const url = "https://spirket.github.io/datewheel/";
export const groups = [
  { en: "Get started", fa: "شروع", names: ["install", "modes"] },
  { en: "Usage", fa: "استفاده", names: ["views", "shortcuts", "forms", "zones", "customization", "style"] },
  { en: "Reference", fa: "مرجع", names: ["api", "conversion", "lite", "spinner"] },
];
const names = groups.flatMap((group) => group.names);
export type Page = { title: string; html: string };
type Pages = Map<string, Page>;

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

export function english(source: string): Pages {
  return new Map(
    [...source.matchAll(/<article id="(\w+)" title="([^"]+)">([\s\S]*?)<\/article>/g)].map(([, name, title, html]) => [
      name!,
      { title: title!, html: html!.trim() },
    ]),
  );
}

// It knows only the Markdown that README.fa.md uses.
export function persian(markdown: string): Pages {
  const pages: Pages = new Map();
  let page: Page | undefined;
  let name = "";
  const blocks = markdown
    .replace(/^<\/?div.*>$/gm, "")
    .split(/(^```[\s\S]*?^```$)/m)
    .flatMap((part, i) => (i % 2 ? [part] : part.split(/\n{2,}/)))
    .map((part) => part.trim())
    .filter(Boolean);
  for (const block of blocks) {
    const anchor = block.match(/^<a name="([a-z]+)"><\/a>$/);
    if (anchor) {
      name = anchor[1]!;
      continue;
    }
    const heading = block.match(/^##+ (.+)$/);
    if (heading && name) {
      page = { title: heading[1]!, html: "" };
      pages.set(name, page);
      name = "";
    } else if (page) page.html += convert(block, heading?.[1]) + "\n";
  }
  // This part is for people who change the package.
  pages.delete("development");
  return pages;
}
function convert(block: string, heading?: string) {
  if (block.startsWith("```"))
    return '<pre dir="ltr" tabindex="0"><code>' + escape(block.split("\n").slice(1, -1).join("\n")) + "</code></pre>";
  if (heading) return "<h2>" + inline(heading) + "</h2>";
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
}

const text = {
  en: { spirket: "Spirket", home: "", play: "Playground", docs: "Docs", packages: "Packages", other: "فارسی", next: "→", site: "Datewheel for React and Vue" },
  fa: { spirket: "اسپرکت", home: "fa/", play: "آزمایشگاه", docs: "مستندات", packages: "پکیج‌ها", other: "English", next: "←", site: "Datewheel برای React و Vue" },
};
const plain = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
// A description ends with a whole sentence where one fits.
const describe = (html: string) => {
  const first = html.match(/<(?:p|li)>([\s\S]*?)<\/(?:p|li)>/);
  const all = plain(first?.[1] ?? "");
  if (all.length <= 160) return all;
  const end = all.slice(0, 160).search(/[.؟?](?!.*[.؟?] )\s/);
  return end > 40 ? all.slice(0, end + 1) : all.slice(0, all.lastIndexOf(" ", 157)) + "…";
};

// Every page of one language, by its path.
export function guide(lang: "en" | "fa", pages: Pages): Map<string, string> {
  const missing = names.filter((name) => !pages.has(name));
  const unknown = [...pages.keys()].filter((name) => !names.includes(name));
  if (missing.length || unknown.length)
    throw new Error(`The ${lang} guide has no page for: ${missing}. The list has no: ${unknown}`);
  const t = text[lang];
  const other = lang === "en" ? "fa" : "en";
  const up = lang === "en" ? "../" : "../../";
  return new Map(
    names.map((name, i) => {
      const { title, html } = pages.get(name)!;
      const body = html.replace(/href="#(\w+)"/g, (_, to: string) => {
        if (!names.includes(to)) throw new Error(name + " links to a page that isn't there: " + to);
        return `href="../${to}/"`;
      });
      const nav = groups
        .map(
          (group) =>
            `<b>${group[lang]}</b>` +
            group.names
              .map((to) => `<a href="../${to}/"${to === name ? ' aria-current="page"' : ""}>${lang === "fa" ? inline(pages.get(to)!.title) : pages.get(to)!.title}</a>`)
              .join(""),
        )
        .join("");
      const heading = lang === "fa" ? inline(title) : title;
      const next = names[i + 1];
      const description = lang === "fa" ? describe(html) : describe(html).replaceAll('"', "&quot;");
      return [
        t.home + name + "/",
        `<!doctype html>
<html lang="${lang}" dir="${lang === "fa" ? "rtl" : "ltr"}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${plain(heading)} | ${t.site}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}${t.home}${name}/">
<link rel="alternate" hreflang="en" href="${url}${name}/"><link rel="alternate" hreflang="fa" href="${url}fa/${name}/"><link rel="alternate" hreflang="x-default" href="${url}${name}/">
<meta property="og:title" content="${plain(heading)} | ${t.site}"><meta property="og:description" content="${description}">
<meta property="og:image" content="https://spirket.github.io/package-media/datewheel.png">
<meta name="theme-color" content="#fcfaf1">
<link rel="icon" href="${up}mark.svg">
<script src="https://spirket.github.io/assets/packages-menu.js" defer></script>
<link rel="stylesheet" href="${up}page.css"></head>
<body><header class="wrap"><div class="names"><a class="spirket" href="https://spirket.github.io/${t.home}">${t.spirket}</a><a class="brand" href="${up}"><img src="${up}mark.svg" width="32" height="32" alt="">Datewheel</a></div>
<nav><a href="${up}#play">${t.play}</a><a href="../install/">${t.docs}</a><a href="https://www.npmjs.com/package/@spirket/datewheel">npm</a><a href="https://github.com/spirket/datewheel">GitHub</a><spirket-packages lang="${lang}" current="datewheel"><a href="https://spirket.github.io/${t.home}packages/">${t.packages}</a></spirket-packages><a href="${up}${text[other].home}${name}/" lang="${other}" hreflang="${other}">${t.other}</a></nav></header>
<main class="wrap manual"><div class="docs"><aside><nav aria-label="${t.docs}">${nav}</nav></aside><div class="guide">
<h1>${heading}</h1>
${body}
<a class="next" href="${next ? `../${next}/` : up + "#play"}">${next ? (lang === "fa" ? inline(pages.get(next)!.title) : pages.get(next)!.title) : t.play} ${t.next}</a>
</div></div></main></body></html>
`,
      ];
    }),
  );
}

// The list of the pages on the home page.
export const directory = (pages: Pages) =>
  '<div class="directory">' +
  groups
    .map(
      (group) =>
        `<div><h3>${group.en}</h3>` + group.names.map((name) => `<a href="${name}/">${pages.get(name)!.title}</a>`).join("") + "</div>",
    )
    .join("") +
  "</div>";

// The Persian guide was one page. Its address, and the links to its sections, open the new pages.
export const moved = `<!doctype html>
<html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>${text.fa.site}</title>
<link rel="canonical" href="${url}fa/install/">
<script>
const old = location.hash.slice(1)
location.replace((${JSON.stringify(names)}.includes(old) ? old : 'install') + '/')
</script>
<noscript><meta http-equiv="refresh" content="0; url=install/"></noscript></head>
<body><a href="install/">مستندات فارسی Datewheel</a></body></html>
`;
export const sections = ["quickstart", ...names.filter((name) => name !== "install")];
