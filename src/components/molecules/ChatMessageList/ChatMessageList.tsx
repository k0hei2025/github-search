import React, { useRef, useEffect } from 'react';
import './ChatMessageList.css';
import { ChatMessage } from '../../atoms/ChatMessage/ChatMessage';
import type { ChatMessage as ChatMessageType } from '../../../types/RepoGpt.types';

type ChatMessageListProps = {
  messages: ChatMessageType[];
  isLoading?: boolean;
};

export const ChatMessageList: React.FC<ChatMessageListProps> = ({ messages, isLoading = false }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="chat-message-list">
      {messages.length === 0 && (
        <div className="chat-message-empty">
          <p>Start a conversation about this repository!</p>
          <p>You can ask about:</p>
          <ul>
            <li>Code structure and architecture</li>
            <li>Technologies and frameworks used</li>
            <li>How to contribute or use the project</li>
            <li>Specific files or features</li>
          </ul>
        </div>
      )}
      
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} />
      ))}
      
      {isLoading && (
        <div className="chat-message-loading">
          <div className="chat-loading-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      )}
      
      <div ref={messagesEndRef} />
    </div>
  );
};