"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { createTagInline } from "@/lib/admin/tag-actions";
import { cn } from "@/lib/cn";
import { input } from "./form";

export type TagPickerGroup = {
  id: string;
  name: string;
  selection: "single" | "multi";
  tags: { id: string; name: string; is_active: boolean }[];
};

/**
 * Tag selection for the product form, one block per group: radios for
 * one-per-product groups (Gender), checkboxes for the rest. The selection is
 * posted as hidden `tag_ids` inputs. Each group can add a new tag in place.
 */
export function TagPicker({
  groups: initialGroups,
  defaultSelected,
  error,
}: {
  groups: TagPickerGroup[];
  defaultSelected: string[];
  error?: string;
}) {
  const [groups, setGroups] = useState(initialGroups);
  const [selected, setSelected] = useState<string[]>(defaultSelected);

  const choose = (group: TagPickerGroup, tagId: string | null) =>
    setSelected((ids) => {
      const groupIds = new Set(group.tags.map((t) => t.id));
      if (group.selection === "single") {
        return [...ids.filter((id) => !groupIds.has(id)), ...(tagId ? [tagId] : [])];
      }
      if (!tagId) return ids;
      return ids.includes(tagId) ? ids.filter((id) => id !== tagId) : [...ids, tagId];
    });

  const added = (groupId: string, tag: TagPickerGroup["tags"][number]) => {
    const group = groups.find((g) => g.id === groupId);
    setGroups((gs) => gs.map((g) => (g.id === groupId ? { ...g, tags: [...g.tags, tag] } : g)));
    if (group) choose({ ...group, tags: [...group.tags, tag] }, tag.id);
  };

  if (groups.length === 0) {
    return (
      <p className="text-sm text-muted">
        No tag groups yet.{" "}
        <Link href="/admin/tags" className="underline underline-offset-4">
          Set up tags
        </Link>
      </p>
    );
  }

  return (
    <div className="space-y-5">
      {selected.map((id) => (
        <input key={id} type="hidden" name="tag_ids" value={id} />
      ))}

      {groups.map((group) => {
        const single = group.selection === "single";
        const chosenInGroup = group.tags.filter((t) => selected.includes(t.id));
        return (
          <fieldset key={group.id}>
            <legend className="mb-2 flex w-full items-baseline justify-between text-sm font-medium">
              {group.name}
              <span className="text-xs font-normal text-muted">{single ? "Pick one" : "Pick any"}</span>
            </legend>
            <div role={single ? "radiogroup" : "group"} aria-label={group.name} className="flex flex-wrap gap-1.5">
              {single && (
                <Chip active={chosenInGroup.length === 0} onClick={() => choose(group, null)} role="radio">
                  None
                </Chip>
              )}
              {group.tags.map((t) => (
                  <Chip
                    key={t.id}
                    active={selected.includes(t.id)}
                    onClick={() => choose(group, t.id)}
                    role={single ? "radio" : "checkbox"}
                    muted={!t.is_active}
                  >
                    {t.name}
                    {!t.is_active && <span className="sr-only"> (inactive)</span>}
                  </Chip>
              ))}
            </div>
            <AddTag groupId={group.id} onAdded={(tag) => added(group.id, tag)} />
          </fieldset>
        );
      })}

      {error && <p className="text-xs text-red-700">{error}</p>}
      <p className="text-xs text-muted">
        Faded tags are inactive and hidden from shoppers.{" "}
        <Link href="/admin/tags" className="underline underline-offset-4 hover:text-ink">
          Manage tags
        </Link>
      </p>
    </div>
  );
}

function Chip({
  active,
  muted,
  role,
  onClick,
  children,
}: {
  active: boolean;
  muted?: boolean;
  role: "radio" | "checkbox";
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1 text-xs transition-colors",
        active ? "border-ink bg-ink text-bone" : "border-line bg-bone/40 hover:border-ink",
        muted && !active && "opacity-50",
      )}
    >
      {children}
    </button>
  );
}

function AddTag({
  groupId,
  onAdded,
}: {
  groupId: string;
  onAdded: (tag: { id: string; name: string; is_active: boolean }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const result = await createTagInline(groupId, name);
      if ("error" in result) return setError(result.error);
      onAdded({ id: result.tag.id, name: result.tag.name, is_active: result.tag.is_active });
      setName("");
      setOpen(false);
    });
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-2 text-xs text-muted hover:text-ink">
        + New tag
      </button>
    );
  }

  return (
    <div className="mt-2">
      <div className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          // Enter must add the tag, not submit the whole product form.
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (name.trim()) submit();
            }
            if (e.key === "Escape") setOpen(false);
          }}
          placeholder="Tag name"
          aria-label="New tag name"
          autoFocus
          className={cn(input(error ?? undefined), "py-1.5 text-xs")}
        />
        <button
          type="button"
          onClick={submit}
          disabled={pending || !name.trim()}
          className="shrink-0 rounded-md bg-ink px-3 text-xs font-medium text-bone disabled:opacity-50"
        >
          {pending ? "Adding…" : "Add"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="shrink-0 px-1 text-xs text-muted hover:text-ink">
          Cancel
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
