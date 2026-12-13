import {Checkbox} from './Checkbox';
import styles from './TodoItem.module.css';

import type {ReactNode} from 'react';

type TodoItemProps = {
  title: ReactNode;
  identifier?: ReactNode;
  description?: ReactNode;
  checkboxLabel: string;
  completed: boolean;
  rightSlotContent?: ReactNode;
  onCheckboxClick: (completed: boolean) => void;
  onCenterContentClick?: () => void;
};

export const TodoItem = ({
  checkboxLabel,
  completed,
  description,
  identifier,
  onCheckboxClick,
  onCenterContentClick,
  rightSlotContent,
  title,
}: TodoItemProps) => (
  <div className={styles.item} data-completed={completed}>
    <Checkbox
      aria-label={checkboxLabel}
      checked={completed}
      onChange={(event) => onCheckboxClick(event.currentTarget.checked)}
    />

    <div
      className={styles.content}
      data-openable={onCenterContentClick ? true : undefined}
      onClick={onCenterContentClick}
    >
      <div className={styles.heading}>
        <span className={styles.title}>{title}</span>

        {identifier != null && <code className={styles.identifier}>{identifier}</code>}
      </div>

      {description != null && <p className={styles.description}>{description}</p>}
    </div>

    {rightSlotContent && <div className={styles.actions}>{rightSlotContent}</div>}
  </div>
);
