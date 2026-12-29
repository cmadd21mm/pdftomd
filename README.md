# PDFtoMD

[Convert a PDF in the browser](https://cmadd21mm.github.io/pdftomd/) or [use the offline file](https://github.com/cmadd21mm/pdftomd/releases/latest/download/PDFtoMD.html). The converter reads a PDF’s text layer locally. Scanned pages need OCR first.

[Compare ten source PDFs and their Markdown](examples/README.md), including an invoice with right-aligned amounts and a two-page log with repeating headers.

## Compare the two pages

The opening [field notes](field-notes.pdf) run through the PDF reader. The source selector changes the preview independently of the export range. Page one has two columns, page two has a temperature table and both repeat a running header. Compare the [expected Markdown](expected.md) with the PDF.

On page two, turn off **Keep line breaks on this page**. The three readings collapse into one paragraph. Switch it back on to preserve the rows. The sample and uploads use the same detector. Three consecutive rows with at least two columns aligned consistently along their left or right edges trigger line preservation on that page. Try **Convert aligned rows** to build a pipe table using the first row as the header. Turn it off for code, poetry or forms. Merged cells, centered headings and wrapped columns may defeat detection. **Hide repeated headers and footers** removes a matching first or last line across all pages, ignoring changes in digits. Check that no numbered content disappears.

## When to keep a hyphen

A line ending in `well-` followed by `known` should usually produce `well-known`. A split like `Parti-` and `cles` should produce `Particles`. Both look the same to a line reader.

Leave **Reflow wrapped lines** on to keep compounds intact. Enable **Remove hyphens at line breaks** for a document that splits words frequently. For verse and code, turn reflow off.

![PDFtoMD conversion controls and editable page with source markers](preview.png)

Choose the first and last page, inclusive. Keep page markers to trace a passage back to its source. The editor asks before replacing manual changes when you change settings or open another PDF. Save a copy before leaving the page.

[PDF.js](https://github.com/mozilla/pdf.js) supplies text in document order. The converter uses relative type sizes for headings and line spacing for paragraphs.

Use a modern browser with a selectable-text PDF up to 25 MiB and 300 pages. Image scans require separate OCR. Multi-column reading order, formulae, unusual fonts, hyphenation and tables need review. Password-protected files must be unlocked first. Imported Markdown may include links or raw HTML. Review it before rendering in another application.

## Local build

With Node.js 24+ in the cloned repository, run `npm ci`, `npm test` and `npm run build`. Open `dist/PDFtoMD.html`. The root `index.html` is a template.
