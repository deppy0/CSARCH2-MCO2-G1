function binary(n, b) {
    if (!Number.isInteger(n) || !Number.isInteger(b))
        return null;
    const mask = (1 << b) - 1;
    return ((n & mask) >>> 0).toString(2).padStart(b, '0');
}

function minBits(n) {
    if (!Number.isInteger(n))
        return null;
    if (n === 0)
        return 1;
    return Math.floor(Math.log2(n)) + 1;
}

function nrd(left, right) {
    if (right === 0) {
        const e = new Error('Division by zero');
        e.status = 400;
        throw e;
    }
    
    let A = 0
    let Q = left;
    const M = right;
    const bits_Q = minBits(left);
    const bits_A = bits_Q + 1;
    const mask_Q = (1 << bits_Q) - 1;
    const steps = [];

    if (left < 0 || left > mask_Q || right < 0 || right > mask_Q) {
        const e = new Error(`Operands must be unsigned and fit within ${bits_Q} bits`);
        e.status = 400;
        throw e;
    }

    const step = (cycle, action) => {
        steps.push({
            cycle,
            action,
            binary_A: binary(A, bits_A),
            decimal_A: A,
            binary_Q: binary(Q, bits_Q),
            decimal_Q: Q,
        });
    };

    step(0, `Pass 0 (initialize A = ${binary(0, bits_A)}, Q = ${binary(Q, bits_Q)}, M = ${binary(M, bits_A)})`);
    for (let i = 1; i <= bits_Q; i++) {
        const neg_A = A < 0;
        const msb_Q = (Q >> (bits_Q - 1)) & 1;
        /* shift A, Q left, Q's LSb to be changed, for now 0 */
        A = (A << 1) | msb_Q;
        Q = (Q << 1) & mask_Q;
        if (neg_A) A += M; else A -= M; /* perform A */
        if (A < 0) Q &= ~1; else Q |= 1; /* set Q's LSb based on resulting A */
        const op_A = neg_A ? 'A = A + M since A lss 0' : 'A = A - M since A geq 0';
        const op_Q = A < 0 ? 'msb(Q) = 0 since A lss 0' : 'msb(Q) = 1 since A geq 0';
        step(i, `Pass ${i} (${op_Q}, ${op_A})`);
    }
    
    if (A < 0) {
        A += M; /* last add to A iff. A < 0 */
        step('END', 'Result (A = A + M since A lss 0)');
    } else {
        step('END', 'Result (keep A since A geq 0)');
    }

    return {
        quotient: Q,
        remainder: A,
        steps,
    };
}

module.exports = nrd;
