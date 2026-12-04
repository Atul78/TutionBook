export default function FormField({
  label,
  optional,
  optionalText,
  ...inputProps
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">
        {label}
        {optional && (
          <span className="ml-1 text-slate-400">({optionalText})</span>
        )}
      </span>
      <input
        {...inputProps}
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
      />
    </label>
  );
}
