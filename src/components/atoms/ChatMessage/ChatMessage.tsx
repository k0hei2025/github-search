import React from 'react';
import './ChatMessage.css';
import type { ChatMessage as ChatMessageType } from '../../../types/RepoGpt.types';

type ChatMessageProps = {
  message: ChatMessageType;
};

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <div className={`chat-message chat-message--${message.role}`}>
      <div className="chat-message-header">
        <span className="chat-message-role">
          {message.role === 'user' ? 'You' : 'AI Assistant'}
        </span>
        <span className="chat-message-time">{formatTime(message.timestamp)}</span>
      </div>
      <div className="chat-message-content">{message.content}</div>
    </div>
  );
};