const nrd = require('./nrd');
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
        return res.status(400).json({ status: 400, error: 'Both left and right operands required.' });
    try {
        return res.json({ ...nrd(req.query.a, req.query.b) });
    } catch (e) {
        return res.status(e.status).json({ error: e.message });
    }
});

app.get('/api/dectobi', (req, res) => {
    if (!req.query.n || !req.query.d)
        return res.status(400).json({ status: 400, error: 'Number and size required.' });
    const num = Number(req.query.n);
    const size = Number(req.query.d);
    res.json({ status: 200, ...dectobi(num, size) });
});

app.listen(PORT, () => {
    console.log(`Server running on PORT ${PORT}`);
});
