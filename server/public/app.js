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
