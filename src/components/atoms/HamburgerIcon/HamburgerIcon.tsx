import React from 'react';
import './HamburgerIcon.css';

type HamburgerIconProps = {
  isOpen: boolean;
  onClick: () => void;
};

export const HamburgerIcon: React.FC<HamburgerIconProps> = ({ isOpen, onClick }) => {
  return (
    <button 
      className={`hamburger-icon ${isOpen ? 'hamburger-icon--open' : ''}`}
      onClick={onClick}
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
    >
      <span className="hamburger-line"></span>
      <span className="hamburger-line"></span>
      <span className="hamburger-line"></span>
    </button>
  );
};