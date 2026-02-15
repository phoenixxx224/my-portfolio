const express = require('express');
const router = express.Router();
const Entry = require('../models/Entry');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function(req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

const requireAuth = (req, res, next) => {
    if (req.session && req.session.authenticated) {
        next();
    } else {
        res.status(401).json({ error: 'Unauthorized' });
    }
};

// Public Routes
router.get('/entries', async (req, res) => {
    try {
        const { type, featured, limit = 50 } = req.query;
        let query = { published: true };
        
        if (type) query.type = type;
        if (featured) query.featured = true;
        
        const entries = await Entry.find(query).sort({ date: -1 }).limit(parseInt(limit));
        res.json(entries);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/entries/:id', async (req, res) => {
    try {
        const entry = await Entry.findById(req.params.id);
        if (!entry) return res.status(404).json({ error: 'Entry not found' });
        res.json(entry);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/entries/type/:type', async (req, res) => {
    try {
        const entries = await Entry.find({ type: req.params.type, published: true }).sort({ date: -1 });
        res.json(entries);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Protected Routes
router.post('/entries', requireAuth, upload.array('files', 5), async (req, res) => {
    try {
        const entryData = JSON.parse(req.body.data);
        if (req.files && req.files.length > 0) {
            entryData.fileUrls = req.files.map(file => `/uploads/${file.filename}`);
        }
        const entry = new Entry(entryData);
        await entry.save();
        res.status(201).json(entry);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.put('/entries/:id', requireAuth, upload.array('files', 5), async (req, res) => {
    try {
        const entryData = JSON.parse(req.body.data);
        if (req.files && req.files.length > 0) {
            entryData.fileUrls = req.files.map(file => `/uploads/${file.filename}`);
        }
        const entry = await Entry.findByIdAndUpdate(req.params.id, entryData, { new: true, runValidators: true });
        if (!entry) return res.status(404).json({ error: 'Entry not found' });
        res.json(entry);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.delete('/entries/:id', requireAuth, async (req, res) => {
    try {
        const entry = await Entry.findByIdAndDelete(req.params.id);
        if (!entry) return res.status(404).json({ error: 'Entry not found' });
        res.json({ message: 'Entry deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.patch('/entries/:id/feature', requireAuth, async (req, res) => {
    try {
        const entry = await Entry.findById(req.params.id);
        if (!entry) return res.status(404).json({ error: 'Entry not found' });
        entry.featured = !entry.featured;
        await entry.save();
        res.json(entry);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/stats', async (req, res) => {
    try {
        const stats = await Entry.aggregate([
            { $match: { published: true } },
            { $group: { _id: '$type', count: { $sum: 1 } } }
        ]);
        const total = await Entry.countDocuments({ published: true });
        res.json({ total, byType: stats });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
