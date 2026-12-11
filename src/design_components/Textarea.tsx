import styles from './Textarea.module.css';

import type {TextareaHTMLAttributes} from 'react';

type TextareaProps = Pick<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  | 'id'
  | 'name'
  | 'value'
  | 'placeholder'
  | 'disabled'
  | 'required'
  | 'readOnly'
  | 'rows'
  | 'onChange'
  | 'onBlur'
  | 'onFocus'
  | 'aria-label'
  | 'aria-describedby'
  | 'aria-errormessage'
  | 'aria-invalid'
> & {
  value: string;
  onChange: TextareaHTMLAttributes<HTMLTextAreaElement>['onChange'];
  invalid?: boolean;
};

export const Textarea = ({invalid = false, rows = 5, ...props}: TextareaProps) => (
  <textarea
    {...props}
    aria-invalid={invalid || props['aria-invalid']}
    className={[styles.textarea].filter(Boolean).join(' ')}
    rows={rows}
  />
);
