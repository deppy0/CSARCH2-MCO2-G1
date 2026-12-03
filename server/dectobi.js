function unsignedBinary(n, b) {
    if (b<2){
        console.log('INVALID (unsigned): bit size must be greater than or equal to 2.');
        return null;
    }    
    const max = ((2n ** BigInt(b)) - 1n);
    console.log(`Max value for ${b} bits: ${max}`);
    if (n > max){
        console.log('ELISA here: n is out of range');
        console.log(`n: ${n}, max: ${max}`);
        // console.log(`max - n: ${max - n}`);
    }
        
    if (n < 0n || n > max){//check that n is within 0 to (2^b)-1
        console.log('INVALID (unsigned): number must be in the range of 0 to (2^b)-1 for unsigned binary representation.');
        return null;
    }  

    // Convert input into BigInt
    try {
        if (typeof n === 'string') {
            if (!/^-?\d+$/.test(n)){
                console.log('INVALID (unsigned): input string must represent a valid integer.');
                return null;
            }      
            n = BigInt(n);
        }
        else if (typeof n === 'number') {
            if (!Number.isSafeInteger(n)){
                console.log('INVALID (unsigned): input number must be a safe integer.');
                return null;
            }     
            n = BigInt(n);
        }
        else if (typeof n !== 'bigint') {
            console.log('INVALID (unsigned): input must be a number, string, or bigint.');
            return null;
        }
    } catch {
        console.log('INVALID (unsigned): error occurred while converting input to bigint.');
        return null;
    }

    // Check unsigned range
    if (n < 0n){
        console.log('INVALID (unsigned): number must be non-negative for unsigned binary representation.');
        return null;
    }

    // Handle zero
    if (n === 0n)
        return '0'.padStart(b, '0');

    let binaryResult = '';

    // Repeated division by 2
    while (n > 0n) {
        let remainder = n % 2n;
        binaryResult = remainder.toString() + binaryResult;
        n = n / 2n;
    }

    // Check if the binary representation exceeds the bit size
    if (binaryResult.length > b){
        console.log('INVALID (unsigned): binary representation exceeds the specified bit size.');
        return null;
    }

    // Add leading zeros
    return binaryResult.padStart(Number(b), '0');
}


function signedBinary(n, b) {
    if (b<2){
        console.log('INVALID (signed): bit size must be greater than or equal to 2.');
        return null;
    }

    // Convert input into BigInt
    try {
        if (typeof n === 'string') {
            if (!/^-?\d+$/.test(n)){
                console.log('INVALID (signed): input string must represent a valid integer.');
                return null;
            }
            n = BigInt(n);
        }
        else if (typeof n === 'number') {
            if (!Number.isSafeInteger(n)){
                console.log('INVALID (signed): input number must be a safe integer.');
                return null;
            }
            n = BigInt(n);
        }
        else if (typeof n !== 'bigint') {
            console.log('INVALID (signed): input must be a number, string, or bigint.');
            return null;
        }
    } catch {
        console.log('INVALID (signed): error occurred while converting input to bigint.');
        return null;
    }

    // Check signed range
    const min = -(2n ** BigInt(b - 1n));
    const max = (2n ** BigInt(b - 1n)) - 1n;

    if (n < min || n > max){
        console.log('INVALID (signed): number must be in the range of -(2^(b-1)) to (2^(b-1))-1 for signed binary representation.');
        return null;
    }

    // Convert negative number to Two's Complement
    if (n < 0n) {
        n = (2n ** BigInt(b)) + n;
    }
    return unsignedBinary(n, b);
}

function dectobi(num, size) {
    try {
        if (typeof num === 'string') {
            if (!/^-?\d+$/.test(num)){
                console.log('INVALID: input string must represent a valid integer.');
                return null;
            }
            if (!/^-?\d+$/.test(size)){
                console.log('INVALID: size string must represent a valid integer.');
                return null;
            }
            num = BigInt(num);
            size = BigInt(size);
        }
    }catch {
        console.log('INVALID: error occurred while converting input to bigint.');
        return null;
    }
    console.log(`ELISA n start: ${num}, size: ${size}`);
    return { unsignedBinary: unsignedBinary(num, size), signedBinary: signedBinary(num, size) };
}

//test cases to show sa demo
//  console.log(dectobi(0,1)); 
// console.log(dectobi(255,8)); 
// console.log(dectobi("255","8"));
// console.log(dectobi("256","8"));
// console.log(dectobi("5","8"));
// console.log(dectobi("-5","8"));
// console.log(dectobi("18446744073709551615",64));
// console.log(dectobi("18446744073709551616","0"));
console.log(dectobi("300","8"));
// console.log(dectobi(127,8));
// console.log(dectobi(128,8));
// console.log(dectobi(-5,8));
// console.log(dectobi(65535,16));
// console.log(dectobi(2147483648,32));
// console.log(dectobi(-1,64));
// console.log(dectobi(5,64));
// console.log(dectobi(-1,100));
// console.log(dectobi(5,1000));

    
module.exports = dectobi;