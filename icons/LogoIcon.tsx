import React from 'react';

// Replaces the generic 'info' icon with the brand logo.
// The logo combines a speech bubble and a magnifying glass to represent "Clarity Hub".
export const LogoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* The main shape combines a speech bubble and the magnifying glass handle. */}
    <path
      d="M16.34,17.77L20.8,22.23C21.39,22.82 22.34,22.36 22.34,21.51V21.51C22.34,20.9 22,20.35 21.5,20L17,15.5C18.2,14.1 19,12.39 19,10.5C19,6.36 15.64,3 11.5,3H5C3.34,3 2,4.34 2,6V12C2,13.66 3.34,15 5,15H7.45L4.41,18.04C3.83,18.62 4.22,19.59 5.01,19.59H9.27C11.5,19.59 14.12,18.9 16.34,17.77Z"
      fill="#222F49"
    />
    {/* The teal lens of the magnifying glass. */}
    <circle cx="11.5" cy="9.5" r="5" fill="#419D9A" />
    {/* The sparkle inside the lens. */}
    <path
      d="M11.5 6L12.5 8.5L15 9.5L12.5 10.5L11.5 13L10.5 10.5L8 9.5L10.5 8.5Z"
      fill="white"
    />
  </svg>
);
