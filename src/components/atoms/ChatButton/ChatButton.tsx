import React from 'react';
import './ChatButton.css';

type ChatButtonProps = {
  onClick: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
};

export const ChatButton: React.FC<ChatButtonProps> = ({ onClick, disabled = false, variant = 'primary' }) => {
  return (
    <button 
      className={`chat-button chat-button--${variant}`}
      onClick={onClick}
      disabled={disabled}
    >
      💬 Chat with Repo
    </button>
  );
};