export function convert(
  pages,
  { from, to, heading, join, breaks, hyphens = true, rawPages = new Set() },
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
  return (
    pages
      .slice(from - 1, to)
      .map((lines, i) => {
        let out = breaks ? "<!-- Page " + (from + i) + " -->\n\n" : "";
        let prev;
        for (const line of lines) {
          const s = line.text.trim().replace(/^[•◦▪]\s*/, "- ");
          const level =
            heading && s.length < 130
              ? line.height >= body * 1.65
                ? "# "
                : line.height >= body * 1.24
                  ? "## "
                  : ""
              : "";
          const bullet = /^(?:-|\d+\.)\s/.test(s);
          const gap = prev && Math.abs(prev.y - line.y);
          if (prev) {
            if (level || prev.level || gap > body * 1.6) out += "\n\n";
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
