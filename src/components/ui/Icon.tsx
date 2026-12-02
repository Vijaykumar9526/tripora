import React from 'react';

interface IconProps {
  name: string;
  className?: string;
  filled?: boolean;
  size?: number;
}

export const Icon: React.FC<IconProps> = ({
  name,
  className = '',
  filled = false,
  size = 20,
}) => {
  return (
    <span
      aria-hidden="true"
      style={{ fontSize: `${size}px` }}
      className={`material-symbols-rounded ${filled ? 'filled' : ''} ${className}`}
    >
      {name}
    </span>
  );
};
