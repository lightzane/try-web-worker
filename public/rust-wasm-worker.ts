import init, { count_primes } from '~/pkg/prime_wasm_simple.js'

// Explicitly type 'self' for better autocomplete
const ctx: Worker = self as any

ctx.onmessage = async (e: MessageEvent<bigint>) => {
  const n = e.data

  try {
    // We only NEED to do this once, but calling it multiple times is safe.
    await init()
  } catch (err) {
    console.error('Failed to initialize WASM module:', err)
    ctx.postMessage({ error: 'Failed to initialize WASM module' })
    return
  }

  // Call the Rust function just like a normal JS function
  // Remember: this now returns a BigInt because it's a u64!
  const result = count_primes(BigInt(n))
  ctx.postMessage({ result })
}
