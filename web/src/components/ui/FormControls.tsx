import React from 'react';

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

export const FormField: React.FC<FieldProps> = ({ id, label, hint, error, children }) => (
  <div className="ds-field">
    <label htmlFor={id} className="ds-label">
      {label}
    </label>
    {children}
    {error ? (
      <p id={`${id}-err`} className="ds-field-error" role="alert">
        {error}
      </p>
    ) : hint ? (
      <p id={`${id}-hint`} className="ds-field-hint">
        {hint}
      </p>
    ) : null}
  </div>
);

export interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}

export const TextInput: React.FC<TextInputProps> = ({
  id,
  label,
  hint,
  error,
  className = '',
  ...rest
}) => (
  <FormField id={id} label={label} hint={hint} error={error}>
    <input
      id={id}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
      className={`ds-input ${error ? 'ds-input-error' : ''} ${className}`.trim()}
      {...rest}
    />
  </FormField>
);

export interface SelectInputProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

export const SelectInput: React.FC<SelectInputProps> = ({
  id,
  label,
  hint,
  error,
  className = '',
  children,
  ...rest
}) => (
  <FormField id={id} label={label} hint={hint} error={error}>
    <select
      id={id}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
      className={`ds-select ${error ? 'ds-input-error' : ''} ${className}`.trim()}
      {...rest}
    >
      {children}
    </select>
  </FormField>
);

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  id,
  label,
  hint,
  error,
  className = '',
  ...rest
}) => (
  <FormField id={id} label={label} hint={hint} error={error}>
    <textarea
      id={id}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
      className={`ds-textarea ${error ? 'ds-input-error' : ''} ${className}`.trim()}
      {...rest}
    />
  </FormField>
);

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string;
  label: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({ id, label, ...rest }) => (
  <label htmlFor={id} className="ds-choice-row">
    <input id={id} type="checkbox" className="ds-checkbox" {...rest} />
    <span>{label}</span>
  </label>
);

export interface RadioOption {
  value: string;
  label: string;
}

export interface RadioGroupProps {
  name: string;
  legend: string;
  value: string;
  onChange: (value: string) => void;
  options: RadioOption[];
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  name,
  legend,
  value,
  onChange,
  options,
}) => (
  <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
    <legend className="ds-label" style={{ marginBottom: '6px' }}>
      {legend}
    </legend>
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {options.map((opt) => {
        const id = `${name}-${opt.value}`;
        return (
          <label key={opt.value} htmlFor={id} className="ds-choice-row">
            <input
              id={id}
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className="ds-radio"
            />
            <span>{opt.label}</span>
          </label>
        );
      })}
    </div>
  </fieldset>
);
