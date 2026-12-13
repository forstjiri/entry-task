import styles from './Checkbox.module.css';

import type {InputHTMLAttributes} from 'react';

type CheckboxProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  | 'checked'
  | 'disabled'
  | 'id'
  | 'name'
  | 'onChange'
  | 'required'
  | 'value'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-disabled'
  | 'aria-errormessage'
  | 'aria-invalid'
> & {
  checked: boolean;
  onChange: InputHTMLAttributes<HTMLInputElement>['onChange'];
};

export const Checkbox = ({...props}: CheckboxProps) => (
  <input {...props} className={[styles.checkbox].filter(Boolean).join(' ')} type="checkbox" />
);
