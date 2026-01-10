import type { ButtonProps } from './types';
import styles from './Button.module.scss';

export const Button = ({
  variant = 'primary',
  size = 'medium',
  isLoading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) => {
  const classNames = [
    styles.button,
    styles[variant],
    styles[size],
    isLoading && styles.loading,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      className={classNames}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
