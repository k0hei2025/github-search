import React, { useState, useEffect } from 'react';
import './ChatPanel.css';
import { ChatHeader } from '../../molecules/ChatHeader/ChatHeader';
import { ChatMessageList } from '../../molecules/ChatMessageList/ChatMessageList';
import { ChatInput } from '../../atoms/ChatInput/ChatInput';
import { createChatSession, sendMessage, getSession } from '../../../services/repogpt/RepoGptService';
import type { ChatSession } from '../../../types/RepoGpt.types';

type ChatPanelProps = {
  isOpen: boolean;
  onClose: () => void;
  owner: string;
  repoName: string;
};

export const ChatPanel: React.FC<ChatPanelProps> = ({ isOpen, onClose, owner, repoName }) => {
  const [session, setSession] = useState<ChatSession | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && owner && repoName) {
      initializeChat();
    }
  }, [isOpen, owner, repoName]);

  const initializeChat = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const newSession = await createChatSession(owner, repoName);
      setSession(newSession);
    } catch (err) {
      setError('Failed to initialize chat session');
      console.error('Chat initialization error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!session || !inputValue.trim() || isLoading) return;

    const messageText = inputValue.trim();
    setInputValue('');
    setIsLoading(true);
    setError(null);

    try {
      await sendMessage(session.id, messageText);
      const updatedSession = getSession(session.id);
      if (updatedSession) {
        setSession(updatedSession);
      }
    } catch (err) {
      setError('Failed to send message. Please try again.');
      console.error('Send message error:', err);
      // Restore input on error
      setInputValue(messageText);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="chat-panel-overlay">
      <div className="chat-panel">
        {session ? (
          <>
            <ChatHeader repoContext={session.repoContext} onClose={onClose} />
            <ChatMessageList messages={session.messages} isLoading={isLoading} />
            {error && <div className="chat-error">{error}</div>}
            <ChatInput
              value={inputValue}
              onChange={setInputValue}
              onSubmit={handleSendMessage}
              disabled={isLoading}
            />
          </>
        ) : (
          <div className="chat-loading">
            <p>Initializing chat...</p>
          </div>
        )}
      </div>
    </div>
  );
};