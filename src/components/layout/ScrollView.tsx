import React from 'react';

interface ScrollViewProps {
  children: React.ReactNode;
  className?: string;
  contentContainerClassName?: string;
  contentContainerStyle?: React.CSSProperties;
  style?: React.CSSProperties;
  showsVerticalScrollIndicator?: boolean;
  bounces?: boolean;
  keyboardShouldPersistTaps?: 'always' | 'never' | 'handled';
  id?: string;
}

/**
 * React Native-inspired ScrollView component.
 * Solves scrolling truncation, nested scroll traps, and ensures content containers
 * cleanly flex and scroll on desktop browsers and mobile touch screens alike.
 */
export const ScrollView: React.FC<ScrollViewProps> = ({
  children,
  className = '',
  contentContainerClassName = '',
  contentContainerStyle = {},
  style = {},
  showsVerticalScrollIndicator = true,
  bounces = true,
  id,
}) => {
  return (
    <div
      id={id}
      className={`flex-1 w-full overflow-y-auto overflow-x-hidden touch-pan-y overscroll-contain ${
        showsVerticalScrollIndicator ? 'custom-scrollbar' : 'no-scrollbar'
      } ${className}`}
      style={{
        WebkitOverflowScrolling: 'touch',
        ...style,
      }}
    >
      <div
        className={`w-full min-h-full flex flex-col ${contentContainerClassName}`}
        style={contentContainerStyle}
      >
        {children}
      </div>
    </div>
  );
};
