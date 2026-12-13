import styles from './Button.module.css';

import type {ButtonHTMLAttributes, ReactNode, Ref} from 'react';

type ButtonProps = Pick<
  ButtonHTMLAttributes<HTMLButtonElement>,
  | 'type'
  | 'disabled'
  | 'onClick'
  | 'title'
  | 'value'
  | 'aria-label'
  | 'aria-controls'
  | 'aria-disabled'
  | 'aria-pressed'
  | 'popoverTarget'
> & {
  ref?: Ref<HTMLButtonElement>;
  children?: ReactNode;
  variant?:
    | 'primary'
    | 'secondary'
    | 'danger'
    | 'icon'
    | 'menuTrigger'
    | 'menuItem'
    | 'menuItemDanger'
    | 'inputAction';
  fullWidth?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
};

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: styles.buttonPrimary,
  secondary: styles.buttonSecondary,
  danger: styles.buttonDanger,
  icon: styles.buttonIcon,
  menuTrigger: styles.buttonMenuTrigger,
  menuItem: styles.buttonMenuItem,
  menuItemDanger: styles.buttonMenuItemDanger,
  inputAction: styles.buttonInputAction,
};

export const Button = ({
  children,
  disabled,
  onClick,
  endIcon,
  fullWidth = false,
  startIcon,
  variant = 'primary',
  ...props
}: ButtonProps) => (
  <button
    {...props}
    onClick={disabled ? undefined : onClick}
    disabled={disabled}
    className={[styles.button, variantClasses[variant], fullWidth && styles.fullWidth]
      .filter(Boolean)
      .join(' ')}
  >
    {startIcon}
    {children}
    {endIcon}
  </button>
);
