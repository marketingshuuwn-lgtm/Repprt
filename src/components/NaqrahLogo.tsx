import React from 'react';

interface NaqrahLogoProps {
  className?: string;
  size?: number;
}

export const NaqrahLogo: React.FC<NaqrahLogoProps> = ({ className = '', size = 28 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" fill="#194c3c" />
      <circle cx="14.5" cy="14.5" r="4.5" fill="#d4ef9a" opacity="0.28" />
      <circle cx="14.5" cy="14.5" r="2.2" fill="#d4ef9a" />
      <path
        d="M15.5 15.5L25.5 19.3L21.3 21.1L19.5 25.3L15.5 15.5Z"
        fill="#fafbf7"
        stroke="#fafbf7"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
};
