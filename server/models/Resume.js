const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },

        originalName: {
            type: String,
            required: true
        },

        fileType: {
            type: String,
            enum: ['pdf', 'docx'],
            required: true
        },

        fileSize: {
            type: Number
        },

        resumeText: {
            type: String
        },

        personalInfo: {
            name: String,
            email: String,
            phone: String
        },

        education: [{
            type: mongoose.Schema.Types.Mixed
        }],

        technicalSkills: [{
            type: String
        }],

        softSkills: [{
            type: String
        }],

        projects: [{
            type: mongoose.Schema.Types.Mixed
        }],

        experience: [{
            type: mongoose.Schema.Types.Mixed
        }],

        certifications: [{
            type: String
        }],

        targetRole: {
            type: String,
            default: null
        },

        version: {
            type: Number,
            default: 1
        },

        analysisStatus: {
            type: String,
            enum: ['pending', 'completed', 'failed'],
            default: 'pending'
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Resume', resumeSchema);
