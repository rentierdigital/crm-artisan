import { describe, it, expect, vi } from "vitest";

// Mock jsPDF before importing the module under test
const mockSave = vi.fn();
const mockText = vi.fn();
const mockLine = vi.fn();
const mockRect = vi.fn();
const mockSetFont = vi.fn();
const mockSetFontSize = vi.fn();
const mockSetTextColor = vi.fn();
const mockSetDrawColor = vi.fn();
const mockSetFillColor = vi.fn();
const mockSetLineWidth = vi.fn();
const mockAddPage = vi.fn();
const mockSetPage = vi.fn();
const mockSplitTextToSize = vi.fn().mockReturnValue(["text"]);
const mockGetNumberOfPages = vi.fn().mockReturnValue(1);

vi.mock("jspdf", () => {
  return {
    default: vi.fn(function (this: Record<string, unknown>) {
      this.internal = { pageSize: { getWidth: () => 210, getHeight: () => 297 } };
      this.text = mockText;
      this.line = mockLine;
      this.rect = mockRect;
      this.setFont = mockSetFont;
      this.setFontSize = mockSetFontSize;
      this.setTextColor = mockSetTextColor;
      this.setDrawColor = mockSetDrawColor;
      this.setFillColor = mockSetFillColor;
      this.setLineWidth = mockSetLineWidth;
      this.addPage = mockAddPage;
      this.setPage = mockSetPage;
      this.splitTextToSize = mockSplitTextToSize;
      this.getNumberOfPages = mockGetNumberOfPages;
      this.save = mockSave;
    }),
  };
});

import { generateQuotePdf } from "@/lib/generateQuotePdf";

function makeQuote(items: { description: string; quantity: number; unit_price: number }[]) {
  return {
    id: "q1",
    quote_number: "Q-001",
    job_site_id: "js1",
    date: "2026-01-15",
    status: "draft" as const,
    created_at: "2026-01-15T00:00:00Z",
    updated_at: "2026-01-15T00:00:00Z",
    items: items.map((item, i) => ({
      id: `item-${i}`,
      quote_id: "q1",
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unit_price,
      created_at: "2026-01-15T00:00:00Z",
    })),
    job_site: {
      id: "js1",
      client_id: "c1",
      title: "Renovation",
      address: "123 Main St",
      start_date: null,
      end_date: null,
      status: "planned" as const,
      notes: null,
      created_at: "2026-01-15T00:00:00Z",
      updated_at: "2026-01-15T00:00:00Z",
      client: {
        id: "c1",
        name: "Alice Martin",
        phone: null,
        email: null,
        address: "456 Elm St",
        notes: null,
        created_at: "2026-01-15T00:00:00Z",
        updated_at: "2026-01-15T00:00:00Z",
      },
    },
  };
}

describe("generateQuotePdf", () => {
  it("does not crash with valid data (single item)", () => {
    const quote = makeQuote([
      { description: "Labour", quantity: 8, unit_price: 45 },
    ]);

    expect(() => generateQuotePdf(quote)).not.toThrow();
    expect(mockSave).toHaveBeenCalledWith("quote-Q-001.pdf");
  });

  it("handles an empty items array without crashing", () => {
    const quote = makeQuote([]);

    expect(() => generateQuotePdf(quote)).not.toThrow();
    expect(mockSave).toHaveBeenCalled();
  });

  it("handles multiple items", () => {
    const quote = makeQuote([
      { description: "Tiles", quantity: 20, unit_price: 12.5 },
      { description: "Grout", quantity: 5, unit_price: 8 },
      { description: "Labour", quantity: 16, unit_price: 45 },
    ]);

    expect(() => generateQuotePdf(quote)).not.toThrow();
    expect(mockSave).toHaveBeenCalled();
  });

  it("handles an item with quantity 0", () => {
    const quote = makeQuote([
      { description: "Optional item", quantity: 0, unit_price: 100 },
    ]);

    expect(() => generateQuotePdf(quote)).not.toThrow();
    expect(mockSave).toHaveBeenCalled();
  });

  it("handles a very high unit price", () => {
    const quote = makeQuote([
      { description: "Expensive material", quantity: 1, unit_price: 999999.99 },
    ]);

    expect(() => generateQuotePdf(quote)).not.toThrow();
    expect(mockSave).toHaveBeenCalled();
  });

  it("handles missing job_site gracefully", () => {
    const quote = {
      ...makeQuote([]),
      job_site: undefined,
    } as Parameters<typeof generateQuotePdf>[0];

    expect(() => generateQuotePdf(quote)).not.toThrow();
  });
});
