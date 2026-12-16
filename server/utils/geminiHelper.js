const delay = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

const generateWithRetry = async (model, prompt, maxRetries = 3) => {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const result = await model.generateContent(prompt);
            return result;

        } catch (error) {
            const message = error.message || "";

            const isTemporaryError =
                message.includes("503") ||
                message.includes("429") ||
                message.includes("500") ||
                message.includes("high demand");

            if (!isTemporaryError || attempt === maxRetries) {
                throw error;
            }

            const waitTime = attempt * 3000;

            console.log(
                `Gemini temporary error. Retry ${attempt}/${maxRetries} after ${waitTime}ms`
            );

            await delay(waitTime);
        }
    }
};

module.exports = generateWithRetry;