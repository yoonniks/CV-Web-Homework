const path = require('node:path');
const fs = require('node:fs/promises');
const { randomUUID } = require('node:crypto');
const restify = require('restify');

const HOST = '0.0.0.0';
const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const FEEDBACK_FILE = path.join(DATA_DIR, 'feedback.jsonl');

const server = restify.createServer({
    name: 'lab6-server'
});

server.use(restify.plugins.bodyParser({
    maxBodySize: 10240,
    mapParams: false
}));

server.on('PayloadTooLarge', (req, res, err, cb) => {
    res.send(400, { ok: false, error: 'Request payload is too large (max 10 KB).' });
    return cb();
});

function validateFeedback(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return 'Request body must be a valid JSON object.';
    }

    const { name, email, subject, message, rating } = body;

    if (typeof name !== 'string' || name.trim().length === 0) {
        return 'Name is required.';
    }
    if (name.trim().length > 100) {
        return 'Name must not exceed 100 characters.';
    }

    if (typeof email !== 'string' || email.trim().length === 0) {
        return 'Email is required.';
    }
    const emailTrimmed = email.trim();
    if (emailTrimmed.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
        return 'A valid email address is required.';
    }

    if (typeof subject !== 'string' || subject.trim().length === 0) {
        return 'Subject is required.';
    }
    if (subject.trim().length > 150) {
        return 'Subject must not exceed 150 characters.';
    }

    if (typeof message !== 'string' || message.trim().length === 0) {
        return 'Message is required.';
    }
    if (message.trim().length > 2000) {
        return 'Message must not exceed 2000 characters.';
    }

    if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
        return 'Rating must be an integer between 1 and 5.';
    }

    return null;
}

server.post('/api/contact', async (req, res) => {
    const validationError = validateFeedback(req.body);
    if (validationError) {
        res.send(400, { ok: false, error: validationError });
        return;
    }

    const { name, email, subject, message, rating } = req.body;
    const record = {
        id: randomUUID(),
        createdAt: new Date().toISOString(),
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        rating
    };

    try {
        await fs.mkdir(DATA_DIR, { recursive: true });
        await fs.appendFile(FEEDBACK_FILE, JSON.stringify(record) + '\n', 'utf8');
        res.send(201, {
            ok: true,
            message: 'Feedback saved locally.',
            id: record.id
        });
    } catch (err) {
        console.error('Failed to save feedback:', err);
        res.send(500, {
            ok: false,
            error: 'Internal server error while saving feedback.'
        });
    }
});

server.get('/*', restify.plugins.serveStaticFiles(PUBLIC_DIR));

server.listen(PORT, HOST, () => {
    console.log(`Server running at http://${HOST}:${PORT}`);
});