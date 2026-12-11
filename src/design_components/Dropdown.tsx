import {type ReactNode, useEffect, useId, useRef} from 'react';

import {Button} from './Button';
import styles from './Dropdown.module.css';

type DropdownItem = {
  value: string;
  label: ReactNode;
  variant?: 'default' | 'danger';
  disabled?: boolean;
};

type DropdownProps = {
  trigger: ReactNode;
  triggerLabel: string;
  items: DropdownItem[];
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (value: string) => void;
};

export const Dropdown = ({
  defaultOpen = false,
  items,
  onOpenChange,
  onSelect,
  trigger,
  triggerLabel,
}: DropdownProps) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (defaultOpen) {
      panelRef.current?.showPopover();
    }
  }, [defaultOpen]);

  const selectItem = (value: string) => {
    panelRef.current?.hidePopover();
    triggerRef.current?.focus();
    onSelect?.(value);
  };

  return (
    <div className={[styles.dropdown].filter(Boolean).join(' ')}>
      <Button
        aria-controls={panelId}
        aria-label={triggerLabel}
        popoverTarget={panelId}
        ref={triggerRef}
        type="button"
        variant="menuTrigger"
      >
        {trigger}
      </Button>

      <div
        className={styles.panel}
        id={panelId}
        onToggle={(event) => onOpenChange?.(event.newState === 'open')}
        popover="auto"
        ref={panelRef}
      >
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.value}>
              <Button
                disabled={item.disabled}
                onClick={() => selectItem(item.value)}
                type="button"
                variant={item.variant === 'danger' ? 'menuItemDanger' : 'menuItem'}
                fullWidth
              >
                {item.label}
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
