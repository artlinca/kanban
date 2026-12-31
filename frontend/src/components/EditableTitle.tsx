type Props = { label: string; title: string; onRename: (title: string) => void; className: string };

/** Enter or leaving the field saves, Escape cancels, and a blank title is rejected. */
export function EditableTitle({ label, title, onRename, className }: Props) {
  return (
    <input
      aria-label={label}
      defaultValue={title}
      autoComplete="off"
      onBlur={({ currentTarget: input }) => {
        input.value = input.value.trim() || title;
        onRename(input.value);
      }}
      onKeyDown={({ key, currentTarget: input }) => {
        if (key === "Escape") input.value = title;
        if (key === "Enter" || key === "Escape") input.blur();
      }}
      className={`min-w-0 rounded-lg px-2 font-medium text-ellipsis transition-colors ${className}`}
    />
  );
}
