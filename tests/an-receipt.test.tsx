import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ReceiptPreview } from "../app/components/ReceiptPreview";
import { backupSchema, buildReceipt, createEmptyDraft, DEFAULT_PROFILE, draftFromReceipt, matchesReceipt, normalizeStoredDraft, normalizeStoredReceipt, validateDraft } from "../app/lib/receipt";

describe("AN Filling Station", () => {
  it("starts blank and preserves its identity through revision, storage and backup", () => {
    const draft = createEmptyDraft("an");
    expect(draft.receiptNumber).toBe("");
    expect(draft.items[0].particulars).toBe("");
    expect(validateDraft(draft)).toHaveLength(3);
    draft.receiptNumber = "TEST-AN";
    draft.date = "2026-11-01";
    draft.customerName = "Sample customer";
    draft.items[0] = { ...draft.items[0], particulars: "Diesel", quantity: "2.5", rate: "90.25" };
    expect(validateDraft(draft)).toEqual([]);
    const saved = buildReceipt(draft, DEFAULT_PROFILE);
    expect(saved.totalValue).toBe(225.63);
    expect(saved).not.toHaveProperty("profileSnapshot");
    expect(draftFromReceipt(saved)).toEqual(draft);
    expect(normalizeStoredDraft(draft)).toEqual(draft);
    expect(normalizeStoredReceipt(saved)).toEqual(saved);
    expect(matchesReceipt(saved, "AN filling")).toBe(true);
    const revised = buildReceipt({ ...draft, vehicleNumber: "TEST123" }, DEFAULT_PROFILE, saved, "Added vehicle");
    const backup = { version: 2, exportedAt: new Date().toISOString(), profile: DEFAULT_PROFILE, receipts: [revised] };
    expect(backupSchema.parse(backup)).toEqual(backup);
    expect(revised.revisions[0].previous.templateId).toBe("an");
  });

  it("renders the fixed business details without copying the reference's stamped number", () => {
    render(<ReceiptPreview receipt={buildReceipt(createEmptyDraft("an"), DEFAULT_PROFILE)} />);
    expect(screen.getByLabelText("AN Filling Station live receipt preview")).toBeInTheDocument();
    expect(screen.getByText("A N FILLING STATION")).toBeInTheDocument();
    expect(screen.getByText("GST No. : 06ABWFA8254B2Z9")).toBeInTheDocument();
    expect(screen.getByText("CASH MEMO")).toBeInTheDocument();
    expect(screen.queryByText("5397")).not.toBeInTheDocument();
    expect(screen.queryByText("EVERGREEN FILLING STATION")).not.toBeInTheDocument();
  });
});
