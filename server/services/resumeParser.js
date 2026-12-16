const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const path = require('path');

const parseResume = async (file) => {
    try {
        if (!file || !file.buffer) {
            throw new Error('Resume file is missing');
        }

        const fileName = file.originalname.toLowerCase();
        const extension = path.extname(fileName);

        let extractedText = '';

        // PDF Extraction
        if (extension === '.pdf') {
            const pdfData = await pdfParse(file.buffer);
            extractedText = pdfData.text || '';
        }

        // DOCX Extraction
        else if (extension === '.docx') {
            const docxData = await mammoth.extractRawText({
                buffer: file.buffer
            });

            extractedText = docxData.value || '';
        }

        else {
            throw new Error('Only PDF and DOCX files are supported');
        }

        extractedText = extractedText.trim();

        if (extractedText.length < 40) {
            throw new Error(
                'Unable to extract sufficient text. Scanned PDFs may require OCR.'
            );
        }

        return extractedText.slice(0, 60000);

    } catch (error) {
        console.error('Resume Parsing Error:', error.message);
        throw error;
    }
};

module.exports = parseResume;