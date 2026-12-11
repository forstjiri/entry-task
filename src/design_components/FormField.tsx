import {type HTMLAttributes, type ReactNode, useId} from 'react';

import styles from './FormField.module.css';

export type FieldControlProps = {
  id: string;
  required?: boolean;
  'aria-describedby'?: string;
  'aria-errormessage'?: string;
  'aria-invalid': boolean;
};

type FormFieldProps = Pick<HTMLAttributes<HTMLDivElement>, 'id' | 'className'> & {
  label?: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  children: (controlProps: FieldControlProps) => ReactNode;
};

export const FormField = ({
  children,
  className,
  error,
  hint,
  htmlFor,
  label,
  required,
  ...props
}: FormFieldProps) => {
  const generatedId = useId();
  const controlId = htmlFor ?? generatedId;
  const description = error ?? hint;
  const descriptionId = description == null ? undefined : `${controlId}-description`;
  const controlProps: FieldControlProps = {
    id: controlId,
    required,
    'aria-describedby': descriptionId,
    'aria-errormessage': error == null ? undefined : descriptionId,
    'aria-invalid': error != null,
  };
  const control = children(controlProps);

  return (
    <div {...props} className={[styles.field, className].filter(Boolean).join(' ')}>
      {label != null && (
        <label className={styles.label} htmlFor={controlId}>
          {required && (
            <span className={styles.required} aria-hidden="true">
              *{' '}
            </span>
          )}
          {label}
        </label>
      )}

      {control}

      {description != null && (
        <div className={error ? styles.descriptionError : styles.description} id={descriptionId}>
          {description}
        </div>
      )}
    </div>
  );
};
