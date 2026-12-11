import styles from './Card.module.css';

import type {HTMLAttributes, ReactNode} from 'react';

type CardProps = Pick<
  HTMLAttributes<HTMLDivElement>,
  'id' | 'className' | 'role' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'
> & {
  children?: ReactNode;
};

export const Card = ({className, ...props}: CardProps) => (
  <div {...props} className={[styles.card, className].filter(Boolean).join(' ')} />
);
