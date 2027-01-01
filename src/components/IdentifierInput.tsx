import { ArrowRight, FileText, LoaderCircle, Trash2 } from 'lucide-react';
import type { ClipboardEvent, FormEvent, RefObject } from 'react';

interface Props {
  input: string;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  checking: boolean;
  emptyError: boolean;
  failure: string | null;
  onChange: (value: string) => void;
  onCheck: () => void;
  onExamples: () => void;
  onClear: () => void;
}

export function IdentifierInput({
  input, inputRef, checking, emptyError, failure, onChange, onCheck, onExamples, onClear,
}: Props) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onCheck();
  }

  function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const clipboardText = event.clipboardData.getData('text/plain');
    // Large multiline pastes can be slow via native incremental insertion.
    // Insert the text in one operation, retaining the selection/caret.
    // Leave ordinary pastes and their normal native undo behavior alone.
    if (clipboardText.length < 10_000) return;
    event.preventDefault();
    const field = event.currentTarget;
    field.setRangeText(clipboardText, field.selectionStart, field.selectionEnd, 'end');
    onChange(field.value);
  }

  return (
    <form className="input-panel surface" onSubmit={submit} aria-label="Check company identifiers" aria-busy={checking}>
      <div className="input-panel__heading">
        <div>
          <label htmlFor="identifiers" className="input-label">Company identifiers</label>
          <p className="input-help" id="input-help">Paste one CIN or LLPIN per line.</p>
        </div>
        <button className="button button--secondary examples-button" type="button" onClick={onExamples}>
          <FileText size={17} strokeWidth={1.8} aria-hidden="true" />
          Try examples
        </button>
      </div>

      <textarea
        id="identifiers"
        ref={inputRef}
        className="identifier-input"
        name="identifiers"
        value={input}
        onChange={event => onChange(event.target.value)}
        onPaste={handlePaste}
        placeholder={'L17110MH1973PLC019786\nAAA-1234'}
        rows={7}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        aria-describedby={emptyError ? 'input-help input-error' : 'input-help'}
        aria-invalid={emptyError || undefined}
      />

      {emptyError && (
        <p className="form-message form-message--error" id="input-error" role="alert">
          Enter at least one CIN or LLPIN before checking.
        </p>
      )}
      {failure && <p className="form-message form-message--error" role="alert">{failure}</p>}

      <div className="input-panel__actions">
        <span className="input-hint">Supports mixed lists of CINs and LLPINs.</span>
        <div className="action-buttons">
          <button type="button" className="button button--quiet" onClick={onClear} disabled={!input && !checking && !emptyError && !failure}>
            <Trash2 size={16} strokeWidth={1.8} aria-hidden="true" /> Clear
          </button>
          <button type="submit" className="button button--primary check-button" disabled={checking}>
            {checking ? (
              <><LoaderCircle size={18} className="spin" aria-hidden="true" /> Checking…</>
            ) : (
              <>Check identifiers <ArrowRight size={18} strokeWidth={2} aria-hidden="true" /></>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
