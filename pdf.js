import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import worker from "./node_modules/pdfjs-dist/build/pdf.worker.min.mjs";
GlobalWorkerOptions.workerSrc = URL.createObjectURL(
  new Blob([worker], { type: "text/javascript" }),
);

import { readPages } from "./extract.js";
export const extract = (file, progress) =>
  readPages(file, progress, getDocument);
export async function preview(file, n) {
  const task = getDocument({
    data: await file.arrayBuffer(),
    useWorkerFetch: false,
    isEvalSupported: false,
    useSystemFonts: true,
  });
  try {
    const page = await (await task.promise).getPage(n);
    const bounds = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({
      scale: Math.min(1100 / bounds.width, 1500 / bounds.height),
    });
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    await page.render({ canvas, viewport }).promise;
    canvas.setAttribute("aria-label", "Original PDF page " + n);
    return canvas;
  } finally {
    await task.destroy();
  }
}
