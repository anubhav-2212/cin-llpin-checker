import { useCallback, useEffect, useRef, useState } from 'react';
import type { BatchResult } from '../types/identifier';
import type { BatchWorkerResponse } from '../lib/workerProtocol';

export type BatchCheckState =
  | { kind: 'idle' }
  | { kind: 'checking' }
  | { kind: 'complete'; batch: BatchResult }
  | { kind: 'error'; message: string };

/** Owns the lifetime of each check, keeping stale jobs from replacing new results. */
export function useBatchCheck() {
  const activeWorker = useRef<Worker | null>(null);
  const [state, setState] = useState<BatchCheckState>({ kind: 'idle' });

  const stop = useCallback(() => {
    activeWorker.current?.terminate();
    activeWorker.current = null;
  }, []);

  useEffect(() => stop, [stop]);

  const reset = useCallback(() => {
    stop();
    setState({ kind: 'idle' });
  }, [stop]);

  const check = useCallback((input: string) => {
    stop();
    setState({ kind: 'checking' });

    try {
      const worker = new Worker(new URL('../lib/validation.worker.ts', import.meta.url), {
        type: 'module',
      });
      activeWorker.current = worker;

      const finish = (next: BatchCheckState) => {
        if (activeWorker.current !== worker) return;
        stop();
        setState(next);
      };

      worker.onmessage = (event: MessageEvent<BatchWorkerResponse>) => {
        if (event.data.ok) finish({ kind: 'complete', batch: event.data.batch });
        else finish({ kind: 'error', message: event.data.message });
      };
      worker.onerror = () => {
        finish({ kind: 'error', message: 'The checker could not start. Please try again or reload the page.' });
      };
      worker.onmessageerror = () => {
        finish({ kind: 'error', message: 'The results could not be loaded. Please try again.' });
      };
      worker.postMessage(input);
    } catch {
      stop();
      setState({
        kind: 'error',
        message: 'The checker could not start in this browser. Try reloading or using a current browser.',
      });
    }
  }, [stop]);

  return { state, check, reset };
}
