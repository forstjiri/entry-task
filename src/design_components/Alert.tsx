import styles from './Alert.module.css';

import type {ReactNode} from 'react';

type AlertProps = {
  children: ReactNode;
  className?: string;
  type: 'error';
};

export function Alert({children, className, type}: AlertProps) {
  return (
    <p className={[styles.alert, styles[type], className].filter(Boolean).join(' ')} role="alert">
      {children}
    </p>
  );
}
