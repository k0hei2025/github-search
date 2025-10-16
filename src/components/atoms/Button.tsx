import styles from './Button.module.css';
import type { ButtonProps } from '../../types';

const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  disabled = false, 
  type = 'button' 
}: ButtonProps) => {
  const buttonClass = `${styles.button} ${styles[variant]}`;

  return (
    <button
      type={type}
      className={buttonClass}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Button;