// ! Note: Rust naming convention is snake_case!
use super::count_primes; // This imports the function we want to test

#[cfg(test)] // This tells Rust: "Only compile this part when running tests"
mod external_tests_too {
    use super::*; // This imports the function from above

    #[test]
    fn test_count_primes_basics() {
        assert_eq!(count_primes(0), 0);
        assert_eq!(count_primes(1), 0);
        assert_eq!(count_primes(2), 1);
        assert_eq!(count_primes(3), 2);
    }

    #[test]
    fn test_count_primes_larger() {
        assert_eq!(count_primes(10), 4);
        assert_eq!(count_primes(20), 8);
        assert_eq!(count_primes(100), 25);
    }
}
