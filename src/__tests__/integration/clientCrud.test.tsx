import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup, within } from "@testing-library/react";
import ClientFormModal from "@/components/ClientFormModal";

afterEach(() => {
  cleanup();
});

describe("ClientFormModal", () => {
  function renderModal(props?: { onSave?: (data: unknown) => Promise<void> }) {
    const onSave = props?.onSave ?? vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    const result = render(
      <ClientFormModal onSave={onSave} onClose={onClose} />
    );

    return { ...result, onSave, onClose };
  }

  it("renders the form with all expected fields", () => {
    renderModal();

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/phone/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/notes/i)).toBeInTheDocument();
  });

  it("shows the Add Client heading for a new client", () => {
    renderModal();
    expect(screen.getByRole("heading", { name: /add client/i })).toBeInTheDocument();
  });

  it("shows validation error when name is empty on submit", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal({ onSave });

    // Leave name empty, click submit
    const submitButton = screen.getByRole("button", { name: /add client/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument();
    });

    // onSave should NOT have been called
    expect(onSave).not.toHaveBeenCalled();
  });

  it("shows validation error for invalid email format", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal({ onSave });

    // Fill name (required) and bad email
    const nameInput = screen.getByLabelText(/name/i);
    const emailInput = screen.getByLabelText(/email/i);

    fireEvent.change(nameInput, { target: { value: "Test Client" } });
    fireEvent.change(emailInput, { target: { value: "not-an-email" } });

    // Wait for React state to settle
    await waitFor(() => {
      expect(emailInput).toHaveValue("not-an-email");
    });

    const form = screen.getByRole("button", { name: /add client/i }).closest("form")!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(screen.getByText("Invalid email format")).toBeInTheDocument();
    });

    expect(onSave).not.toHaveBeenCalled();
  });

  it("calls onSave with form data when validation passes", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderModal({ onSave });

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "Alice Martin" },
    });
    fireEvent.change(screen.getByLabelText(/phone/i), {
      target: { value: "0612345678" },
    });
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "alice@example.com" },
    });

    const submitButton = screen.getByRole("button", { name: /add client/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(1);
    });

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Alice Martin",
        phone: "0612345678",
        email: "alice@example.com",
      })
    );
  });

  it("clears field error when user starts typing", async () => {
    renderModal();

    // Trigger validation error
    const submitButton = screen.getByRole("button", { name: /add client/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument();
    });

    // Start typing in the name field
    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "A" },
    });

    expect(screen.queryByText("Name is required")).not.toBeInTheDocument();
  });

  it("displays submit error when onSave rejects", async () => {
    const onSave = vi.fn().mockRejectedValue(new Error("Network error"));
    renderModal({ onSave });

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "Bob" },
    });

    const submitButton = screen.getByRole("button", { name: /add client/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Network error")).toBeInTheDocument();
    });
  });
});
