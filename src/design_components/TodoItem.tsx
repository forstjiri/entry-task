import {Checkbox} from './Checkbox';
import styles from './TodoItem.module.css';

import type {ReactNode} from 'react';

type TodoItemProps = {
  title: ReactNode;
  identifier?: ReactNode;
  description?: ReactNode;
  checkboxLabel: string;
  completed: boolean;
  actions?: ReactNode;
  onCompletedChange: (completed: boolean) => void;
  onOpen?: () => void;
};

export const TodoItem = ({
  actions,
  checkboxLabel,
  completed,
  description,
  identifier,
  onCompletedChange,
  onOpen,
  title,
}: TodoItemProps) => (
  <li className={styles.item} data-completed={completed}>
    <Checkbox
      aria-label={checkboxLabel}
      checked={completed}
      onChange={(event) => onCompletedChange(event.currentTarget.checked)}
    />

    <div className={styles.content}>
      <div className={styles.heading}>
        {onOpen ? (
          <button className={styles.open} onClick={onOpen} type="button">
            {title}
          </button>
        ) : (
          <span className={styles.title}>{title}</span>
        )}

        {identifier != null && <code className={styles.identifier}>{identifier}</code>}
      </div>

      {description != null && <p className={styles.description}>{description}</p>}
    </div>

    {actions && <div className={styles.actions}>{actions}</div>}
  </li>
);
