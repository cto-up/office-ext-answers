/** What the editor gives (p, br, strong, em, ul, ol, li and a) as Markdown,
 * which is what a page of a notebook is made from. */
export function markdownOf(html: string): string {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  return blocks(body).join("\n\n").trim();
}

const isList = (n: Node): n is HTMLElement =>
  n.nodeName === "UL" || n.nodeName === "OL";

function blocks(at: Node): string[] {
  const out: string[] = [];
  let loose = "";
  const end = () => {
    if (loose.trim()) out.push(safeStarts(loose.trim()));
    loose = "";
  };
  for (const n of at.childNodes) {
    if (n.nodeName === "P" || isList(n)) end();
    if (n.nodeName === "P") {
      loose = inline(n);
      end();
    } else if (isList(n)) out.push(list(n));
    else loose += inlineOf(n);
  }
  end();
  return out;
}

const list = (el: HTMLElement): string =>
  [...el.children]
    .map((li, i) => {
      const mark = el.nodeName === "OL" ? `${i + 1}. ` : "- ";
      const inside = blocks(li).join("\n");
      return mark + inside.replaceAll("\n", "\n" + " ".repeat(mark.length));
    })
    .join("\n");

const inline = (at: Node): string => [...at.childNodes].map(inlineOf).join("");

function inlineOf(n: Node): string {
  if (n.nodeType === Node.TEXT_NODE) return safe(n.textContent ?? "");
  const text = inline(n);
  switch (n.nodeName) {
    case "BR":
      return "  \n";
    case "STRONG":
      return marked(text, "**");
    case "EM":
      return marked(text, "*");
    case "A":
      return `[${text}](${(n as HTMLElement)
        .getAttribute("href")!
        .replace(/[\s()<>]/g, encodeURIComponent)
        .replaceAll("(", "%28")
        .replaceAll(")", "%29")})`;
    default:
      return text;
  }
}

/** A mark holds only against a word: the spaces go outside. */
function marked(text: string, mark: string): string {
  const [, before, words, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(text)!;
  return words ? before + mark + words + mark + after : text;
}

/** What people type is text, never a mark. A person reads it in Office's
 * dialog too, so only what would change it is escaped. */
const safe = (text: string) =>
  text
    .replace(/[\\`*[\]<]/g, "\\$&")
    .replace(/(^|[^\p{L}\p{N}])_|_(?![\p{L}\p{N}])/gu, (m) =>
      m.replace("_", "\\_"),
    );
const safeStarts = (text: string) =>
  text.replace(
    /^(\s*)(?:([#>+-])|(\d+)([.)]))(?=\s|#|$)/gm,
    (_, space, mark, n, dot) =>
      mark ? `${space}\\${mark}` : `${space}${n}\\${dot}`,
  );
