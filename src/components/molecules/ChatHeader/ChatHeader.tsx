import React from 'react';
import './ChatHeader.css';
import type { RepoContext } from '../../../types/RepoGpt.types';

type ChatHeaderProps = {
  repoContext: RepoContext;
  onClose: () => void;
};

export const ChatHeader: React.FC<ChatHeaderProps> = ({ repoContext, onClose }) => {
  return (
    <div className="chat-header">
      <div className="chat-header-info">
        <h3 className="chat-header-title">
          Chat with {repoContext.owner}/{repoContext.name}
        </h3>
        <p className="chat-header-subtitle">
          {repoContext.language} • {repoContext.stars} ⭐
        </p>
      </div>
      <button className="chat-header-close" onClick={onClose}>
        ✕
      </button>
    </div>
  );
};