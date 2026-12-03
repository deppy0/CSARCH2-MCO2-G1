function isBigInt(s) {
    try {
        BigInt(s);
        return true;
    } catch (e) {
        return false;
    }
}

function bigbinary(n, b) {
    if (!isBigInt(n) || !Number.isInteger(b) || b <= 0)
        return null;
    const unsigned = BigInt.asUintN(Number(b), BigInt(n));
    return unsigned.toString(2).padStart(Number(b), '0');
}

function minBits(n) {
    if (!isBigInt(n))
        return null;
    const big = BigInt(n);
    return big.toString(2).length;
}

function nrd(left, right, bits) {
    if (!isBigInt(left) || !isBigInt(right)) {
        const e = new Error('Invalid parameters passed to NRD');
        e.status = 400;
        throw e;
    }
    const _left = BigInt(left);
    const _right = BigInt(right);
    if (_right === 0n) {
        const e = new Error('Division by zero');
        e.status = 400;
        throw e;
    }
    let A = 0n;
    let Q = BigInt(_left);
    const M = BigInt(_right);
    const min_bits_Q = BigInt(minBits(_left) < 4n ? 4n : minBits(_left));
    const mask_Q = (1n << BigInt(bits)) - 1n;
    
    if (_left < 0n || _left > mask_Q || _right < 0n || _right > mask_Q) {
        const e = new Error(`Operands must be unsigned and fit within ${min_bits_Q} bits`);
        e.status = 400;
        throw e;
    }
    
    const steps = [];
    const step = (cycle, action) => {
        steps.push({
            cycle,
            action,
            binary_A: bigbinary(A, Number(bits_A)),
            decimal_A: A.toString(),
            binary_Q: bigbinary(Q, Number(bits_Q)),
            decimal_Q: Q.toString(),
        });
    };

    const bits_Q = BigInt(bits);
    const bits_A = bits_Q + 1n;
    step('0', `Pass 0 (bits(A) = ${bits_A}, bits(Q) = ${bits_Q}, initialize A = ${bigbinary(0n, Number(bits_A))}, Q = ${bigbinary(Q, Number(bits_Q))}, M = ${bigbinary(M, Number(bits_A))})`);
    for (let i = 1n; i <= bits_Q; i++) {
        const neg_A = A < 0n;
        const msb_Q = (Q >> (bits_Q - 1n)) & 1n;
        /* shift A, Q left, Q's LSb to be changed, for now 0 */
        A = (A << 1n) | msb_Q;
        Q = (Q << 1n) & mask_Q;
        if (neg_A) A += M; else A -= M; /* perform A */
        if (A < 0) Q &= ~1n; else Q |= 1n; /* set Q's LSb based on resulting A */
        const op_A = neg_A ? 'A = A + M since A lss 0' : 'A = A - M since A geq 0';
        const op_Q = A < 0n ? 'lsb(Q) = 0 since A lss 0' : 'lsb(Q) = 1 since A geq 0';
        step(i.toString(), `Pass ${i} (${op_Q}, ${op_A})`);
    }
    
    if (A < 0n) {
        A += M; /* last add to A iff. A < 0 */
        step('END', 'Result (A = A + M since A lss 0)');
    } else {
        step('END', 'Result (keep A since A geq 0)');
    }

    return {
        quotient: Q.toString(),
        remainder: A.toString(),
        steps,
    };
}

module.exports = nrd;
