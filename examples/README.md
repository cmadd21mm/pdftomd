# Ten small PDFs to try

Open each PDF in [PDFtoMD](https://cmadd21mm.github.io/pdftomd/) with the default settings, then apply the change in the middle column. Settings persist between files in the same tab. Use GitHub’s Code view on a Markdown file to see the page comments, spacing and line breaks.

| Source PDF | Change from defaults | Expected Markdown |
| --- | --- | --- |
| [Boat repairs](invoice.pdf) | Convert aligned rows to Markdown tables | [Right-aligned amounts stay with their labels](invoice.md) |
| [Radio labels](labels.pdf) | Convert aligned rows to Markdown tables | [Literal pipes stay inside cells](labels.md) |
| [Dock log](running.pdf) | Hide repeated headers and footers | [Two pages without running numbers](running.md) |
| [Low water](verse.pdf) | Turn off line reflow | [Three lines of verse](verse.md) |
| [Before casting off](steps.pdf) | None | [Numbered list](steps.md) |
| [Safety check](compound.pdf) | None | [Compound keeps its hyphen](compound.md) |
| [At the microscope](split.pdf) | Remove hyphens at line breaks | [Split word rejoins](split.md) |
| [Pier closure](paragraphs.pdf) | None | [Two distinct paragraphs](paragraphs.md) |
| [Night watch](log.pdf) | None | [Times stay on separate lines](log.md) |
| [Field notes](../field-notes.pdf) | None | [Two columns followed by a table page](../expected.md) |

The examples are fictional. Night watch has aligned rows without a header. Turning on table conversion there would put the first observation in the header. Leave it off for that layout.

Run `npm test` to extract these documents again and compare the Markdown byte for byte.
