const multer = require('multer');
const path = require('path');

// Store uploaded file temporarily in memory
const storage = multer.memoryStorage();

// Allow only PDF and DOCX files
const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const allowedExtensions = ['.pdf', '.docx'];

    const allowedMimeTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (
        allowedExtensions.includes(extension) &&
        allowedMimeTypes.includes(file.mimetype)
    ) {
        return cb(null, true);
    }

    cb(new Error('Only PDF and DOCX files are allowed.'));
};

const uploadResume = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB
    }
});

module.exports = uploadResume;