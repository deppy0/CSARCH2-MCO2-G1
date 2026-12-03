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
    if (!Number.isInteger(bits) || bits < 2) {
        const e = new Error('Invalid bits specified.');
        e.status = 400;
        throw e;
    }

    const M = BigInt(left);
    const Q_signed = BigInt(right);
    const bits_n = BigInt(bits);
    const min = -(1n << (bits_n - 1n));
    const max = (1n << (bits_n - 1n)) - 1n;

    if (M < min || M > max || Q_signed < min || Q_signed > max) {
        const e = new Error(`Operands must fit within ${bits}-bit signed range (${min} to ${max})`);
        e.status = 400;
        throw e;
    }

    let A = 0n;
    let Q = BigInt.asUintN(bits, Q_signed);
    let q_1 = 0n;

    const steps = [];
    const step = (cycle, action) => {
        steps.push({
            cycle,
            action,
            binary_A: bigbinary(A, bits),
            decimal_A: A.toString(),
            binary_Q: bigbinary(Q, bits),
            decimal_Q: BigInt.asIntN(bits, Q).toString(),
            q_minus_1: q_1.toString(),
        });
    };

    step('0', `Pass 0 (bits = ${bits}, initialize A = ${bigbinary(0n, bits)}, Q = ${bigbinary(Q, bits)}, Q-1 = 0, M = ${bigbinary(M, bits)})`);

    for (let i = 1n; i <= bits_n; i++) {
        const q0 = Q & 1n;
        const prev_q_1 = q_1;
        if (q0 === 1n && prev_q_1 === 0n) {
            A -= M;
            step(i.toString(), `Pass ${i} (A = A - M since Q0, Q-1 = 10)`);
        } else if (q0 === 0n && prev_q_1 === 1n) {
            A += M;
            step(i.toString(), `Pass ${i} (A = A + M since Q0, Q-1 = 01)`);
        }

        const a0 = A & 1n;
        q_1 = q0;
        Q = (Q >> 1n) | (a0 << (bits_n - 1n));
        A = A >> 1n;

        const shiftAction = q0 !== prev_q_1
            ? `Pass ${i} (Arithmetic shift right A, Q, Q-1)`
            : `Pass ${i} (No add/sub since Q0, Q-1 = ${q0}${prev_q_1}, arithmetic shift right A, Q, Q-1)`;
        step(i.toString(), shiftAction);
    }

    const product = (A << bits_n) + Q;
    step('END', 'Result (Product = A, Q)');

    return {
        product: product.toString(),
        binary_product: bigbinary(product, bits * 2),
        steps,
    };
}

module.exports = scm;
