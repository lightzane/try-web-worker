export function countPrimes(limit: number): bigint {
  const lim = BigInt(limit)
  if (lim < 2n) return 0n

  const size = Math.floor(Number(lim) / 8) + 1
  const isNotPrime = new Uint8Array(size)

  const sqrtLimit = BigInt(Math.floor(Math.sqrt(Number(lim))))

  for (let p = 2n; p <= sqrtLimit; p++) {
    const pIdx = Number(p)
    // Bitwise logic in JS works on 32-bit ints, but indices can be larger
    if (!(isNotPrime[pIdx >> 3] & (1 << (pIdx & 7)))) {
      for (let i = p * p; i <= lim; i += p) {
        const iIdx = Number(i)
        isNotPrime[iIdx >> 3] |= 1 << (iIdx & 7)
      }
    }
  }

  let count = 0n
  for (let p = 2n; p <= lim; p++) {
    const pIdx = Number(p)
    if (!(isNotPrime[pIdx >> 3] & (1 << (pIdx & 7)))) {
      count++
    }
  }
  return count
}
