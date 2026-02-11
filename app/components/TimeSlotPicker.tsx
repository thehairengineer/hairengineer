'use client';

import { Plus, X } from 'lucide-react';

// Generate preset times: every 30 min from 7:00 AM to 7:00 PM
const PRESET_TIMES: string[] = (() => {
  const slots: string[] = [];
  for (let h = 7; h <= 19; h++) {
    for (let m = 0; m < 60; m += 30) {
      if (h === 19 && m > 0) break;
      const hour = h > 12 ? h - 12 : h === 0 ? 12 : h;
      const ampm = h < 12 ? 'AM' : 'PM';
      const min = m.toString().padStart(2, '0');
      slots.push(`${hour.toString().padStart(2, '0')}:${min} ${ampm}`);
    }
  }
  return slots;
})();

interface TimeSlotPickerProps {
  value: string[];
  onChange: (slots: string[]) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
}

export default function TimeSlotPicker({
  value,
  onChange,
  label = 'Time slots',
  placeholder = 'Pick a time and add',
  disabled = false,
}: TimeSlotPickerProps) {
  const addSlot = (slot: string) => {
    if (disabled || !slot || value.includes(slot)) return;
    onChange([...value, slot].sort((a, b) => PRESET_TIMES.indexOf(a) - PRESET_TIMES.indexOf(b)));
  };

  const removeSlot = (slot: string) => {
    if (disabled) return;
    onChange(value.filter((s) => s !== slot));
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium mb-1 text-gray-300">{label}</label>
      )}
      <div className="flex flex-wrap gap-2">
        <select
          onChange={(e) => {
            const v = e.target.value;
            if (v) addSlot(v);
            e.target.value = '';
          }}
          disabled={disabled}
          className="px-3 py-2 bg-black border border-pink-500/20 rounded-md text-sm text-white appearance-none cursor-pointer disabled:opacity-50"
        >
          <option value="">{placeholder}</option>
          {PRESET_TIMES.filter((t) => !value.includes(t)).map((time) => (
            <option key={time} value={time}>
              {time}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            const first = PRESET_TIMES.find((t) => !value.includes(t));
            if (first) addSlot(first);
          }}
          disabled={disabled || value.length >= PRESET_TIMES.length}
          className="flex items-center gap-1 px-2 py-2 bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 rounded-md text-sm disabled:opacity-50"
          title="Add time slot"
        >
          <Plus size={14} />
          Add
        </button>
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {value.map((slot) => (
            <span
              key={slot}
              className="inline-flex items-center gap-1 px-2 py-1 bg-pink-500/20 border border-pink-500/30 rounded text-sm text-white"
            >
              {slot}
              {!disabled && (
                <button
                  type="button"
                  onClick={() => removeSlot(slot)}
                  className="p-0.5 hover:bg-pink-500/30 rounded"
                >
                  <X size={12} />
                </button>
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
