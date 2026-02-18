import { countPrimes } from '@/shared/utils/count-primes'

// Explicitly type 'self' for better autocomplete
const ctx: Worker = self as any

ctx.onmessage = (e: MessageEvent<number>) => {
  const num = e.data
  const result = countPrimes(num)

  ctx.postMessage(result) // Send the result back to the main thread
}
