import type { SubmitEvent } from "react";
import { type Card, type CardFields, PRIORITIES, type Priority } from "@/lib/board";

const field =
  "w-full rounded-xl bg-white/8 px-3 text-base sm:text-sm shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)] placeholder:text-white/50";

type Props = { card?: Card; onSave: (fields: CardFields) => void; onClose: () => void };

export function CardForm({ card, onSave, onClose }: Props) {
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title")).trim();
    if (!title) return;
    onSave({
      title,
      details: String(data.get("details")).trim(),
      priority: data.get("priority") as Priority,
    });
    onClose();
  }

  return (
    <form
      aria-label={card ? `Edit ${card.title}` : "New card"}
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="space-y-2 rounded-[18px] bg-card p-2 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)]"
    >
      <input name="title" aria-label="Title" placeholder="Title" defaultValue={card?.title} required autoFocus autoComplete="off" className={`${field} h-10`} />
      <textarea name="details" aria-label="Details" placeholder="Details (optional)" defaultValue={card?.details} rows={3} className={`${field} block resize-none py-2.5`} />
      <div role="radiogroup" aria-label="Priority" className="grid grid-cols-3 gap-1 rounded-xl bg-white/5 p-1">
        {Object.entries(PRIORITIES).map(([value, { label, emoji }]) => (
          <label
            key={value}
            className="relative flex h-8 cursor-pointer items-center justify-center gap-1 rounded-lg text-xs font-medium text-white/65 outline-[#9aa4ff] transition-colors hover:text-white has-checked:bg-white/16 has-checked:text-white has-focus-visible:outline-2"
          >
            <input type="radio" name="priority" value={value} defaultChecked={value === (card?.priority ?? "medium")} className="sr-only" />
            <span aria-hidden="true">{emoji}</span>
            {label}
          </label>
        ))}
      </div>
      <div className="flex gap-2">
        <button type="submit" className="h-10 flex-1 cursor-pointer rounded-xl bg-white text-sm font-medium text-page transition-colors hover:bg-white/90">
          {card ? "Save" : "Add card"}
        </button>
        <button type="button" onClick={onClose} className="h-10 cursor-pointer rounded-xl bg-white/7 px-4 text-sm font-medium transition-colors hover:bg-white/12">
          Cancel
        </button>
      </div>
    </form>
  );
}
