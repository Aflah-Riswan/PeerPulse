import {
  AlertCircle,
  Check,
  CheckCircle2,
  FolderPlus,
  Loader2,
  Pencil,
  Power,
  RefreshCw,
  Search,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { AdminLayout } from "../../components/layouts/AdminLayout";
import { useAdminCategories } from "../../hooks/useAdminCategories";
import type { SkillCategoryItem } from "../../types/skill-category.types";
import { getErrorMessage } from "../../utils/error.utils";

export const AdminSettingsPage = () => {
  const {
    categories,
    isLoading,
    error,
    refetch,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useAdminCategories();

  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const filteredCategories = categories.filter((item) => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return true;
    return (
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.createdByRole.toLowerCase().includes(query)
    );
  });

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActionError(null);
    setActionSuccess(null);

    const trimmedName = newName.trim();
    if (trimmedName.length < 2) {
      setActionError("Category name must be at least 2 characters.");
      return;
    }

    setIsCreating(true);
    try {
      const created = await createCategory({
        name: trimmedName,
        description: newDescription.trim(),
      });
      setNewName("");
      setNewDescription("");
      setActionSuccess(`Category "${created.name}" added.`);
    } catch (err) {
      setActionError(getErrorMessage(err, "Failed to create category."));
    } finally {
      setIsCreating(false);
    }
  };

  const handleStartEdit = (category: SkillCategoryItem) => {
    setEditingId(category.id);
    setEditName(category.name);
    setEditDescription(category.description);
    setActionError(null);
    setActionSuccess(null);
  };

  const handleSaveEdit = async (categoryId: string) => {
    setActionError(null);
    setActionSuccess(null);

    const trimmedName = editName.trim();
    if (trimmedName.length < 2) {
      setActionError("Category name must be at least 2 characters.");
      return;
    }

    setBusyId(categoryId);
    try {
      const updated = await updateCategory(categoryId, {
        name: trimmedName,
        description: editDescription.trim(),
      });
      setEditingId(null);
      setActionSuccess(`Category "${updated.name}" updated.`);
    } catch (err) {
      setActionError(getErrorMessage(err, "Failed to update category."));
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleStatus = async (category: SkillCategoryItem) => {
    setActionError(null);
    setActionSuccess(null);
    setBusyId(category.id);

    const nextStatus = category.status === "active" ? "inactive" : "active";
    try {
      await updateCategory(category.id, { status: nextStatus });
      setActionSuccess(
        `Category "${category.name}" is now ${nextStatus === "active" ? "active" : "inactive"}.`,
      );
    } catch (err) {
      setActionError(getErrorMessage(err, "Failed to update category status."));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (category: SkillCategoryItem) => {
    setActionError(null);
    setActionSuccess(null);
    setBusyId(category.id);

    try {
      await deleteCategory(category.id);
      setActionSuccess(`Category "${category.name}" deleted.`);
    } catch (err) {
      setActionError(getErrorMessage(err, "Failed to delete category."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminLayout activeNav="settings">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Settings &amp; Skill Categories</h1>
          <p className="admin-page-desc">
            Manage platform skill categories used in Skill Exchange requests and teaching offers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition"
          style={{
            borderColor: "var(--admin-border)",
            backgroundColor: "var(--admin-card-bg)",
            color: "var(--admin-text-main)",
          }}
        >
          <RefreshCw size={14} />
          <span>Refresh</span>
        </button>
      </div>

      {actionSuccess && (
        <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-400">
          <CheckCircle2 size={16} />
          <span>{actionSuccess}</span>
        </div>
      )}

      {(actionError || error) && (
        <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-400">
          <AlertCircle size={16} />
          <span>{actionError ?? error}</span>
        </div>
      )}

      {/* Create New Category Card */}
      <section
        className="mb-6 rounded-2xl border p-5"
        style={{
          backgroundColor: "var(--admin-card-bg)",
          borderColor: "var(--admin-border)",
        }}
      >
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
            <FolderPlus size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold" style={{ color: "var(--admin-text-main)" }}>
              Create New Category
            </h2>
            <p className="text-xs" style={{ color: "var(--admin-text-muted)" }}>
              Added categories appear immediately in Learning Request &amp; Teaching Offer forms.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_1.4fr_auto]">
          <input
            type="text"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            placeholder="Category name (e.g. React, System Design)"
            className="rounded-xl border px-3.5 py-2.5 text-sm outline-none"
            style={{
              backgroundColor: "var(--admin-input-bg)",
              borderColor: "var(--admin-border)",
              color: "var(--admin-text-main)",
            }}
          />

          <input
            type="text"
            value={newDescription}
            onChange={(event) => setNewDescription(event.target.value)}
            placeholder="Short description (optional)"
            className="rounded-xl border px-3.5 py-2.5 text-sm outline-none"
            style={{
              backgroundColor: "var(--admin-input-bg)",
              borderColor: "var(--admin-border)",
              color: "var(--admin-text-main)",
            }}
          />

          <button
            type="submit"
            disabled={isCreating}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCreating ? <Loader2 size={16} className="animate-spin" /> : <FolderPlus size={16} />}
            <span>Add Category</span>
          </button>
        </form>
      </section>

      {/* Category Table */}
      <section
        className="overflow-hidden rounded-2xl border"
        style={{
          backgroundColor: "var(--admin-card-bg)",
          borderColor: "var(--admin-border)",
        }}
      >
        <div
          className="flex flex-col justify-between gap-3 border-b p-5 sm:flex-row sm:items-center"
          style={{ borderColor: "var(--admin-border-subtle)" }}
        >
          <div className="flex items-center gap-2.5">
            <Tags size={18} className="text-indigo-400" />
            <h2 className="text-sm font-bold" style={{ color: "var(--admin-text-main)" }}>
              All Categories ({filteredCategories.length})
            </h2>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              size={15}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
              style={{ color: "var(--admin-text-dim)" }}
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Filter categories..."
              className="w-full rounded-xl border py-2 pr-3 pl-9 text-xs outline-none"
              style={{
                backgroundColor: "var(--admin-input-bg)",
                borderColor: "var(--admin-border)",
                color: "var(--admin-text-main)",
              }}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-[200px] items-center justify-center gap-2 text-xs">
            <Loader2 size={18} className="animate-spin text-indigo-400" />
            <span style={{ color: "var(--admin-text-muted)" }}>Loading categories...</span>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm" style={{ color: "var(--admin-text-muted)" }}>
            No categories yet. Add one above to seed the Skill Exchange taxonomy.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr
                  className="border-b text-[11px] font-bold tracking-wider uppercase"
                  style={{
                    borderColor: "var(--admin-border-subtle)",
                    color: "var(--admin-text-dim)",
                  }}
                >
                  <th className="px-5 py-3.5">Category Name</th>
                  <th className="px-5 py-3.5">Description</th>
                  <th className="px-5 py-3.5">Source</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((category) => {
                  const isEditing = editingId === category.id;
                  const isBusy = busyId === category.id;

                  return (
                    <tr
                      key={category.id}
                      className="border-b last:border-b-0"
                      style={{ borderColor: "var(--admin-border-subtle)" }}
                    >
                      <td className="px-5 py-3.5 font-semibold" style={{ color: "var(--admin-text-main)" }}>
                        {isEditing ? (
                          <input
                            type="text"
                            value={editName}
                            onChange={(event) => setEditName(event.target.value)}
                            className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                            style={{
                              backgroundColor: "var(--admin-input-bg)",
                              borderColor: "var(--admin-border)",
                              color: "var(--admin-text-main)",
                            }}
                          />
                        ) : (
                          <span>{category.name}</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5" style={{ color: "var(--admin-text-muted)" }}>
                        {isEditing ? (
                          <input
                            type="text"
                            value={editDescription}
                            onChange={(event) => setEditDescription(event.target.value)}
                            className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                            style={{
                              backgroundColor: "var(--admin-input-bg)",
                              borderColor: "var(--admin-border)",
                              color: "var(--admin-text-main)",
                            }}
                          />
                        ) : (
                          <span>{category.description || "—"}</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${
                            category.createdByRole === "admin"
                              ? "bg-indigo-500/15 text-indigo-400"
                              : "bg-sky-500/15 text-sky-400"
                          }`}
                        >
                          {category.createdByRole}
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${
                            category.status === "active"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-rose-500/15 text-rose-400"
                          }`}
                        >
                          {category.status}
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleSaveEdit(category.id)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
                              >
                                <Check size={13} />
                                <span>Save</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold"
                                style={{
                                  borderColor: "var(--admin-border)",
                                  color: "var(--admin-text-muted)",
                                }}
                              >
                                <X size={13} />
                                <span>Cancel</span>
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleStartEdit(category)}
                                title="Edit category"
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold"
                                style={{
                                  borderColor: "var(--admin-border)",
                                  color: "var(--admin-text-main)",
                                }}
                              >
                                <Pencil size={12} />
                                <span>Edit</span>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleToggleStatus(category)}
                                title={category.status === "active" ? "Disable" : "Activate"}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold"
                                style={{
                                  borderColor: "var(--admin-border)",
                                  color:
                                    category.status === "active"
                                      ? "var(--admin-warning)"
                                      : "var(--admin-success)",
                                }}
                              >
                                <Power size={12} />
                                <span>{category.status === "active" ? "Disable" : "Enable"}</span>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDelete(category)}
                                title="Delete category"
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-400 hover:bg-rose-500/20"
                              >
                                <Trash2 size={12} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminLayout>
  );
};
