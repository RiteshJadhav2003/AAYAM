import axios from "./axios";

/**
 * Sends multipart/form-data resume file to Spring Boot backend for AI analysis.
 * Everything is processed in-memory without saving to database.
 * 
 * @param {File} file - PDF or DOCX resume file
 * @returns {Promise<Object>} Analysis report object
 */
export const analyzeResume = async (file) => {
    const formData = new FormData();
    formData.append("resume", file);

    const response = await axios.post("/resume/analyze", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });

    return response.data;
};
