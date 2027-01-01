import { processBatch } from './processBatch';
import type { BatchWorkerResponse } from './workerProtocol';

// The engine stays the single source of truth; the worker only transports data.
self.addEventListener('message', (event: MessageEvent<string>) => {
  let response: BatchWorkerResponse;
  try {
    response = { ok: true, batch: processBatch(event.data) };
  } catch {
    response = { ok: false, message: 'The identifiers could not be checked. Please try again.' };
  }
  self.postMessage(response);
});
