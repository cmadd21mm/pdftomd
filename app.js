import { $, note, copy, save, fileInput } from "./ui.js";
import { extract } from "./pdf.js";
import { convert } from "./core.js";
let pages = [
  [
    "Field notes",
    "Observations from the tidal pools",
    "• Watch the waterline",
    "• Record temperature every hour",
  ],
  [
    "On the shoreline",
    "The afternoon survey revealed several",
    "small colonies along the northern wall.",
  ],
].map((page) =>
  page.map((text, i) => ({ text, height: i ? 11 : 20, y: 500 - i * 16 })),
);
let name = "field-notes";
function stats() {
  $("stats").textContent =
    $("md").value.length.toLocaleString() + " characters";
  $("save").disabled = $("copy").disabled = !$("md").value.trim();
}
const controls = ["from", "to", "heading", "join", "breaks", "hyphens"].map(
  (id) => $(id),
);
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
fileInput(async (file) => {
  if (!confirmReplace()) return;
  const id = ++revision;
  generated = "";
  for (const el of [...controls, $("md")]) el.disabled = true;
  $("md").value = "";
  stats();
  $("name").textContent = "Loading…";
  pages = [];
  try {
    let result = await extract(file, (msg) => {
      if (id === revision) note(msg);
    });
    if (id !== revision) return;
    pages = result;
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
});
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
render();
