import { $, note, copy, save, fileInput } from "./ui.js";
import { extract } from "./pdf.js";
import { convert, tableRuns } from "./core.js";
import sample from "./field-notes.pdf";
import { preview } from "./pdf.js";
let pages = [],
  rawPages = new Set(),
  source,
  paint = 0;
const demo = new File([sample], "field-notes.pdf", { type: "application/pdf" });
$("sample").onclick = () => save(demo, demo.name);
async function draw() {
  const id = ++paint,
    number = Number($("page").value);
  $("raw").checked = rawPages.has(number);
  $("detected").textContent = tableRuns(pages[number - 1]).length
    ? "Aligned rows detected. Line breaks start on for this page."
    : "Keep line breaks for tables and verse.";
  $("sheet").textContent = "Rendering…";
  try {
    const canvas = await preview(source, number);
    if (id === paint) $("sheet").replaceChildren(canvas);
  } catch {
    if (id === paint)
      $("sheet").textContent = "Preview unavailable. Check the original PDF.";
  }
}
$("page").onchange = draw;
$("raw").onchange = () => {
  const n = Number($("page").value);
  if (!confirmReplace()) {
    $("raw").checked = rawPages.has(n);
    return;
  }
  if ($("raw").checked) rawPages.add(n);
  else rawPages.delete(n);
  render();
};
let name = "field-notes";
function stats() {
  $("stats").textContent =
    $("md").value.length.toLocaleString() + " characters";
  $("save").disabled = $("copy").disabled = !$("md").value.trim();
}
const controls = [
  "from",
  "to",
  "heading",
  "join",
  "breaks",
  "hyphens",
  "tables",
  "edges",
].map((id) => $(id));
const state = () =>
  controls.map((el) => (el.type === "checkbox" ? el.checked : el.value));
let generated = "",
  settings;
function confirmReplace() {
  return (
    $("md").value === generated ||
    window.confirm("Discard your Markdown edits and replace the text?")
  );
}
function render() {
  const empty = pages.filter((p) => !p.length).length;
  $("pages").textContent = pages.length + " pages";
  note(empty ? empty + " pages have no selectable text." : "");
  try {
    $("md").value = convert(pages, {
      from: $("from").valueAsNumber,
      to: $("to").valueAsNumber,
      join: $("join").checked,
      heading: $("heading").checked,
      breaks: $("breaks").checked,
      hyphens: $("hyphens").checked,
      rawPages,
      tables: $("tables").checked,
      trimEdges: $("edges").checked,
    });
  } catch (e) {
    $("md").value = "";
    note(e.message);
  }
  generated = $("md").value;
  settings = state();
  stats();
}
let revision = 0;
async function openPDF(file) {
  if (file.size > 25 * 1024 ** 2) return note("Choose a file under 25 MB.");
  if (!confirmReplace()) return;
  const id = ++revision;
  generated = "";
  for (const el of [...controls, $("md")]) el.disabled = true;
  $("md").value = "";
  stats();
  $("name").textContent = "Loading…";
  pages = [];
  paint++;
  $("sheet").replaceChildren();
  $("reader").hidden = true;
  $("pages").textContent = "";
  try {
    let result = await extract(file, (msg) => {
      if (id === revision) note(msg);
    });
    if (id !== revision) return;
    pages = result;
    source = file;
    rawPages = new Set(
      pages.flatMap((lines, i) => (tableRuns(lines).length ? [i + 1] : [])),
    );
    $("page").replaceChildren(
      ...pages.map((_, i) => new Option("Page " + (i + 1), i + 1)),
    );
    $("reader").hidden = false;
    draw();
    name = file.name.replace(/\.pdf$/i, "");
    $("name").textContent = file.name;
    $("from").value = 1;
    $("to").value = pages.length;
    render();
  } catch (e) {
    if (id === revision) {
      $("name").textContent = "Choose another PDF";
      note(e.message);
    }
  } finally {
    if (id === revision)
      for (const el of [...controls, $("md")]) el.disabled = false;
  }
}
fileInput(openPDF);
$("choose").onclick = () => $("file").click();
for (const el of controls)
  el.onchange = () => {
    if (confirmReplace()) render();
    else
      controls.forEach((control, i) => {
        control[control.type === "checkbox" ? "checked" : "value"] =
          settings[i];
      });
  };
$("md").oninput = stats;
$("save").onclick = () => save($("md").value, name + ".md");
$("copy").onclick = () => copy($("md").value);
openPDF(demo);
