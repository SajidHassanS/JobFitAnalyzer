// ---------------------------------------------------------------------------
// lib/utils/download-report.ts — Direct JSON Download Utility
// ---------------------------------------------------------------------------

/**
 * Downloads report or data payload as a formatted PDF file using html2pdf.
 */
export async function downloadReport(
  analysisId: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any,
  filename?: string,
  elementId?: string,
): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    // Dynamically import html2pdf to avoid SSR issues
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const html2pdfModule: any = await import("html2pdf.js");
    const html2pdf = html2pdfModule.default || html2pdfModule;

    // Fix extension from .json to .pdf if passed explicitly
    let finalFilename = filename || `JobFit_Analysis_Report_${analysisId}.pdf`;
    if (finalFilename.endsWith(".json")) {
      finalFilename = finalFilename.replace(".json", ".pdf");
    } else if (!finalFilename.endsWith(".pdf")) {
      finalFilename = `${finalFilename}.pdf`;
    }

    const element = elementId ? document.getElementById(elementId) : document.body;
    if (!element) {
      console.error(`Element with id '${elementId}' not found for PDF generation.`);
      return;
    }

    // 1. Clone the target DOM node for PDF capture
    const clone = element.cloneNode(true) as HTMLElement;

    // 2. Perform a global expansion pass on the cloned element
    const expandableNodes = clone.querySelectorAll(
      '[data-state], [id*="accordion"], [class*="accordion"], details'
    );
    expandableNodes.forEach((node) => {
      const el = node as HTMLElement;
      el.setAttribute("data-state", "open");
      if (el.tagName === "DETAILS") {
        el.setAttribute("open", "true");
      }
      el.style.display = "block";
      el.style.height = "auto";
      el.style.maxHeight = "none";
      el.style.opacity = "1";
      el.style.visibility = "visible";
      el.style.overflow = "visible";
    });

    // 3. Temporarily append the clone off-screen to ensure html2canvas computes styles correctly
    const container = document.createElement("div");
    container.style.position = "absolute";
    container.style.left = "-9999px";
    container.style.top = "0";
    // Match the original width to avoid layout changes in the clone
    container.style.width = `${element.offsetWidth}px`;
    container.appendChild(clone);
    document.body.appendChild(container);

    const opt = {
      margin: [10, 10, 10, 10], // top, left, bottom, right
      filename: finalFilename,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    // Await the generation so we can clean up safely afterwards
    await html2pdf().set(opt).from(clone).save();

    // 4. Cleanup
    document.body.removeChild(container);
  } catch (err) {
    console.error("Failed to generate PDF download:", err);
  }
}