/**
 * Render an invoice/bill DOM element into a multi-page crisp A4 (or compact) PDF download.
 */
export async function exportElementToPDF(element, filename = "document.pdf", compact = false) {
  if (!element) {
    throw new Error("Printable document element not found.");
  }

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);

  const canvas = await html2canvas(element, {
    scale: 2.5,
    useCORS: true,
    backgroundColor: "#ffffff",
    logging: false,
  });

  const imgData = canvas.toDataURL("image/png");

  if (compact) {
    // Fit compact bill width nicely onto an A5/receipt-proportioned PDF page
    const pdfWidth = 148;
    const pdfHeight = Math.max(210, (canvas.height * pdfWidth) / canvas.width + 16);
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: [pdfWidth, pdfHeight],
    });
    const margin = 8;
    const renderW = pdfWidth - margin * 2;
    const renderH = (canvas.height * renderW) / canvas.width;
    pdf.addImage(imgData, "PNG", margin, margin, renderW, renderH, undefined, "FAST");
    pdf.save(filename);
    return;
  }

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 10;
  const imgWidth = pageWidth - margin * 2;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  const usableHeight = pageHeight - margin * 2;

  let heightLeft = imgHeight;
  let position = margin;

  pdf.addImage(imgData, "PNG", margin, position, imgWidth, imgHeight, undefined, "FAST");
  heightLeft -= usableHeight;

  while (heightLeft > 2) {
    position = margin - (imgHeight - heightLeft);
    pdf.addPage();
    pdf.addImage(imgData, "PNG", margin, position, imgWidth, imgHeight, undefined, "FAST");
    heightLeft -= usableHeight;
  }

  pdf.save(filename);
}
