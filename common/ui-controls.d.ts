export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface FieldText {
  id: string;
  label: string;
  description?: string;
  error?: string;
}

export interface ChoiceOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends FieldText {
  options: readonly ChoiceOption[];
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  'aria-describedby'?: string;
}

export interface CheckProps extends FieldText {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
}

interface ChoiceGroupProps {
  legend: string;
  name: string;
  options: readonly ChoiceOption[];
  disabled?: boolean;
}

export interface RadioGroupProps extends ChoiceGroupProps {
  value: string;
  onValueChange: (value: string) => void;
  required?: boolean;
}

export interface CheckboxGroupProps extends ChoiceGroupProps {
  value: readonly string[];
  onValueChange: (values: string[]) => void;
}

export function fieldAttributes(id: string, description?: string, error?: string, describedBy?: string,
  invalid?: boolean | 'true' | 'false' | 'grammar' | 'spelling'): {
  id: string;
  'aria-describedby': string | undefined;
  'aria-invalid': boolean | 'true' | 'false' | 'grammar' | 'spelling' | undefined;
};

export function customFieldAttributes(id: string, description?: string, error?: string, describedBy?: string,
  invalid?: boolean | 'true' | 'false' | 'grammar' | 'spelling'): ReturnType<typeof fieldAttributes> & {
  'aria-labelledby': string;
};
