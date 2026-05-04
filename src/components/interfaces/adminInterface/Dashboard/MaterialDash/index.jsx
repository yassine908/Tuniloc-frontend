import React from 'react';
import classnames from 'classnames';
import './tuniloc-bridge.css';

/**
 * Card – Material Dashboard style card wrapper
 * Usage: <Card className="..." style={{ ... }}>...</Card>
 */
export function Card({ children, className, style }) {
  return (
    <div className={classnames('tl-md-card', className)} style={style}>
      {children}
    </div>
  );
}

/**
 * CardHeader – can be used as a floating icon (stats) or full-width band (charts)
 *
 * Props:
 *   colorClass  – 'primary' | 'info' | 'success' | 'warning' | 'danger' | 'purple'
 *   icon        – boolean: use floating icon mode (stats cards)
 *   stats       – alias for icon (kept for API compat)
 *   className   – extra classes
 *   style       – extra styles
 */
export function CardHeader({ children, colorClass = 'primary', icon, stats, className, style }) {
  const floating = icon || stats;

  return (
    <div
      className={classnames(
        floating ? 'tl-md-card-header-icon' : 'tl-md-card-header',
        `tl-md-header-${colorClass}`,
        className,
      )}
      style={style}
    >
      {children}
    </div>
  );
}

/**
 * CardBody – main content area of a card
 */
export function CardBody({ children, className, style }) {
  return (
    <div className={classnames('tl-md-card-body', className)} style={style}>
      {children}
    </div>
  );
}

/**
 * CardFooter – bottom strip, usually shows stats / update time
 */
export function CardFooter({ children, className, style }) {
  return (
    <div className={classnames('tl-md-card-footer', className)} style={style}>
      {children}
    </div>
  );
}
