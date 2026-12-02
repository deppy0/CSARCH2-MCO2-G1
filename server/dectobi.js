function unsignedBinary(n, b) {
    if (b<2)
        return null;
    const max = (2n ** BigInt(b)) - 1n;
    if (n < 0n || n > max) //check that n is within 0 to (2^b)-1
        return null;

    // Convert input into BigInt
    try {
        if (typeof n === 'string') {
            if (!/^-?\d+$/.test(n))
                return null;
            n = BigInt(n);
        }
        else if (typeof n === 'number') {
            if (!Number.isSafeInteger(n))
                return null;
            n = BigInt(n);
        }
        else if (typeof n !== 'bigint') {
            return null;
        }
    } catch {
        return null;
    }

    // Check unsigned range
    if (n < 0n)
        return null;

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
    if (binaryResult.length > b)
        return null;

    // Add leading zeros
    return binaryResult.padStart(b, '0');
}


function signedBinary(n, b) {
    if (!Number.isInteger(n) || !Number.isInteger(b))
        return null;
    if (b<2)
        return null;

    // Convert input into BigInt
    try {
        if (typeof n === 'string') {
            if (!/^-?\d+$/.test(n))
                return null;
            n = BigInt(n);
        }
        else if (typeof n === 'number') {
            if (!Number.isSafeInteger(n))
                return null;
            n = BigInt(n);
        }
        else if (typeof n !== 'bigint') {
            return null;
        }
    } catch {
        return null;
    }

    // Check signed range
    const min = -(2n ** BigInt(b - 1));
    const max = (2n ** BigInt(b - 1)) - 1n;

    if (n < min || n > max)
        return null;

    // Convert negative number to Two's Complement
    if (n < 0n) {
        n = (2n ** BigInt(b)) + n;
    }
    return unsignedBinary(n, b);
}

function dectobi(num, size) {
    if (!Number.isInteger(num) || !Number.isInteger(size))
        return null;

    if (num>0)
        return{ unsignedBinary: unsignedBinary(num, size), signedBinary: unsignedBinary(num, size) };

    return { unsignedBinary: unsignedBinary(num, size), signedBinary: signedBinary(num, size) };
}

//test cases to show sa demo
// console.log(dectobi(0,2)); 
// console.log(dectobi(1,2)); 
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