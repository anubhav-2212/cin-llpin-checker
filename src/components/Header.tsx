import { FileCheck2, LockKeyhole } from 'lucide-react';

export function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <div className="wordmark">
          <span className="wordmark__icon"><FileCheck2 size={21} strokeWidth={1.9} aria-hidden="true" /></span>
          <span>Company ID<span className="wordmark__suffix"> checker</span></span>
        </div>
        <span className="privacy-note">
          <LockKeyhole size={15} strokeWidth={1.8} aria-hidden="true" />
          <span>Private, browser-based</span>
        </span>
      </div>
    </header>
  );
}
