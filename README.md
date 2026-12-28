# PDFtoMD

Convert selectable PDF text to editable Markdown in the browser, entirely offline.

[**Download PDFtoMD.html**](https://github.com/cmadd21mm/pdftomd/releases/latest/download/PDFtoMD.html) · Open the file in a current desktop browser. No installation or sign-in required.

![PDFtoMD example](preview.png)

## Turn a report into notes

Drop a PDF, select the inclusive page range, and choose whether to infer headings, join wrapped lines and retain page markers. Edit the preview before copying or downloading the Markdown. Changing conversion settings rebuilds the preview and discards manual edits.

A large section title followed by two wrapped lines can become

```md
<!-- Page 4 -->

## Field observations

The afternoon survey revealed several small colonies.
```

[PDF.js](https://github.com/mozilla/pdf.js) extracts the text layer locally. Relative font heights suggest headings, line spacing suggests paragraphs, and common bullet characters become Markdown list markers. Disable reflow to preserve individual lines in poetry or source code.

### Known limits

Use a modern browser with a selectable-text PDF up to 25 MiB and 300 pages. Image scans require separate OCR. Multi-column reading order, formulae, unusual fonts, hyphenation and tables need review. Password-protected files must be unlocked first. Imported Markdown may include links or raw HTML. Review it before rendering in another application.

## Build from source

Use Node.js 24 or later and npm.

```sh
git clone https://github.com/cmadd21mm/pdftomd.git
cd pdftomd
npm ci
npm test
npm run build
```

Open `dist/PDFtoMD.html`. The root `index.html` is the build template. All runtime code and styles are included in the generated file.

## Contributing

Bug reports are welcome. Include the browser and version, steps to reproduce and a small synthetic example. Keep credentials and personal data out of issues. Include a regression test with behavior changes.

[MIT license](LICENSE)
