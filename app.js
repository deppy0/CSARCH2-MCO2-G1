/* ===== Tab switching ===== */
const tabButtons = document.querySelectorAll('nav button');
const sections = document.querySelectorAll('main section');

// Show the section with the given id, and hide the others
function openTab(id) {
    tabButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.tab === id));
    sections.forEach(sec => sec.classList.toggle('active', sec.id === id));
}

tabButtons.forEach(btn => {
    btn.addEventListener('click', () => openTab(btn.dataset.tab));
});

// Open the first tab when the page loads
openTab('dectobi');


/* ===== Helpers ===== */

// Put a space every 4 bits, counting from the right: 11001000 -> 1100 1000
function groupBits(bits) {
    return bits.replace(/\B(?=(\d{4})+$)/g, ' ');
}

// Call the backend and return the JSON reply.
// If the server sends back something that is not JSON (like a crash page), throw a clear error.
async function getJSON(url) {
    const res = await fetch(url);
    try {
        return await res.json();
    } catch {
        throw new Error(`Server error (${res.status}). Check the terminal for details.`);
    }
}

// Explain why a number does not fit in the given bit size.
// Uses BigInt so it still works for 64 bits and beyond.
// Returns null if the number fits.
function rangeReason(numText, bits, signed) {
    const n = BigInt(numText);
    const b = BigInt(bits);

    if (!signed) {
        const max = 2n ** b - 1n;
        if (n < 0n) return 'Unsigned binary cannot be negative.';
        if (n > max) return `Out of range. ${bits}-bit unsigned range is 0 to ${max}.`;
    } else {
        const min = -(2n ** (b - 1n));
        const max = 2n ** (b - 1n) - 1n;
        if (n < min || n > max) return `Out of range. ${bits}-bit signed range is ${min} to ${max}.`;
    }
    return null;
}

// Read an operand typed as decimal or binary, and return it as a decimal string.
// Binary input is turned into decimal here, since the backend expects decimal.
// Returns { value } on success, or { error } if the input is not valid.
function readOperand(text, format, name) {
    if (format === 'binary') {
        if (!/^[01]+$/.test(text)) {
            return { error: `${name} must only have 0s and 1s (example: 0111).` };
        }
        return { value: BigInt('0b' + text).toString() };
    }
    if (!/^\d+$/.test(text)) {
        return { error: `${name} must be a whole number, 0 or more.` };
    }
    return { value: BigInt(text).toString() }; // also removes extra leading zeros
}


function readSignedOperand(text, format, bits, name) {
    if (format === 'binary') {
        if (!/^[01]+$/.test(text)) {
            return { error: `${name} must only have 0s and 1s (example: 1101).` };
        }
        if (text.length > Number(bits)) {
            return { error: `${name} exceeds ${bits} bits.` };
        }
        return { value: BigInt.asIntN(Number(bits), BigInt('0b' + text)).toString() };
    }
    if (!/^-?\d+$/.test(text)) {
        return { error: `${name} must be a whole number (example: 7 or -3).` };
    }
    return { value: BigInt(text).toString() };
}

function bindFormatPlaceholders(selectId, aId, bId, placeholders) {
    const select = document.getElementById(selectId);
    const inputA = document.getElementById(aId);
    const inputB = document.getElementById(bId);
    const update = () => {
        const pair = placeholders[select.value];
        inputA.placeholder = pair[0];
        inputB.placeholder = pair[1];
    };
    select.addEventListener('change', update);
    update();
}

bindFormatPlaceholders('mul-format', 'mul-a', 'mul-b', {
    decimal: ['e.g. 7', 'e.g. -3'],
    binary: ['e.g. 0111', 'e.g. 1101'],
});

bindFormatPlaceholders('div-format', 'div-a', 'div-b', {
    decimal: ['e.g. 7', 'e.g. 3'],
    binary: ['e.g. 0111', 'e.g. 0011'],
});


/* ===== Feature 1: Decimal to Binary ===== */
const dectobiForm = document.getElementById('dectobi-form');
const dectobiResult = document.getElementById('dectobi-result');

dectobiForm.addEventListener('submit', async (event) => {
    event.preventDefault(); // stop the page from reloading

    const num = document.getElementById('dectobi-num').value.trim();
    const bits = document.getElementById('dectobi-bits').value.trim();

    // Check the inputs before calling the backend
    if (!/^-?\d+$/.test(num)) {
        dectobiResult.innerHTML = '<p class="error">Please enter a whole decimal number (example: 25 or -5).</p>';
        return;
    }
    if (!/^\d+$/.test(bits) || Number(bits) < 2) {
        dectobiResult.innerHTML = '<p class="error">Data size must be a whole number, 2 bits or more.</p>';
        return;
    }

    try {
        const data = await getJSON(`/api/dectobi?n=${encodeURIComponent(num)}&d=${encodeURIComponent(bits)}`);

        if (data.error) {
            dectobiResult.innerHTML = `<p class="error">${data.error}</p>`;
            return;
        }

        // Show one row for unsigned and one for signed.
        // If the backend gives null, show the backend's message, or explain the range ourselves.
        const row = (label, value, backendError, signed) => {
            if (value) {
                return `<p><span class="label">${label}</span> <span class="binary">${groupBits(value)}</span></p>`;
            }
            const reason = backendError || rangeReason(num, bits, signed) || 'Could not convert this number.';
            return `<p><span class="label">${label}</span> <span class="error">${reason}</span></p>`;
        };

        dectobiResult.innerHTML =
            `<p class="muted">${num} in ${bits} bits:</p>` +
            row('Unsigned:', data.unsignedBinary, data.unsignedError, false) +
            row('Signed (2\'s complement):', data.signedBinary, data.signedError, true);
    } catch (err) {
        dectobiResult.innerHTML = `<p class="error">${err.message}</p>`;
    }
});


/* ===== Feature 2: Sequential Circuit Multiplication ===== */
const mulForm = document.getElementById('mul-form');
const mulResult = document.getElementById('mul-result');

mulForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const format = document.getElementById('mul-format').value;
    const rawA = document.getElementById('mul-a').value.trim();
    const rawB = document.getElementById('mul-b').value.trim();
    const bits = document.getElementById('mul-bits').value.trim();

    if (!/^\d+$/.test(bits) || Number(bits) < 2) {
        mulResult.innerHTML = '<p class="error">Data size must be a whole number, 2 bits or more.</p>';
        return;
    }

    const a = readSignedOperand(rawA, format, bits, 'Multiplicand');
    const b = readSignedOperand(rawB, format, bits, 'Multiplier');

    if (a.error || b.error) {
        mulResult.innerHTML = `<p class="error">${a.error || b.error}</p>`;
        return;
    }
    const multiplicand = a.value;
    const multiplier = b.value;

    try {
        const data = await getJSON(
            `/api/mul?a=${encodeURIComponent(multiplicand)}&b=${encodeURIComponent(multiplier)}&bits=${encodeURIComponent(bits)}`
        );

        if (data.error) {
            mulResult.innerHTML = `<p class="error">${data.error}</p>`;
            return;
        }

        const rows = data.steps.map(step => `
            <tr>
                <td>${step.cycle}</td>
                <td><span class="binary-sm">${groupBits(step.binary_A)}</span> <span class="muted">(${step.decimal_A})</span></td>
                <td><span class="binary-sm">${groupBits(step.binary_Q)}</span> <span class="muted">(${step.decimal_Q})</span></td>
                <td><span class="binary-sm">${step.q_minus_1}</span></td>
                <td>${step.action}</td>
            </tr>`).join('');

        mulResult.innerHTML = `
            <p class="muted">${format === 'binary'
                ? `${rawA} × ${rawB} (binary) = ${multiplicand} × ${multiplier} (decimal)`
                : `${multiplicand} × ${multiplier}`}:</p>
            <p><span class="label">Product (Decimal):</span> <span class="binary">${data.product}</span></p>
            <p><span class="label">Product (Binary):</span> <span class="binary">${groupBits(data.binary_product)}</span></p>
            <table>
                <thead>
                    <tr><th>Pass</th><th>A</th><th>Q</th><th>Q-1</th><th>Action</th></tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>`;
    } catch (err) {
        mulResult.innerHTML = `<p class="error">${err.message}</p>`;
    }
});


/* ===== Feature 3: Non-restoring Division ===== */
const divForm = document.getElementById('div-form');
const divResult = document.getElementById('div-result');

// Make the backend's step text easier to read: "lss" -> "<", "geq" -> "≥"
function cleanAction(text) {
    return text.replace(/ lss /g, ' < ').replace(/ geq /g, ' ≥ ');
}

divForm.addEventListener('submit', async (event) => {
    event.preventDefault(); // stop the page from reloading

    const format = document.getElementById('div-format').value;
    const a = readOperand(document.getElementById('div-a').value.trim(), format, 'Dividend');
    const b = readOperand(document.getElementById('div-b').value.trim(), format, 'Divisor');
    const bits = document.getElementById('div-bits').value.trim();

    // Check the inputs before calling the backend
    if (a.error || b.error) {
        divResult.innerHTML = `<p class="error">${a.error || b.error}</p>`;
        return;
    }
    const dividend = a.value;
    const divisor = b.value;

    if (BigInt(divisor) === 0n) {
        divResult.innerHTML = '<p class="error">Cannot divide by zero.</p>';
        return;
    }
    if (!/^\d+$/.test(bits) || Number(bits) < 2) {
        divResult.innerHTML = '<p class="error">Data size must be a whole number, 2 bits or more.</p>';
        return;
    }

    try {
        const data = await getJSON(
            `/api/nrd?a=${encodeURIComponent(dividend)}&b=${encodeURIComponent(divisor)}&bits=${encodeURIComponent(bits)}`
        );

        if (data.error) {
            divResult.innerHTML = `<p class="error">${data.error}</p>`;
            return;
        }

        // One table row per step: A and Q registers after that pass, plus what was done
        const rows = data.steps.map(step => `
            <tr>
                <td>${step.cycle}</td>
                <td><span class="binary-sm">${groupBits(step.binary_A)}</span> <span class="muted">(${step.decimal_A})</span></td>
                <td><span class="binary-sm">${groupBits(step.binary_Q)}</span> <span class="muted">(${step.decimal_Q})</span></td>
                <td>${cleanAction(step.action)}</td>
            </tr>`).join('');

        divResult.innerHTML = `
            <p class="muted">${format === 'binary'
                ? `${document.getElementById('div-a').value.trim()} ÷ ${document.getElementById('div-b').value.trim()} (binary) = ${dividend} ÷ ${divisor} (decimal)`
                : `${dividend} ÷ ${divisor}`}:</p>
            <p><span class="label">Quotient (Q):</span> <span class="binary">${data.quotient}</span></p>
            <p><span class="label">Remainder (A):</span> <span class="binary">${data.remainder}</span></p>
            <table>
                <thead>
                    <tr><th>Pass</th><th>A (remainder)</th><th>Q (quotient)</th><th>Action</th></tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>`;
    } catch (err) {
        divResult.innerHTML = `<p class="error">${err.message}</p>`;
    }
});
