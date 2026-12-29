import type { CompileResult, MinifyOptions, WorkerResponse } from './types'

interface PendingCompile {
  kind: 'compile'
  resolve: (result: CompileResult) => void
}

interface PendingBeautify {
  kind: 'beautify'
  resolve: (result: { ok: boolean; code: string; error?: string }) => void
}

type PendingTask = PendingCompile | PendingBeautify

class MinifierClient {
  private worker: Worker | null = null
  private workerFailed = false
  private nextRequestId = 1
  private pending = new Map<number, PendingTask>()

  private ensureWorker(): Worker | null {
    if (this.workerFailed || typeof Worker === 'undefined') {
      return null
    }
    if (this.worker) return this.worker

    try {
      const worker = new Worker(new URL('./minifier.worker.ts', import.meta.url), {
        type: 'module',
      })
      worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const msg = event.data
        const task = this.pending.get(msg.requestId)
        if (!task) return
        this.pending.delete(msg.requestId)

        if (msg.type === 'compile-result' && task.kind === 'compile') {
          task.resolve(msg.result)
        } else if (msg.type === 'beautify-result' && task.kind === 'beautify') {
          task.resolve({ ok: msg.ok, code: msg.code, error: msg.error })
        }
      }
      worker.onerror = () => {
        this.workerFailed = true
        this.worker?.terminate()
        this.worker = null
      }
      this.worker = worker
      return worker
    } catch {
      this.workerFailed = true
      return null
    }
  }

  async compile(code: string, title: string, options: MinifyOptions): Promise<CompileResult> {
    const worker = this.ensureWorker()
    if (!worker) {
      const { compileBookmarkletSource } = await import('./compileCore')
      return compileBookmarkletSource(code, title, options)
    }

    const requestId = this.nextRequestId++
    return new Promise<CompileResult>((resolve) => {
      this.pending.set(requestId, { kind: 'compile', resolve })
      worker.postMessage({
        type: 'compile',
        requestId,
        code,
        title,
        options,
      })
    })
  }

  async beautify(code: string): Promise<{ ok: boolean; code: string; error?: string }> {
    const worker = this.ensureWorker()
    if (!worker) {
      const { beautifyJavaScript } = await import('./compileCore')
      return beautifyJavaScript(code, true)
    }

    const requestId = this.nextRequestId++
    return new Promise((resolve) => {
      this.pending.set(requestId, { kind: 'beautify', resolve })
      worker.postMessage({
        type: 'beautify',
        requestId,
        code,
      })
    })
  }

  terminate(): void {
    this.worker?.terminate()
    this.worker = null
    this.pending.clear()
  }
}

export const minifierClient = new MinifierClient()
