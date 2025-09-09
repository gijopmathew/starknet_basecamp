#[cfg(test)]
mod test {
    mod simple_enum {

        #[derive(PartialEq, Drop)]

        enum Error {
            DivideByZero,
            DividendSmallerThanDivisor,
            InexactDivision,

        }

        fn divide(dividend: u32, divisor: u32) -> Result<u32, Error> {
            if divisor == 0 {
                return Result::Err(Error::DivideByZero);
            }
            if dividend < divisor {
               return Result::Err(Error::DividendSmallerThanDivisor);
            }
            if dividend % divisor != 0 {
               return Result::Err(Error::InexactDivision);
            }
           
            Result::Ok(dividend / divisor)
        }

        #[test]
        fn test_simple_enum() {
           let result: Result<u32, basecamp::enums::test::simple_enum::Error> = divide(10, 2);
           assert!(result == Ok(5));
        }
    }

    mod enums_with_values {


     #[derive(PartialEq, Drop)]

        enum Error {
            DivideByZero,
            DividendSmallerThanDivisor: Division,
            InexactDivision: Remainder,
   
    }

    #[derive(PartialEq, Drop)]
    struct Division {
        dividend: u32,
        divisor: u32,
    }

    type Remainder = u32;

        fn divide(dividend: u32, divisor: u32) -> Result<u32, Error> {
            if divisor == 0 {
                return Err(Error::DivideByZero);
            }
            if dividend < divisor {
                let division:basecamp::enums::test::enums_with_values::Division = Division { 
                    dividend,
                    divisor,
            };

                return Err(Error::DividendSmallerThanDivisor(division));
            }
            
            if dividend % divisor != 0 {
                let remainder: Remainder = dividend % divisor;
               return Err(Error::InexactDivision(remainder));
            }
           
            Ok(dividend / divisor)

            }

            #[test]
            fn test_enums_with_values() {
                let result: Result<u32, basecamp::enums::test::enums_with_values::Error> = divide(10, 2);
                assert!(result == Ok(5));

                let result: Result<u32, basecamp::enums::test::enums_with_values::Error> = divide(10, 0);
                assert!(result == Err(Error::DivideByZero));

                let result: Result<u32, basecamp::enums::test::enums_with_values::Error> = divide(10, 3);
                let remainder: Remainder = 1;
                assert!(result == Err(Error::InexactDivision(remainder)));

                let result: Result<u32, basecamp::enums::test::enums_with_values::Error> = divide(4, 10);
                let division:basecamp::enums::test::enums_with_values::Division = Division { 
                    dividend: 4,
                    divisor: 10,
                };
                assert!(result == Err(Error::DividendSmallerThanDivisor(division)));

        }
    }

}