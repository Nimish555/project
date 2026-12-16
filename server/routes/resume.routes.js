const router = require('express').Router();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const { Types } = mongoose;

// Import middleware directly
const uploadResume = require('../middleware/resumeUpload');

// Import controller
const { uploadAndAnalyzeResume } = require('../controllers/resumeController');

// Database users collection
const users = () => mongoose.connection.collection('users');

// JWT Authentication Middleware
const auth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Authorization token required'
            });
        }

        const token = authHeader.split(' ')[1];

        const payload = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const userId = payload.id ||
                       payload.userId ||
                       payload._id ||
                       payload.sub;

        if (!Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                success: false,
                message: 'Invalid authentication token'
            });
        }

        req.user = await users().findOne({
            _id: new Types.ObjectId(userId)
        });

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Please log in again'
        });
    }
};

// Resume Upload API
router.post(
    '/upload',
    auth,
    (req, res, next) => {

        uploadResume.single('resume')(req, res, (error) => {

            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            next();
        });

    },
    uploadAndAnalyzeResume
);

module.exports = router;