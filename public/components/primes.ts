import { countPrimes } from '@/shared/utils/count-primes'
import ms from 'ms'
import Loader from '~/components/loader'

export default function PrimesComponent() {
  let isCounting = false
  let isRustCounting = false
  let inputLimit = 0

  let rustCounter = 0 // button clicked
  let jsCounter = 0 // button clicked
  let rustDuration = 0 // accumulated duration for Rust worker
  let jsDuration = 0 // accumulated duration for JS worker

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('pButton').addEventListener('click', handleCount)
    document
      .getElementById('pWorkerButton')!
      .addEventListener('click', handleCountWithWorker)
    document
      .getElementById('pRustWorkerButton')!
      .addEventListener('click', handleCountWithRustWorker)
    document.getElementById('ping')!.addEventListener('click', handlePing)

    const input = document.getElementById('pInput') as HTMLInputElement
    inputLimit = parseInt(input.max)
    input.addEventListener('change', resetDurations)

    getWinner()
  })

  function resetDurations(ev: Event) {
    if (ev.target) {
      const input = ev.target as HTMLInputElement
      const n = parseInt(input.value)
      if (n !== inputLimit) {
        inputLimit = n
        rustCounter = 0
        jsCounter = 0
        rustDuration = 0
        jsDuration = 0
        getWinner()
      }
    }
  }

  function getWinner() {
    const winnerDiv = document.getElementById('winner')
    if (rustDuration === 0 || jsDuration === 0) {
      winnerDiv.textContent = 'Run both 🐇🦀 tests to see the winner! '
      return
    }
    if (rustDuration < jsDuration) {
      winnerDiv.textContent = '🦀 Rust worker wins!'
    } else if (jsDuration < rustDuration) {
      winnerDiv.textContent = '🐇 JS worker wins!'
    } else {
      winnerDiv.textContent = "It's a tie!"
    }
  }

  function getStates(rust = false) {
    const input = document.getElementById('pInput') as HTMLInputElement
    const result = document.getElementById(rust ? 'rustPResult' : 'pResult')
    const loader = document.getElementById(rust ? 'rustLoader' : 'loader')
    loader.style.display = 'block'

    // Add max so that it doesn't freeze the browser for too long. In a real app, you'd want to handle this more gracefully.
    const max = parseInt(input.max)
    const n = parseInt(input.value)

    // How to know what's the max without hardcoding it in the component?

    if (n > max) {
      result.textContent = `Please enter a number less than or equal to ${max}.`
      loader.style.display = 'none'
      return
    }

    if (isNaN(n) || n < 0) {
      result.textContent = 'Please enter a non-negative integer.'
      loader.style.display = 'none'
      return
    }

    const logo = rust ? '🦀' : '🐇'

    result.textContent = `${logo} Counting primes(${n})...`

    return { n, result, loader }
  }

  function handleCount(_ev: PointerEvent) {
    if (isCounting) return

    isCounting = true

    const { n, result, loader } = getStates()
    const start = performance.now()

    // This will block the UI for large n, demonstrating the need for a Web Worker
    setTimeout(() => {
      const primeCount = countPrimes(n)
      const end = performance.now()
      result.textContent = `Primes(${n}) = ${primeCount} (counted in ${(end - start).toFixed(2)} ms)`
      loader.style.display = 'none'
      isCounting = false
    }, 10)
  }

  function handleCountWithWorker(ev: PointerEvent) {
    if (isCounting) return

    isCounting = true
    jsCounter++

    const text = (ev.target as HTMLButtonElement).textContent.replace(
      / \(\d+\)$/,
      ''
    ) // Remove existing count if present
    ;(ev.target as HTMLButtonElement).textContent = `${text} (${jsCounter})`

    const { n, result, loader } = getStates()

    const scriptUrl = new URL('../worker.ts', import.meta.url)
    const worker = new Worker(scriptUrl, {
      type: 'module', // Prevents Uncaught SyntaxError: Cannot use import statement outside a module
      // The equivalent solution in Node.js Worker is to use relative path and `.ts` extension
    })
    const start = performance.now()

    worker.postMessage(n)
    worker.onmessage = (e: MessageEvent<number>) => {
      const end = performance.now()
      const duration = (end - start).toFixed(2)
      jsDuration += parseInt(duration)

      result.textContent = `🐇 Primes(${n}) = ${e.data} (counted in ${ms(+duration)})`
      loader.style.display = 'none'
      worker.terminate()
      isCounting = false

      getWinner()
    }
  }

  function handleCountWithRustWorker(ev: PointerEvent) {
    if (isRustCounting) return

    isRustCounting = true
    rustCounter++

    const text = (ev.target as HTMLButtonElement).textContent.replace(
      / \(\d+\)$/,
      ''
    ) // Remove existing count if present
    ;(ev.target as HTMLButtonElement).textContent = `${text} (${rustCounter})`

    const { n, result, loader } = getStates(true)

    const scriptUrl = new URL('../rust-wasm-worker.ts', import.meta.url)
    const worker = new Worker(scriptUrl, {
      type: 'module', // Prevents Uncaught SyntaxError: Cannot use import statement outside a module
      // The equivalent solution in Node.js Worker is to use relative path and `.ts` extension
    })
    const start = performance.now()

    worker.postMessage(n)
    worker.onmessage = (e: MessageEvent<WorkerMessage>) => {
      const end = performance.now()
      const duration = (end - start).toFixed(2)
      rustDuration += parseInt(duration)

      if (e.data.error) {
        result.textContent = `Error: ${e.data.error}`
      } else {
        result.textContent = `🦀 Primes(${n}) = ${e.data.result} (counted in ${ms(+duration)})`
      }
      loader.style.display = 'none'
      worker.terminate()
      isRustCounting = false

      getWinner()
    }
  }

  function handlePing() {
    const pingResult = document.getElementById('pingResult')
    pingResult.textContent = window.crypto.randomUUID()
  }

  return /* html */ `<div>
        <h2>Primes Counter</h2>
        <p style="color: red; font-weight: bold;">⚠️ CAUTION: Counting large prime numbers may freeze the UI.</p>
        <p style="color: green; font-weight: bold;">✅ TIP: Use the Worker to keep the UI responsive.</p>
        <input type="number" id="pInput" value="500000000" min="1" max="Infinity" placeholder="Enter n" />
        <button id="pButton">⚠️ Count without Worker</button>
        <button id="pWorkerButton">🐇 Count with Worker</button>
        <button id="pRustWorkerButton">🦀 Count with Rust Worker</button>
        <div style="display: flex; align-items: center; margin-top: 10px; gap: 0.5rem;">
            <div id="loader" style="display: none;">${Loader()}</div>
            <p id="pResult"></p>
        </div>
        <div style="display: flex; align-items: center; margin-top: 10px; gap: 0.5rem;">
            <div id="rustLoader" style="display: none;">${Loader()}</div>
            <p id="rustPResult"></p>
        </div>

        <div id="winner"></div>
        <div>Note: Duration is accumulated over multiple runs on the given input.</div>

        <p>Click button below to check if the UI is still responsive while counting primes.</p>
        <button id="ping">Ping</button>
        <p id="pingResult"></p>
    </div>`
}
