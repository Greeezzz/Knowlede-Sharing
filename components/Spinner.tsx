import React from 'react';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
}

const Spinner: React.FC<SpinnerProps> = ({ size = 'sm' }) => {
  const sizeMap = {
    sm: '18px',
    md: '32px',
    lg: '48px',
  };

  const style: React.CSSProperties = {
    height: sizeMap[size],
    width: sizeMap[size],
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderTopColor: 'currentColor', // Will inherit color from parent
  };

  return (
    <div className="spinner" style={style} role="status">
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export default Spinner;
