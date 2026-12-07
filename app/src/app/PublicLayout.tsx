import type { ReactNode } from 'react';
import './shell.css';

export interface PublicLayoutProps {
  children: ReactNode;
  /** Monogram letter in the seal square, e.g. "L". */
  brandMark?: string;
  /** Spaced wordmark, e.g. "LUMINOS". */
  brandName?: string;
  footer?: ReactNode;
}

/** Customer / technician link pages: single column, no navigation, max 480px (P2-04). */
export function PublicLayout({ children, brandMark = 'L', brandName = 'LUMINOS', footer }: PublicLayoutProps) {
  return (
    <div className="public">
      <div className="public__col">
        <header className="public__brand">
          <span aria-hidden className="public__mark">{brandMark}</span>
          <span className="public__name">{brandName}</span>
        </header>
        <main className="public__main">{children}</main>
        {footer && <footer className="public__footer t-caption">{footer}</footer>}
      </div>
    </div>
  );
}
