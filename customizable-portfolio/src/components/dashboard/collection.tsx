"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Modal, useConfirm } from "@/components/ui/modal";
import { SortableList } from "@/components/ui/sortable";
import { EmptyState } from "@/components/ui/states";
import { api, ApiError } from "@/lib/client";
import { PageHeader } from "./shell";

export type FormProps<F> = { value: F; onChange: (v: F) => void; errors: Record<string, string> };

/**
 * Generic manager for per-user collections (skills, experience, education…):
 * list with drag-and-drop ordering, modal add/edit form, confirm-before-delete.
 */
export function CollectionManager<T extends { id: string }, F>({
  endpoint, initial, title, description, noun, icon, emptyBody, blank, toForm, Form, renderItem, modalSize = "lg",
}: {
  endpoint: string;
  initial: T[];
  title: string;
  description: string;
  noun: string;
  icon: LucideIcon;
  emptyBody: string;
  blank: F;
  toForm: (item: T) => F;
  Form: React.ComponentType<FormProps<F>>;
  renderItem: (item: T) => React.ReactNode;
  modalSize?: "md" | "lg";
}) {
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<{ id: string | null; form: F } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const confirm = useConfirm();

  const open = (item?: T) => {
    setErrors({});
    setEditing({ id: item?.id ?? null, form: item ? toForm(item) : blank });
  };

  const save = async () => {
    if (!editing) return;
    setBusy(true);
    setErrors({});
    try {
      if (editing.id) {
        const { item } = await api<{ item: T }>(`${endpoint}/${editing.id}`, { method: "PUT", body: editing.form });
        setItems((xs) => xs.map((x) => (x.id === item.id ? item : x)));
        toast.success(`${noun} updated`);
      } else {
        const { item } = await api<{ item: T }>(endpoint, { method: "POST", body: editing.form });
        setItems((xs) => [...xs, item]);
        toast.success(`${noun} added`);
      }
      setEditing(null);
    } catch (e) {
      if (e instanceof ApiError) {
        setErrors(e.fieldErrors);
        if (!Object.keys(e.fieldErrors).length) toast.error(e.message);
      }
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item: T) => {
    const ok = await confirm({ title: `Delete this ${noun.toLowerCase()}?`, message: "It will be removed from your portfolio straight away. This can't be undone.", confirmLabel: "Delete", destructive: true });
    if (!ok) return;
    const prev = items;
    setItems((xs) => xs.filter((x) => x.id !== item.id));
    try {
      await api(`${endpoint}/${item.id}`, { method: "DELETE" });
      toast.success(`${noun} deleted`);
    } catch (e) {
      setItems(prev);
      toast.error((e as Error).message);
    }
  };

  const reorder = async (next: T[]) => {
    const prev = items;
    setItems(next);
    try {
      await api(`${endpoint}/reorder`, { body: { ids: next.map((x) => x.id) } });
    } catch {
      setItems(prev);
      toast.error("Couldn't save the new order");
    }
  };

  return (
    <div>
      <PageHeader title={title} description={description} actions={<button className="btn-primary" onClick={() => open()}><Plus size={16} /> Add {noun.toLowerCase()}</button>} />
      {items.length === 0 ? (
        <EmptyState icon={icon} title={`No ${title.toLowerCase()} yet`} body={emptyBody} action={<button className="btn-primary" onClick={() => open()}><Plus size={16} /> Add {noun.toLowerCase()}</button>} />
      ) : (
        <SortableList
          items={items}
          onReorder={reorder}
          className="space-y-2.5"
          renderItem={(item, handle) => (
            <div className="surface flex items-center gap-2 py-3 pl-2 pr-3 sm:gap-3">
              {handle}
              <div className="min-w-0 flex-1">{renderItem(item)}</div>
              <button className="icon-btn" onClick={() => open(item)} aria-label={`Edit ${noun.toLowerCase()}`}><Pencil size={16} /></button>
              <button className="icon-btn hover:!text-danger" onClick={() => remove(item)} aria-label={`Delete ${noun.toLowerCase()}`}><Trash2 size={16} /></button>
            </div>
          )}
        />
      )}
      {items.length > 1 && <p className="mt-4 text-xs text-muted">Drag the handle to change the order shown on your portfolio.</p>}

      <Modal
        open={!!editing}
        onClose={() => !busy && setEditing(null)}
        title={editing?.id ? `Edit ${noun.toLowerCase()}` : `Add ${noun.toLowerCase()}`}
        size={modalSize}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setEditing(null)} disabled={busy}>Cancel</button>
            <button className="btn-primary" onClick={save} disabled={busy}>
              {busy && <Loader2 size={16} className="animate-spin" />}
              {editing?.id ? "Save changes" : `Add ${noun.toLowerCase()}`}
            </button>
          </>
        }
      >
        {editing && (
          <form onSubmit={(e) => { e.preventDefault(); save(); }}>
            <Form value={editing.form} onChange={(form) => setEditing({ ...editing, form })} errors={errors} />
            <button type="submit" className="hidden" />
          </form>
        )}
      </Modal>
    </div>
  );
}
