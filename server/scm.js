function isBigInt(s) {
    try {
        BigInt(s);
        return true;
    } catch {
        return false;
    }
}

function bigbinary(n, b) {
    if (!isBigInt(n) || !Number.isInteger(b) || b <= 0)
        return null;
    const unsigned = BigInt.asUintN(Number(b), BigInt(n));
    return unsigned.toString(2).padStart(Number(b), '0');
}

function scm(left, right, bits) {
    if (!isBigInt(left) || !isBigInt(right)) {
        const e = new Error('Invalid parameters passed to SCM');
        e.status = 400;
        throw e;
    }
    if (!Number.isInteger(bits) || bits <= 0) {
        const e = new Error('Invalid bits specified.');
        e.status = 400;
        throw e;
    }

    const M = BigInt(left);
    let Q = BigInt(right);
    let A = 0n;
    let C = 0n;
    const bits_n = BigInt(bits);
    const mask = (1n << bits_n) - 1n;

    if (M < 0n || M > mask || Q < 0n || Q > mask) {
        const e = new Error(`Operands must be unsigned and fit within ${bits} bits`);
        e.status = 400;
        throw e;
    }

    const steps = [];
    const step = (cycle, action) => {
        steps.push({
            cycle,
            action,
            binary_C: C.toString(),
            binary_A: bigbinary(A, bits),
            decimal_A: A.toString(),
            binary_Q: bigbinary(Q, bits),
            decimal_Q: Q.toString(),
        });
    };

    step('0', `Pass 0 (bits = ${bits}, initialize C = 0, A = ${bigbinary(0n, bits)}, Q = ${bigbinary(Q, bits)}, M = ${bigbinary(M, bits)})`);

    for (let i = 1n; i <= bits_n; i++) {
        const q0 = Q & 1n;
        if (q0 === 1n) {
            const sum = A + M;
            C = (sum >> bits_n) & 1n;
            A = sum & mask;
            step(i.toString(), `Pass ${i} (C, A = A + M since lsb(Q) = 1)`);
        }
        const a0 = A & 1n;
        Q = (Q >> 1n) | (a0 << (bits_n - 1n));
        A = (A >> 1n) | (C << (bits_n - 1n));
        C = 0n;
        const shiftAction = q0 === 1n
            ? `Pass ${i} (Shift right C, A, Q)`
            : `Pass ${i} (No add since lsb(Q) = 0, shift right C, A, Q)`;
        step(i.toString(), shiftAction);
    }

    const product = (A << bits_n) | Q;
    step('END', 'Result (Product = A, Q)');

    return {
        product: product.toString(),
        binary_product: bigbinary(product, bits * 2),
        steps,
    };
}

module.exports = scm;
