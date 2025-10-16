import { KeyboardEvent } from 'react';
import styles from './Input.module.css';
import type { InputProps } from '../../types';

const Input = ({ 
  placeholder, 
  value, 
  onChange, 
  onSubmit, 
  disabled = false, 
  type = 'text' 
}: InputProps) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && onSubmit) {
      onSubmit();
    }
  };

  const inputClass = type === 'search' 
    ? `${styles.input} ${styles.searchInput}` 
    : styles.input;

  return (
    <input
      type={type}
      className={inputClass}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      disabled={disabled}
    />
  );
};

export default Input;