/**
 * Converts any CSS color (including oklch/oklab from Tailwind v4) to a standard
 * hex/rgba string that html2canvas@1.4.1 can parse.
 */
function normalizeCssColor(color: string, ctx: CanvasRenderingContext2D | null): string {
  if (!color || (!color.includes("oklch") && !color.includes("oklab"))) {
    return color;
  }
  if (!ctx) return "#0f172a";
  ctx.fillStyle = "#000000";
  ctx.fillStyle = color;
  return ctx.fillStyle || "#0f172a";
}

function inlineSafeColors(origRoot: Element, clonedRoot: Element) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const origNodes = [origRoot, ...Array.from(origRoot.querySelectorAll("*"))];
  const clonedNodes = [clonedRoot, ...Array.from(clonedRoot.querySelectorAll("*"))];

  for (let i = 0; i < origNodes.length && i < clonedNodes.length; i++) {
    const origEl = origNodes[i];
    const clonedEl = clonedNodes[i] as HTMLElement;
    if (!clonedEl?.style) continue;

    const cs = window.getComputedStyle(origEl);
    clonedEl.style.color = normalizeCssColor(cs.color, ctx);
    clonedEl.style.backgroundColor = normalizeCssColor(cs.backgroundColor, ctx);
    clonedEl.style.borderColor = normalizeCssColor(cs.borderColor, ctx);
    if (cs.backgroundImage && cs.backgroundImage.includes("oklch")) {
      clonedEl.style.backgroundImage = "none";
      clonedEl.style.backgroundColor = "#93c5fd";
    }
  }
}

export interface DownloadTimelinePdfOptions {
  containerEl: HTMLElement | null;
  complaintId?: string;
  title?: string;
}

/**
 * Exports a rendered ComplaintTimeline container to an A4 PDF using html2canvas + jsPDF.
 */
export async function downloadTimelinePdf({
  containerEl,
  complaintId = "complaint",
  title = "Complaint Timeline",
}: DownloadTimelinePdfOptions) {
  if (!containerEl) return;

  const html2canvas = (await import("html2canvas")).default;
  const { jsPDF } = await import("jspdf");

  const doc = new jsPDF("p", "mm", "a4");
  const margin = 12;
  const pageWidth = 210;
  const pageHeight = 297;
  const usableWidth = pageWidth - margin * 2;
  const maxY = pageHeight - margin;

  // Header
  doc.setFontSize(14);
  doc.setTextColor(30, 58, 95);
  doc.text("Bihar Sahyog Helpline Portal", margin, margin + 4);

  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(`${title} - ${complaintId}`, margin, margin + 11);

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Generated: ${new Date().toLocaleString("en-IN")}`,
    margin,
    margin + 16,
  );

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, margin + 19, pageWidth - margin, margin + 19);

  let currentY = margin + 24;

  const timelineRoot = (containerEl.firstElementChild as HTMLElement) || containerEl;
  const rawChildren = Array.from(timelineRoot.children || []) as HTMLElement[];
  const eventItems = rawChildren.filter(
    (el) => !el.classList.contains("w-0.5"),
  );
  const targets = eventItems.length > 0 ? eventItems : [timelineRoot];

  for (let i = 0; i < targets.length; i++) {
    const item = targets[i];
    const canvas = await html2canvas(item, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      onclone: (clonedDoc, clonedEl) => {
        clonedDoc.documentElement.classList.remove("dark");
        inlineSafeColors(item, clonedEl);
      },
    });

    const imgData = canvas.toDataURL("image/png");
    const itemHeight = (canvas.height * usableWidth) / canvas.width;

    if (currentY + itemHeight > maxY && currentY > margin + 24) {
      doc.addPage();
      currentY = margin;
    }

    doc.addImage(
      imgData,
      "PNG",
      margin,
      currentY,
      usableWidth,
      itemHeight,
      "",
      "FAST",
    );
    currentY += itemHeight + 3;
  }

  const safeId = String(complaintId || "complaint").replace(/[^a-zA-Z0-9_-]/g, "_");
  const dateStr = new Date().toISOString().slice(0, 10);
  doc.save(`Complaint_Timeline_${safeId}_${dateStr}.pdf`);
}
