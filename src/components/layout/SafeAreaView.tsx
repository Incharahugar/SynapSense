import React from 'react';

interface SafeAreaViewProps {
  children: React.ReactNode;
  className?: string;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  style?: React.CSSProperties;
}

/**
 * React Native-inspired SafeAreaView component for web/mobile hybrid viewports.
 * Guarantees content is never clipped by device notches, mobile address bars, or system toolbars.
 */
export const SafeAreaView: React.FC<SafeAreaViewProps> = ({
  children,
  className = '',
  edges = ['top', 'bottom', 'left', 'right'],
  style = {},
}) => {
  const topPad = edges.includes('top') ? 'pt-[env(safe-area-inset-top,0px)]' : '';
  const bottomPad = edges.includes('bottom') ? 'pb-[env(safe-area-inset-bottom,0px)]' : '';
  const leftPad = edges.includes('left') ? 'pl-[env(safe-area-inset-left,0px)]' : '';
  const rightPad = edges.includes('right') ? 'pr-[env(safe-area-inset-right,0px)]' : '';

  return (
    <div
      className={`w-full min-h-screen flex flex-col flex-1 ${topPad} ${bottomPad} ${leftPad} ${rightPad} ${className}`}
      style={{
        minHeight: '100dvh',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
