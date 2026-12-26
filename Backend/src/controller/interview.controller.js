const { PDFParse } = require("pdf-parse");
const { z } = require("zod");
const {
    generateInterviewReport,
    generateResumePdf,
    generateInterviewReportPdf,
    generateResumeFromDetailsPdf
} = require("../Services/ai.service");
const InterviewReport = require("../models/interviewReport.model");

const optionalWebUrlSchema = z.string().trim().default("").refine((value) => {
    if (!value) {
        return true;
    }

    try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol);
    } catch {
        return false;
    }
}, "Enter a valid web link starting with http:// or https://.");

const resumeBuilderSchema = z.object({
    fullName: z.string().trim().min(1, "Full name is required.").max(120),
    targetRole: z.string().trim().max(120).default(""),
    email: z.string().trim().email("Enter a valid email address.").max(254),
    phone: z.string().trim().max(40).default(""),
    location: z.string().trim().max(120).default(""),
    linkedinUrl: optionalWebUrlSchema,
    portfolioUrl: optionalWebUrlSchema,
    professionalSummary: z.string().trim().min(20, "Add a short professional summary (at least 20 characters).").max(3000),
    skills: z.array(z.string().trim().min(1).max(100)).min(1, "Add at least one skill.").max(40),
    workExperience: z.string().trim().max(10000).default(""),
    projects: z.string().trim().max(10000).default(""),
    education: z.string().trim().min(1, "Add your education details.").max(8000),
    certifications: z.string().trim().max(5000).default(""),
    languages: z.string().trim().max(2000).default("")
});

/**
 * @description Controller to generate a new interview report based on user self-description, resume, and job description.
 */

async function generateInterviewReportController(req, res) {
    if (!req.file) {
        return res.status(400).json({ message: "Resume PDF is required." });
    }

    const {
        selfDescription,
        jobDescription,
        dateOfInterview,
        interviewerName
    } = req.body || {};

    if (!selfDescription || !jobDescription) {
        return res.status(400).json({
            message: "Self description and job description are required."
        });
    }

    const parser = new PDFParse({ data: req.file.buffer });
    let resumeText;

    try {
        const parsedResume = await parser.getText();
        resumeText = parsedResume.text.trim();
    } finally {
        await parser.destroy();
    }

    if (!resumeText) {
        return res.status(400).json({ message: "The uploaded PDF contains no readable text." });
    }

    const report = await generateInterviewReport(
        jobDescription,
        resumeText,
        selfDescription,
        { dateOfInterview, interviewerName }
    );

    const interviewReport = await InterviewReport.create({
        user: req.user.id,
        jobDescription,
        resumeText,
        selfDescription,
        ...report
    });

    return res.status(201).json({
        message: "Interview report generated successfully",
        interviewReport
    });
}

/**
 * @description Controller to get interview report by interviewId.
 */

async function getInterviewReportController(req, res) {
    const { interviewId } = req.params;
    const interviewReport = await InterviewReport.findOne({ _id: interviewId, user: req.user.id });

    if (!interviewReport) {
        return res.status(404).json({ message: "Interview report not found." });
    }
    return res.status(200).json({
        message: "Interview report retrieved successfully",
        interviewReport
    });
}

/**
 * @description Controller to get all interview reports of the user.
 */

async function getAllInterviewReportsController(req, res) {
    const interviewReports = await InterviewReport.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resumeText -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan");

    return res.status(200).json({
        message: "Interview reports retrieved successfully",
        interviewReports
    });
}

 /**
  * @description Controller to generate resume PDF based on user self description ,resume and job description
  */
async function generateResumePdfController(req, res) {
    const { interviewReportId } = req.params;
    const interviewReport = await InterviewReport.findOne({
        _id: interviewReportId,
        user: req.user.id
    });

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        });
    }

    if (!interviewReport.resumeText) {
        return res.status(422).json({
            message: "This interview report does not contain resume data."
        });
    }

    const pdfBuffer = await generateResumePdf({
        resume: interviewReport.resumeText,
        selfDescription: interviewReport.selfDescription,
        jobDescription: interviewReport.jobDescription,
        interviewReport: {
            candidateName: interviewReport.candidate_name,
            position: interviewReport.position_applied,
            matchScore: interviewReport.matchScore,
            recommendation: interviewReport.overall_recommendation,
            strengths: interviewReport.strength,
            areasForImprovement: interviewReport.area_for_improvement,
            technicalAssessment: interviewReport.technical_assessment,
            skillGaps: interviewReport.skillGaps,
            preparationPlan: interviewReport.preparationPlan
        }
    });

    if (!pdfBuffer || pdfBuffer.byteLength === 0) {
        throw new Error("Resume PDF generation returned an empty file.");
    }

    return res
        .status(200)
        .set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="tailored-resume-${interviewReport._id}.pdf"`,
            "Content-Length": pdfBuffer.byteLength
        })
        .send(pdfBuffer);
}

async function generateInterviewReportPdfController(req, res) {
    const { interviewReportId } = req.params;
    const interviewReport = await InterviewReport.findOne({
        _id: interviewReportId,
        user: req.user.id
    });

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        });
    }

    const pdfBuffer = await generateInterviewReportPdf(interviewReport);

    if (!pdfBuffer || pdfBuffer.byteLength === 0) {
        throw new Error("Interview report PDF generation returned an empty file.");
    }

    return res
        .status(200)
        .set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="interview-report-${interviewReport._id}.pdf"`,
            "Content-Length": pdfBuffer.byteLength
        })
        .send(pdfBuffer);
}

async function generateResumeFromDetailsPdfController(req, res) {
    const validation = resumeBuilderSchema.safeParse(req.body);

    if (!validation.success) {
        return res.status(400).json({
            message: validation.error.issues[0]?.message || "Please review the resume details."
        });
    }

    const details = validation.data;
    const pdfBuffer = await generateResumeFromDetailsPdf(details);

    if (!pdfBuffer || pdfBuffer.byteLength === 0) {
        throw new Error("Resume PDF generation returned an empty file.");
    }

    const fileName = details.fullName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "resume";

    return res
        .status(200)
        .set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="${fileName}-resume.pdf"`,
            "Content-Length": pdfBuffer.byteLength
        })
        .send(pdfBuffer);
}

module.exports = {
    generateInterviewReportController,
    getInterviewReportController,
    getAllInterviewReportsController,
    generateResumePdfController,
    generateInterviewReportPdfController,
    generateResumeFromDetailsPdfController
};
