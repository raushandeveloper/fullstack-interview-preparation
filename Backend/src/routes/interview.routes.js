const express = require('express');
const authMiddleware = require("../middlewares/auth.middleware")
const interviewController = require("../controller/interview.controller")
const upload = require("../middlewares/file.middleware")

const interviewRouter = express.Router()

/**
 @router POST /api/interview/
 @description generate new interview report on the basis of user self 
 description, resume and job description.
 @access private
 */
interviewRouter.post("/",authMiddleware.authUser,upload.single("resume"),interviewController.generateInterviewReportController)

/**
 * @router GET /api/interview/:interviewId
 * @description get interview report on the basis of interviewId.
 * @access private
 */
interviewRouter.get("/:interviewId",authMiddleware.authUser,interviewController.getInterviewReportController)

/**
 * @router GET /api/interview/
 * @description get all interview reports of the user.
 * @access private
 */
interviewRouter.get("/",authMiddleware.authUser,interviewController.getAllInterviewReportsController)
 
/**
 * @description generate Resume Pdf
 */
interviewRouter.post(
    "/resume/pdf/:interviewReportId",
    authMiddleware.authUser,
    interviewController.generateResumePdfController
)

interviewRouter.post(
    "/report/pdf/:interviewReportId",
    authMiddleware.authUser,
    interviewController.generateInterviewReportPdfController
)

interviewRouter.post(
    "/resume/builder/pdf",
    authMiddleware.authUser,
    interviewController.generateResumeFromDetailsPdfController
)
module.exports = interviewRouter;