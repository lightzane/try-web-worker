import { parentPort } from 'node:worker_threads'

// Must be relative path and include file extension for Worker to recognize it as a module
import { countPrimes } from '../shared/utils/count-primes.ts' // also see tsconfig.server.json
// The equivalent solution in Web Worker is to set `type: 'module'` in the Worker constructor options

parentPort.on('message', (n: number) => {
  const result = countPrimes(n)
  parentPort.postMessage(result)
})
