const nrd = require('./nrd');

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.get('/api/text', (req, res) => {
    res.json({ message: req.query.m || 'Hello World!' });
});

app.get('/api/nrd', (req, res) => {
    if (!req.query.a || !req.query.b)
        return res.status(400).json({ status: 400, error: 'Both left and right operands required.' });
    const left = Number(req.query.a);
    const right = Number(req.query.b);
    const bits = Number(req.query.bits);
    res.json({ status: 200, ...nrd(left, right, bits) });
});

app.listen(PORT, () => {
    console.log(`Server running on PORT ${PORT}`);
});
