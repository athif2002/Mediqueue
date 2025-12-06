import { useState } from 'react';
import { Edit2 } from 'lucide-react';

interface TokenDisplayProps {
  label: string;
  value: number;
  onCustomValueSubmit: (value: number) => Promise<void>;
  isLoading?: boolean;
}

export default function TokenDisplay({
  label,
  value,
  onCustomValueSubmit,
  isLoading = false,
}: TokenDisplayProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [customValue, setCustomValue] = useState(value.toString());
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setError('');
    const parsedValue = parseInt(customValue);

    if (isNaN(parsedValue)) {
      setError('Please enter a valid number');
      return;
    }

    setIsSaving(true);
    try {
      await onCustomValueSubmit(parsedValue);
      setIsEditing(false);
      setCustomValue(value.toString());
    } catch (err) {
      setError('Failed to update token');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setCustomValue(value.toString());
    setError('');
  };

  if (isEditing) {
    return (
      <div className="space-y-3">
        <label className="block text-lg font-light text-slate-600">{label}</label>
        <div className="flex gap-2 items-start">
          <input
            type="number"
            value={customValue}
            onChange={(e) => setCustomValue(e.target.value)}
            className="flex-1 px-4 py-3 text-2xl font-light text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all duration-200"
            autoFocus
            disabled={isSaving}
          />
        </div>
        {error && <p className="text-red-500 text-sm font-light">{error}</p>}
        <div className="flex gap-2">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 px-4 py-2 bg-blue-400 hover:bg-blue-500 text-white rounded-lg font-light text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>
          <button
            onClick={handleCancel}
            disabled={isSaving}
            className="flex-1 px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-light text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <label className="block text-lg font-light text-slate-600">{label}</label>
      <div className="flex items-center justify-between">
        <div className="text-4xl font-light text-slate-700">{value}</div>
        <button
          onClick={() => setIsEditing(true)}
          disabled={isLoading}
          title="Edit token value"
          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Edit2 size={18} />
        </button>
      </div>
    </div>
  );
}
