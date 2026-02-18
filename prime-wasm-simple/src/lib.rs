use wasm_bindgen::prelude::*;

// If you want to count primes up to a large number fast,
// you shouldn't use is_prime in a loop.
// You should use the:
// ** Sieve of Eratosthenes **
// In the Sieve, instead of checking if each number is prime,
//  you find a prime (like 2) and "cross out" all its multiples (4, 6, 8...).
// It is thousands of times faster for large numbers!

#[wasm_bindgen] // This line tells Rust: "Expose this function to JavaScript"
pub fn count_primes(limit: u64) -> u64 {
    if limit < 2 {
        return 0;
    }

    let limit_usize = limit as usize;
    let size = (limit_usize / 8) + 1;
    let mut is_not_prime = vec![0u8; size];

    let sqrt_limit = (limit as f64).sqrt() as u64;

    for p in 2..=sqrt_limit {
        let p_usize = p as usize;
        // Check if p is prime: (byte >> bit) & 1 == 0
        if (is_not_prime[p_usize >> 3] & (1 << (p_usize & 7))) == 0 {
            let mut i = p * p;
            while i <= limit {
                let i_usize = i as usize;
                // Mark as not prime: byte |= (1 << bit)
                is_not_prime[i_usize >> 3] |= 1 << (i_usize & 7);
                i += p;
            }
        }
    }

    let mut count: u64 = 0;
    for p in 2..=limit {
        let p_usize = p as usize;
        if (is_not_prime[p_usize >> 3] & (1 << (p_usize & 7))) == 0 {
            count += 1;
        }
    }
    count
}

// --- The Internal Tests ---
// This part only runs when you type 'cargo test'
#[cfg(test)] // This tells Rust: "Only compile this part when running tests"
mod internal_tests {
    use super::*; // Imports the function from above

    #[test]
    fn check_math() {
        assert_eq!(count_primes(5), 3); // inclusive of 5, the primes are 2, 3, 5
        assert_eq!(count_primes(10), 4);
    }
}

// --- The External Tests ---
// This tells Rust: "Look for a file named fib_tests.rs and include it"
// We wrap it in #[cfg(test)] so it only exists when you are testing!
#[cfg(test)]
#[path = "tests/lib.rs"] // This tells Rust: "Stop looking for mod.rs, use this file instead!"
mod tests; // The folder name 'tests' is just a convention, you could call it anything!

#[cfg(test)]
mod lib_test; // This tells Rust: "Look for a file named lib_test.rs and include it"
