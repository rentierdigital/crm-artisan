import jsPDF from "jspdf";
import type { Quote, QuoteItem } from "@/types/database";

const ARTISAN_NAME = "Jean Dupont, Artisan";

type QuoteWithDetails = Quote & {
  items: QuoteItem[];
  job_site?: {
    title: string;
    address: string | null;
    client?: {
      name: string;
      address: string | null;
    };
  };
};

export function generateQuotePdf(quote: QuoteWithDetails) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginLeft = 20;
  const marginRight = 20;
  const contentWidth = pageWidth - marginLeft - marginRight;

  const clientName = quote.job_site?.client?.name ?? "—";
  const clientAddress = quote.job_site?.client?.address ?? "";
  const jobSiteAddress = quote.job_site?.address ?? "";

  function drawHeader() {
    // Artisan name
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text(ARTISAN_NAME, marginLeft, 25);

    // Quote info
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100);
    doc.text(`Quote ${quote.quote_number}`, marginLeft, 35);
    doc.text(
      `Date: ${new Date(quote.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`,
      marginLeft,
      41
    );
    doc.text(`Status: ${quote.status.charAt(0).toUpperCase() + quote.status.slice(1)}`, marginLeft, 47);

    // Client block (right side)
    doc.setTextColor(0);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Bill To:", pageWidth - marginRight - 70, 25);
    doc.setFont("helvetica", "normal");
    doc.text(clientName, pageWidth - marginRight - 70, 31);
    if (clientAddress) {
      const addressLines = doc.splitTextToSize(clientAddress, 65);
      doc.text(addressLines, pageWidth - marginRight - 70, 37);
    }

    // Job site
    if (jobSiteAddress) {
      const yAfterClient = clientAddress ? 37 + doc.splitTextToSize(clientAddress, 65).length * 5 + 4 : 43;
      doc.setFont("helvetica", "bold");
      doc.text("Job Site:", pageWidth - marginRight - 70, yAfterClient);
      doc.setFont("helvetica", "normal");
      const siteLines = doc.splitTextToSize(jobSiteAddress, 65);
      doc.text(siteLines, pageWidth - marginRight - 70, yAfterClient + 6);
    }

    // Separator
    doc.setDrawColor(200);
    doc.setLineWidth(0.5);
    doc.line(marginLeft, 55, pageWidth - marginRight, 55);
  }

  function drawFooter(pageNum: number, totalPages: number) {
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(
      `${ARTISAN_NAME} — Quote ${quote.quote_number}`,
      marginLeft,
      pageHeight - 10
    );
    doc.text(
      `Page ${pageNum} / ${totalPages}`,
      pageWidth - marginRight,
      pageHeight - 10,
      { align: "right" }
    );
  }

  // Table column positions
  const col1X = marginLeft; // Description
  const col2X = marginLeft + contentWidth - 75; // Qty
  const col3X = marginLeft + contentWidth - 50; // Unit Price
  const col4X = marginLeft + contentWidth; // Line Total (right-aligned)

  function drawTableHeader(y: number): number {
    doc.setFillColor(245, 245, 245);
    doc.rect(marginLeft, y - 5, contentWidth, 8, "F");

    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(80);

    doc.text("Description", col1X + 2, y);
    doc.text("Qty", col2X, y, { align: "right" });
    doc.text("Unit Price", col3X + 5, y, { align: "right" });
    doc.text("Total", col4X, y, { align: "right" });

    doc.setDrawColor(200);
    doc.line(marginLeft, y + 2, pageWidth - marginRight, y + 2);

    return y + 8;
  }

  // Calculate totals
  const items = quote.items;
  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0
  );

  // First page
  drawHeader();

  let y = 62;
  y = drawTableHeader(y);

  let currentPage = 1;
  const maxY = pageHeight - 40; // Leave room for totals and footer

  doc.setFont("helvetica", "normal");
  doc.setTextColor(0);
  doc.setFontSize(9);

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const lineTotal = item.quantity * item.unit_price;

    // Check if we need a new page
    if (y > maxY) {
      currentPage++;
      doc.addPage();
      drawHeader();
      y = 62;
      y = drawTableHeader(y);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(0);
      doc.setFontSize(9);
    }

    // Description may wrap
    const descLines = doc.splitTextToSize(
      item.description,
      contentWidth - 80
    );
    doc.text(descLines, col1X + 2, y);

    doc.text(String(item.quantity), col2X, y, { align: "right" });
    doc.text(formatCurrency(item.unit_price), col3X + 5, y, {
      align: "right",
    });
    doc.text(formatCurrency(lineTotal), col4X, y, { align: "right" });

    // Row separator
    const rowHeight = Math.max(descLines.length * 5, 6);
    y += rowHeight + 2;

    doc.setDrawColor(230);
    doc.line(marginLeft, y - 2, pageWidth - marginRight, y - 2);
  }

  // Totals section
  if (y > pageHeight - 30) {
    currentPage++;
    doc.addPage();
    y = 30;
  }

  y += 6;
  doc.setDrawColor(200);
  doc.setLineWidth(0.5);
  doc.line(col3X - 20, y - 4, col4X, y - 4);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(0);
  doc.text("Total:", col3X - 15, y + 2);
  doc.text(formatCurrency(subtotal), col4X, y + 2, { align: "right" });

  // Draw footers on all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    drawFooter(p, totalPages);
  }

  // Download
  doc.save(`quote-${quote.quote_number}.pdf`);
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}
