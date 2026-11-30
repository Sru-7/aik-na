import { FIELD_DISPLAY_NAMES } from '../../shared/constants';

interface TaskProgressProps {
  filledFields: Record<string, string>;
  onUndoField?: (field: string) => void;
}

export default function TaskProgress({ filledFields, onUndoField }: TaskProgressProps) {
  const entries = Object.entries(filledFields).filter(([, v]) => v);
  if (entries.length === 0) return null;

  return (
    <div className="border border-teal-100 bg-teal-50/50 rounded-xl p-3">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-semibold text-teal-700 uppercase tracking-wider">
          Filled ({entries.length})
        </p>
        <div className="flex gap-0.5">
          {entries.map((_, i) => (
            <div key={i} className="w-1.5 h-1.5 rounded-full bg-teal-500" />
          ))}
        </div>
      </div>
      <div className="space-y-1.5 max-h-32 overflow-y-auto">
        {entries.map(([field, value]) => (
          <div
            key={field}
            className="flex items-start justify-between gap-2 group"
          >
            <div className="flex-1 min-w-0">
              <span className="text-xs text-teal-600 font-semibold">
                {FIELD_DISPLAY_NAMES[field] ?? field}:
              </span>
              <span className="text-xs text-warm-700 ml-1 truncate block max-w-[150px]">{value}</span>
            </div>
            {onUndoField && (
              <button
                onClick={() => onUndoField(field)}
                className="text-xs text-warm-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                aria-label={`Clear ${FIELD_DISPLAY_NAMES[field] ?? field}`}
                title="Clear this field"
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
