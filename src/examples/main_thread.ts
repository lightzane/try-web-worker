import { Worker } from 'node:worker_threads'

export function mainThread() {
  const scriptUrl = new URL('./worker.ts', import.meta.url)
  const worker = new Worker(scriptUrl)

  const start = performance.now()
  worker.postMessage(10_000_000) // Start the worker with a number to calculate Fibonacci

  worker.on('message', (result: number) => {
    const end = performance.now()
    console.log(
      `Primes(10_000_000) = ${result} (counted in ${(end - start).toFixed(2)} ms)`
    )
    worker.terminate() // Clean up the worker after receiving the result
  })
}
