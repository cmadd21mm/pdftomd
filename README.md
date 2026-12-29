# PDFtoMD

[Convert a PDF in the browser](https://cmadd21mm.github.io/pdftomd/) or [use the offline file](https://github.com/cmadd21mm/pdftomd/releases/latest/download/PDFtoMD.html). The converter reads a PDF’s text layer locally. Scanned pages need OCR first.

## When to keep a hyphen

A line ending in `well-` followed by `known` should usually produce `well-known`. A split like `Parti-` and `cles` should produce `Particles`. Both look the same to a line reader.

Leave **Reflow wrapped lines** on to keep compounds intact. Enable **Remove hyphens at line breaks** for a document that splits words frequently. For verse and code, turn reflow off.

![PDFtoMD conversion controls and editable page with source markers](preview.png)

Choose the first and last page, inclusive. Keep page markers to trace a passage back to its source. The editor asks before replacing manual changes when you change settings or open another PDF. Save a copy before leaving the page.

[PDF.js](https://github.com/mozilla/pdf.js) supplies text in document order. The converter uses relative type sizes for headings and line spacing for paragraphs.

Use a modern browser with a selectable-text PDF up to 25 MiB and 300 pages. Image scans require separate OCR. Multi-column reading order, formulae, unusual fonts, hyphenation and tables need review. Password-protected files must be unlocked first. Imported Markdown may include links or raw HTML. Review it before rendering in another application.

## Local build

With Node.js 24+ in the cloned repository, run `npm ci`, `npm test` and `npm run build`. Open `dist/PDFtoMD.html`. The root `index.html` is a template.
