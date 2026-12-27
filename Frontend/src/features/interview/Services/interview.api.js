import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
    withCredentials:true,
})

 

/**
 * @description API service to generate a new interview report based on user self-description, resume, and job description.  
 */

export const generateInterviewReport = async ({jobDescription, selfDescription, resumeFile}) => {

    const formData = new FormData();
    formData.append("jobDescription", jobDescription);
    formData.append("selfDescription", selfDescription);
    formData.append("resume", resumeFile);

   const response = await api.post("/api/interview", formData)
    return response.data

}

/**
 * @description API service to get an interview report by its ID.
 */

export const getInterviewReportById = async (interviewId) => {
    const response = await api.get(`/api/interview/${interviewId}`);
    return response.data;
}

/**
 * @description API service to get all interview reports.
 */

export const getAllInterviewReports = async () => {
    const response = await api.get("/api/interview");
    return response.data;
}

export const generateResumePdf = async (interviewReportId) => {
    const response = await api.post(
        `/api/interview/resume/pdf/${encodeURIComponent(interviewReportId)}`,
        null,
        { responseType: "blob" }
    );

    if (!(response.data instanceof Blob) || response.data.size === 0) {
        throw new Error("The server returned an empty resume PDF.");
    }

    return response.data;
}

export const generateInterviewReportPdf = async (interviewReportId) => {
    const response = await api.post(
        `/api/interview/report/pdf/${encodeURIComponent(interviewReportId)}`,
        null,
        { responseType: "blob" }
    );

    if (!(response.data instanceof Blob) || response.data.size === 0) {
        throw new Error("The server returned an empty interview report PDF.");
    }

    return response.data;
}

export const generateResumeFromDetails = async (details) => {
    const response = await api.post(
        "/api/interview/resume/builder/pdf",
        details,
        { responseType: "blob" }
    );

    if (!(response.data instanceof Blob) || response.data.size === 0) {
        throw new Error("The server returned an empty resume PDF.");
    }

    return response.data;
}

