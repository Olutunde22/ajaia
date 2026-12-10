import type { ReactNode } from 'react';

function Svg({ children, size = 16 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export const IconDoc = () => (
  <Svg><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h6" /></Svg>
);
export const IconPlus = () => (<Svg><path d="M12 5v14M5 12h14" /></Svg>);
export const IconUpload = () => (<Svg><path d="M12 15V4" /><path d="m7 9 5-5 5 5" /><path d="M5 20h14" /></Svg>);
export const IconDownload = () => (<Svg><path d="M12 4v11" /><path d="m7 10 5 5 5-5" /><path d="M5 20h14" /></Svg>);
export const IconHome = () => (<Svg><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10" /></Svg>);
export const IconChevronRight = () => (<Svg><path d="m9 6 6 6-6 6" /></Svg>);
export const IconClose = () => (<Svg><path d="M6 6l12 12M18 6 6 18" /></Svg>);
export const IconLock = () => (<Svg size={24}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Svg>);
export const IconLogout = () => (<Svg><path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4" /><path d="M16 8l4 4-4 4M20 12H9" /></Svg>);
export const IconBullets = () => (<Svg><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" /></Svg>);
export const IconNumbered = () => (<Svg><path d="M10 6h10M10 12h10M10 18h10" /><path d="M4 5l1.5-1v4M4 14h3l-3 3h3" /></Svg>);
export const IconHistory = () => (<Svg><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" /></Svg>);
