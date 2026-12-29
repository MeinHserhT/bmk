import { beautifyJavaScript, compileBookmarkletSource } from './compileCore'
import type { WorkerRequest, WorkerResponse } from './types'

const workerScope = globalThis as unknown as {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null
  postMessage: (message: WorkerResponse) => void
}

workerScope.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data

  if (msg.type === 'compile') {
    const result = await compileBookmarkletSource(msg.code, msg.title, msg.options)
    workerScope.postMessage({
      type: 'compile-result',
      requestId: msg.requestId,
      result,
    })
    return
  }

  if (msg.type === 'beautify') {
    const result = await beautifyJavaScript(msg.code, true)
    workerScope.postMessage({
      type: 'beautify-result',
      requestId: msg.requestId,
      ok: result.ok,
      code: result.code,
      error: result.error,
    })
  }
}
