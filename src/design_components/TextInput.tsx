import styles from './TextInput.module.css';

import type {InputHTMLAttributes, ReactNode} from 'react';

type TextInputProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  | 'id'
  | 'name'
  | 'type'
  | 'value'
  | 'placeholder'
  | 'disabled'
  | 'required'
  | 'readOnly'
  | 'autoComplete'
  | 'onChange'
  | 'onBlur'
  | 'onFocus'
  | 'aria-label'
  | 'aria-describedby'
  | 'aria-errormessage'
  | 'aria-invalid'
> & {
  value: string;
  onChange: InputHTMLAttributes<HTMLInputElement>['onChange'];
  invalid?: boolean;
  endElement?: ReactNode;
};

export const TextInput = ({
  endElement,
  invalid = false,
  type = 'text',
  ...props
}: TextInputProps) => (
  <span className={[styles.field, invalid && styles.invalid].filter(Boolean).join(' ')}>
    <input
      {...props}
      aria-invalid={invalid || props['aria-invalid']}
      className={[styles.input].filter(Boolean).join(' ')}
      type={type}
    />
    {endElement}
  </span>
);
