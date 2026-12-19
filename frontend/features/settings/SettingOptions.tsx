"use client";

import type { ReactNode } from "react";

type Option<T extends string> = {
  value: T;
  label: string;
};

type SettingGroupProps<T extends string> = {
  name: string;
  legend: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  hint?: string;
};

export function SettingGroup<T extends string>({
  name,
  legend,
  value,
  options,
  onChange,
  hint,
}: SettingGroupProps<T>) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-lg font-semibold">{legend}</legend>
      {hint ? <p className="text-base">{hint}</p> : null}
      <div className="flex flex-wrap gap-3">
        {options.map((option) => (
          <OptionRadio
            key={option.value}
            name={name}
            value={option.value}
            label={option.label}
            checked={value === option.value}
            onSelect={() => onChange(option.value)}
          />
        ))}
      </div>
    </fieldset>
  );
}

type OptionRadioProps = {
  name: string;
  value: string;
  label: ReactNode;
  checked: boolean;
  onSelect: () => void;
};

function OptionRadio({ name, value, label, checked, onSelect }: OptionRadioProps) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-2 rounded-md border-2 px-4 py-2 text-lg ${
        checked ? "border-current font-bold underline" : "border-current"
      }`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onSelect}
        className="h-5 w-5"
      />
      {label}
    </label>
  );
}
