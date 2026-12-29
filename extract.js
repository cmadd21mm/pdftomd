export async function readPages(file, progress, getDocument) {
  const task = getDocument({
    data: await file.arrayBuffer(),
    isEvalSupported: false,
    useWorkerFetch: false,
    useSystemFonts: true,
    disableFontFace: true,
  });
  try {
    const doc = await task.promise;
    if (doc.numPages > 300)
      throw Error("Split the document into sections of 300 pages or fewer.");
    let pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      progress("Reading page " + i + " of " + doc.numPages + "…");
      const page = await doc.getPage(i);
      const { items } = await page.getTextContent();
      let lines = [],
        line;
      for (const part of items) {
        if (!part.str) continue;
        const [, , , , x, y] = part.transform;
        const height = Math.abs(part.height) || 10;
        if (!line || Math.abs(line.y - y) > Math.max(height * 0.4, 2)) {
          line = { text: "", y, height, end: x, cells: [] };
          lines.push(line);
        }
        if (part.str.trim()) {
          const last = line.cells.at(-1);
          if (!last || x - last.end > height * 1.5)
            line.cells.push({ x, end: x + part.width, text: part.str.trim() });
          else {
            last.text +=
              (x - last.end > height * 0.15 ? " " : "") + part.str.trim();
            last.end = x + part.width;
          }
        }
        if (x - line.end > height * 0.15 && !line.text.endsWith(" "))
          line.text += " ";
        line.text += part.str;
        line.end = x + part.width;
        if (part.hasEOL) line = null;
      }
      pages.push(lines.filter((l) => l.text.trim()));
      page.cleanup();
    }
    if (!pages.some((p) => p.length))
      throw Error("No selectable text found. Run OCR first.");
    return pages;
  } finally {
    await task.destroy();
  }
}
