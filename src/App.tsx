import { useRef, useState } from 'react';
import { Info, LoaderCircle } from 'lucide-react';
import { Header } from './components/Header';
import { IdentifierInput } from './components/IdentifierInput';
import { ResultsSummary } from './components/ResultsSummary';
import { ResultsList } from './components/ResultsList';
import { EmptyState } from './components/EmptyState';
import { EXAMPLE_INPUT } from './data/examples';
import { useBatchCheck } from './hooks/useBatchCheck';
import { formatCount } from './components/statusPresentation';

export default function App() {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { state, check, reset } = useBatchCheck();
  const batch = state.kind === 'complete' ? state.batch : null;
  const hasResults = batch !== null && batch.summary.total > 0;
  const emptyError = batch !== null && batch.summary.total === 0;

  function updateInput(value: string) {
    // Old results are not shown as if they belonged to newly edited input.
    setInput(value);
    if (state.kind !== 'idle') reset();
  }

  function replaceInput(value: string) {
    updateInput(value);
    inputRef.current?.focus();
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Header />
      <main id="main-content" className="main-content">
        <div className="page-intro">
          <h1>CIN &amp; LLPIN checker</h1>
          <p>Validate and decode Indian company and LLP identification numbers, all in one place.</p>
        </div>

        <IdentifierInput
          input={input}
          inputRef={inputRef}
          checking={state.kind === 'checking'}
          emptyError={emptyError}
          failure={state.kind === 'error' ? state.message : null}
          onChange={updateInput}
          onExamples={() => replaceInput(EXAMPLE_INPUT)}
          onClear={() => replaceInput('')}
          onCheck={() => check(input)}
        />

        <div className="results-region">
          <div className="sr-only" role="status" aria-live="polite">
            {state.kind === 'checking' ? 'Checking identifiers.' : hasResults
              ? `Checked ${formatCount(batch.summary.total)} identifiers. ${formatCount(batch.summary.valid)} valid, ${formatCount(batch.summary.needsVerification)} need verification, ${formatCount(batch.summary.invalid)} invalid.`
              : ''}
          </div>
          {state.kind === 'checking' ? (
            <div className="empty-state checking-state">
              <LoaderCircle size={26} className="spin" aria-hidden="true" />
              <h3>Checking identifiers</h3>
              <p>Your results will appear here.</p>
            </div>
          ) : hasResults ? (
            <>
              <ResultsSummary summary={batch.summary} />
              <ResultsList batch={batch} />
            </>
          ) : (
            <EmptyState />
          )}
        </div>

        <footer className="scope-footer">
          <Info size={17} strokeWidth={1.8} aria-hidden="true" />
          <p><strong>Format validation only.</strong> This checks format; it does not verify that a company or LLP exists in MCA records.</p>
        </footer>
      </main>
    </div>
  );
}
