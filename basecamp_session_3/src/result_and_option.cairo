fn find_event(x: u32) -> Option<u32> {
    if x % 2 == 0 {
       Option::Some(x)
    } else {
        Option::None
    }
}

fn divide(a: u32, b: u32) -> Result<u32, ByteArray> {
    if b == 0 {
        Result::Err("Can't division by zero")
    }
    else {
        Result::Ok(a / b)
    }
}
#[cfg(test)]
mod test {
    use super::*;

    #[test]
    fn test_divide_by_zero_should_fail() {
        let result: Result<u32, ByteArray> = divide(10, 0);
        assert!(result.is_err());
      

        
    }

    #[test]
    fn test_divide_by_zero_fail_1() {
        let a = divide(10, 2);
        assert!(a.is_ok());
        assert!(a.unwrap() == 5);

        let b = divide(10, 0);
        assert!(b.is_err());

    }

        #[test]
    fn test_divide_by_zero_fail_match() {
        let result = divide(10, 0);
       match result {
        Result::Ok(_) => assert!(false),
        Result::Err(_) => assert!(true),
       }
    }

          #[test]
    fn test_divide_by_zero_fail_match_error() {
        let result = divide(10, 0);
         match result {
          Result::Ok(_) => assert!(false),
          Result::Err(error) => assert!(error == "Can't division by zero"),
         }
     }

               #[test]
    fn test_divide_by_zero_fail_match_shorthand() {
        let result = divide(10, 0);
         match result {
            Ok(_) => assert!(false),
            Err(_) => assert!(true),
             }
            }

         #[test]
        fn test_divide_by_zero_should_error_match_default() {
        let result = divide(10, 0);
         match result {
            Err(_) => assert!(true),
            _ => assert!(false),
         }
        }
    }
