const nrd = require('./nrd');
const scm = require('./scm');
const dectobi = require('./dectobi');

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public')); // serve the UI files in the public folder

app.get('/api/text', (req, res) => {
    res.json({ message: req.query.m || 'Hello World!' });
});

app.get('/api/nrd', (req, res) => {
    if (!req.query.a || !req.query.b)
        return res.status(400).json({ error: 'Both left and right operands required.' });
    if (!req.query.bits)
        return res.status(400).json({ error: 'Bits required to be specified.' })
    const bits = Number(req.query.bits);
    if (!Number.isInteger(bits) || bits <= 0)
        return res.status(400).json({ error: 'Invalid bits specified.' });
    try {
        return res.json({ ...nrd(req.query.a, req.query.b, bits) });
    } catch (e) {
        return res.status(e.status).json({ error: e.message });
    }
});

app.get('/api/mul', (req, res) => {
    if (!req.query.a || !req.query.b)
        return res.status(400).json({ error: 'Both left and right operands required.' });
    if (!req.query.bits)
        return res.status(400).json({ error: 'Bits required to be specified.' });
    const bits = Number(req.query.bits);
    if (!Number.isInteger(bits) || bits <= 0)
        return res.status(400).json({ error: 'Invalid bits specified.' });
    try {
        return res.json({ ...scm(req.query.a, req.query.b, bits) });
    } catch (e) {
        return res.status(e.status || 500).json({ error: e.message });
    }
});

app.get('/api/dectobi', (req, res) => {
    if (!req.query.n || !req.query.d)
        return res.status(400).json({ status: 400, error: 'Number and size required.' });
    const num = String(req.query.n);
    const size = String(req.query.d);
    res.json({ status: 200, ...dectobi(num, size) });
});

app.listen(PORT, () => {
    console.log(`Server running on PORT ${PORT}`);
});
