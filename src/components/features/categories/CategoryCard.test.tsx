import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const deleteCategory = vi.fn();
const toastSuccess = vi.fn();
const toastError = vi.fn();

vi.mock("@/actions/categories", () => ({
  deleteCategory: (...args: unknown[]) => deleteCategory(...args),
}));
vi.mock("sonner", () => ({
  toast: {
    success: (...a: unknown[]) => toastSuccess(...a),
    error: (...a: unknown[]) => toastError(...a),
  },
}));
vi.mock("@/lib/utils", () => ({
  extractErrorMessage: (e: unknown) => (e instanceof Error ? e.message : String(e)),
  cn: (...args: string[]) => args.join(" "),
}));
// The @/components/shared barrel transitively imports DB-backed actions, so stub
// it with a minimal ConfirmDialog that exposes just what this component uses.
vi.mock("@/components/shared", () => ({
  ConfirmDialog: ({
    open,
    title,
    description,
    confirmText,
    onConfirm,
  }: {
    open: boolean;
    title: string;
    description: string;
    confirmText: string;
    onConfirm: () => void;
  }) =>
    open ? (
      <div role="dialog">
        <h2>{title}</h2>
        <p>{description}</p>
        <button onClick={onConfirm}>{confirmText}</button>
      </div>
    ) : null,
}));

import CategoryCard from "./CategoryCard";
import type { Category } from "@/types";

const category: Category = {
  id: 7,
  user_id: "u1",
  name: "Groceries",
  type: "expense",
  icon: "🛒",
  color: "#10b981",
  created_at: "2026-01-01",
};

describe("CategoryCard", () => {
  beforeEach(() => {
    deleteCategory.mockReset();
    toastSuccess.mockReset();
    toastError.mockReset();
  });

  it("renders the category name and icon", () => {
    render(<CategoryCard category={category} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText("Groceries")).toBeInTheDocument();
    expect(screen.getByText("🛒")).toBeInTheDocument();
  });

  it("falls back to a default icon when none is set", () => {
    render(
      <CategoryCard
        category={{ ...category, icon: null }}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(screen.getByText("📦")).toBeInTheDocument();
  });

  it("calls onEdit with the category when the edit button is clicked", () => {
    const onEdit = vi.fn();
    render(<CategoryCard category={category} onEdit={onEdit} onDelete={vi.fn()} />);
    // First button is edit, second is delete.
    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(onEdit).toHaveBeenCalledWith(category);
  });

  it("opens a confirmation dialog before deleting", () => {
    render(<CategoryCard category={category} onEdit={vi.fn()} onDelete={vi.fn()} />);
    fireEvent.click(screen.getAllByRole("button")[1]);
    expect(screen.getByText("Delete Category")).toBeInTheDocument();
    expect(
      screen.getByText(/Are you sure you want to delete "Groceries"/)
    ).toBeInTheDocument();
  });

  it("deletes and calls onDelete on a successful confirmation", async () => {
    deleteCategory.mockResolvedValue({ success: true });
    const onDelete = vi.fn();
    render(<CategoryCard category={category} onEdit={vi.fn()} onDelete={onDelete} />);

    fireEvent.click(screen.getAllByRole("button")[1]); // open dialog
    fireEvent.click(screen.getByRole("button", { name: "Delete" })); // confirm

    await waitFor(() => expect(deleteCategory).toHaveBeenCalledWith(7));
    await waitFor(() => expect(onDelete).toHaveBeenCalled());
    expect(toastSuccess).toHaveBeenCalled();
  });

  it("shows an error toast and does not call onDelete when the action fails", async () => {
    deleteCategory.mockResolvedValue({ success: false, error: "In use" });
    const onDelete = vi.fn();
    render(<CategoryCard category={category} onEdit={vi.fn()} onDelete={onDelete} />);

    fireEvent.click(screen.getAllByRole("button")[1]);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    await waitFor(() => expect(toastError).toHaveBeenCalledWith("In use"));
    expect(onDelete).not.toHaveBeenCalled();
  });
});
