import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

const UNSUPPORTED_COLOR_RE = /(?:ok)?lab\([^)]+\)|oklch\([^)]+\)|color\([^)]+\)/gi;

const COLOR_PROPS = [
  "color",
  "backgroundColor",
  "borderTopColor",
  "borderRightColor",
  "borderBottomColor",
  "borderLeftColor",
  "outlineColor",
  "textDecorationColor",
  "fill",
  "stroke",
  "boxShadow",
  "backgroundImage",
];

function createColorNormalizer() {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const cache = new Map();

  return (cssColor) => {
    if (!ctx) return "rgb(0, 0, 0)";
    if (cache.has(cssColor)) return cache.get(cssColor);

    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000000";
    ctx.fillStyle = cssColor;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    const rgba =
      a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
    cache.set(cssColor, rgba);
    return rgba;
  };
}

/**
 * Captures a DOM element to a canvas while normalizing Tailwind v4 lab()/oklch()
 * computed colors into standard rgb()/rgba() so html2canvas never throws.
 */
export async function captureElementToCanvas(element, options = {}) {
  const normalizeColor = createColorNormalizer();

  return html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#ffffff",
    ...options,
    onclone: (clonedDoc, clonedEl) => {
      const view = clonedDoc.defaultView || window;
      const nodes = [
        clonedDoc.documentElement,
        clonedDoc.body,
        ...clonedDoc.querySelectorAll("*"),
      ].filter(Boolean);

      for (const node of nodes) {
        const computed = view.getComputedStyle(node);
        for (const prop of COLOR_PROPS) {
          const val = computed[prop];
          if (!val || !UNSUPPORTED_COLOR_RE.test(val)) continue;
          UNSUPPORTED_COLOR_RE.lastIndex = 0;
          node.style[prop] = val.replace(UNSUPPORTED_COLOR_RE, (match) =>
            normalizeColor(match)
          );
        }
      }

      if (typeof options.onclone === "function") {
        options.onclone(clonedDoc, clonedEl);
      }
    },
  });
}

/**
 * Exports a DOM element to a single-page A4 portrait PDF.
 */
export async function downloadElementAsPdf(element, fileName, options = {}) {
  const canvas = await captureElementToCanvas(element, options);
  const pdf = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const imgWidth = pageWidth - 40;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  pdf.addImage(canvas.toDataURL("image/png"), "PNG", 20, 20, imgWidth, imgHeight);
  pdf.save(fileName);
}
