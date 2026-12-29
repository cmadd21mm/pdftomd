export function tableRuns(lines) {
  const runs = [];
  for (let i = 0; i < lines.length; i++) {
    const first = lines[i].cells;
    if (!first || first.length < 2 || first.length > 16) continue;
    // A column may be left or right aligned, but it must keep the same
    // edge throughout the run. Mixing edges can turn prose into a table.
    const edges = first.map(() => ({ left: true, right: true }));
    let j = i + 1;
    while (j < lines.length) {
      const next = lines[j].cells;
      if (
        next?.length !== first.length ||
        Math.abs(lines[j].y - lines[j - 1].y) > lines[i].height * 2.5 ||
        !next.every((cell, k) => {
          const edge = edges[k];
          edge.left &&= Math.abs(cell.x - first[k].x) < 5;
          edge.right &&= Math.abs(cell.end - first[k].end) < 5;
          return edge.left || edge.right;
        })
      )
        break;
      j++;
    }
    if (j - i >= 3) {
      runs.push([i, j]);
      i = j - 1;
    }
  }
  return runs;
}
function layout(lines, markdown) {
  if (!markdown) return lines;
  const out = [];
  let start = 0;
  for (const [i, end] of tableRuns(lines)) {
    for (let n = start; n < i; n++) out.push(lines[n]);
    const rows = lines
      .slice(i, end)
      .map(
        (l) =>
          "| " +
          l.cells.map((c) => c.text.replaceAll("|", "\\|")).join(" | ") +
          " |",
      );
    rows.splice(
      1,
      0,
      "| " + lines[i].cells.map(() => "---").join(" | ") + " |",
    );
    out.push({ ...lines[i], table: true, text: rows.join("\n") });
    start = end;
  }
  return out.concat(lines.slice(start));
}
const edgeKey = (s) => s.replace(/\d+/g, "#").trim();
export function convert(
  pages,
  {
    from,
    to,
    heading,
    join,
    breaks,
    hyphens = true,
    rawPages = new Set(),
    tables = false,
    trimEdges = false,
  },
) {
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 1 ||
    from > to ||
    to > pages.length
  )
    throw Error("Choose a valid page range.");
  const sizes = pages
    .flat()
    .map((l) => l.height)
    .sort((a, b) => a - b);
  const body = sizes[Math.floor((sizes.length - 1) * 0.5)] || 10;
  const repeat = (index) =>
    trimEdges &&
    pages.length > 1 &&
    pages[0].at(index) &&
    pages.every(
      (p) =>
        p.at(index) &&
        edgeKey(p.at(index).text) === edgeKey(pages[0].at(index).text),
    );
  const header = repeat(0),
    footer = repeat(-1);
  return (
    pages
      .slice(from - 1, to)
      .map((lines, i) => {
        let out = breaks ? "<!-- Page " + (from + i) + " -->\n\n" : "";
        let prev;
        const input = lines.filter(
          (_, k) => !(header && k === 0) && !(footer && k === lines.length - 1),
        );
        for (const line of layout(input, tables)) {
          const s = line.text.trim().replace(/^[•◦▪]\s*/, "- ");
          const level =
            !line.table && heading && s.length < 130
              ? line.height >= body * 1.65
                ? "# "
                : line.height >= body * 1.24
                  ? "## "
                  : ""
              : "";
          const bullet = /^(?:-|\d+\.)\s/.test(s);
          const gap = prev && Math.abs(prev.y - line.y);
          if (prev) {
            if (
              line.table ||
              prev.table ||
              level ||
              prev.level ||
              gap > body * 1.6
            )
              out += "\n\n";
            else if (!join || rawPages.has(from + i) || bullet) out += "\n";
            else if (/[\p{L}]-$/u.test(out) && /^\p{Ll}/u.test(s))
              out = hyphens ? out.slice(0, -1) : out;
            else out += " ";
          }
          out += level + s;
          prev = { ...line, level };
        }
        return out.trim();
      })
      .join("\n\n") + "\n"
  );
}
