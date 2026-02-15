const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    type: { 
        type: String, 
        required: true, 
        enum: ['certification', 'ctf', 'project', 'lab', 'writeup', 'skill', 'achievement']
    },
    date: { type: Date, default: Date.now },
    description: { type: String, required: true },
    longDescription: String,
    imageUrl: String,
    fileUrls: [String],
    tags: [String],
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced', 'expert'] },
    githubUrl: String,
    demoUrl: String,
    writeupUrl: String,
    stats: {
        completedDate: Date,
        timeSpent: Number,
        score: Number,
        rank: String
    },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

entrySchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Entry', entrySchema);
