const mongoose = require("mongoose");


/**
 * Stores candidate details, generated assessments, interview questions, and preparation plans.
 */

const technicalQuestionSchema = new mongoose.Schema({
    question:{
        type: String,
        required: [true, "Technical question is required"],
    },
    intention:{
        type: String,
        required: [true, "Intention is required"],
    },
    answer:{
        type: String,
        required: [true, "Answer is required"],
    }
},{
    _id: false
})

const behavioralQuestionSchema = new mongoose.Schema({
    question:{
        type: String,
        required: [true, "Behavioral question is required"],
    },
    intention:{
        type: String,
        required: [true, "Intention is required"],
    },
    answer:{
        type: String,
        required: [true, "Answer is required"],
    }
},{
    _id: false
})

const skillGapSchema = new mongoose.Schema({
    skill:{
        type: String,
        required: [true, "Skill is required"],
    },
    severity:{
        type: String,
        enum : ["low","medium","high"],
        required: [true, "Severity is required"],
    }
},{
    _id: false
})


const preparationPlanSchema = new mongoose.Schema({
    day:{
        type: Number,
        required: [true, "Day is required"],
    },
    focus:{
        type: String,
        required: [true, "Focus is required"],
    },
    tasks:{
        type: [String],
        required: [true, "Tasks are required"],
    }
},{
    _id: false
})

const technicalAssessmentSkillSchema = new mongoose.Schema({
    skill: { type: String, required: true },
    assessment: {
        type: String,
        enum: ["Strong", "Good", "Needs Improvement", "Not Evident"],
        required: true,
    },
    evidence: { type: String, required: true },
}, { _id: false });

const technicalAssessmentSchema = new mongoose.Schema({
    summary: { type: String, required: true },
    skills: { type: [technicalAssessmentSkillSchema], required: true },
}, { _id: false });

const interviewReportSchema = new mongoose.Schema(
    {
        candidate_name: { type: String, required: true },
        position_applied: { type: String, required: true },
        date_of_interview: { type: String, default: "" },
        interviewer_name: { type: String, default: "" },
        overall_recommendation: {
            type: String,
            enum: ["Strongly Recommend", "Recommend", "Hold", "Do Not Recommend"],
            required: true,
        },
        strength: { type: [String], default: [] },
        area_for_improvement: { type: [String], default: [] },
        technical_assessment: {
            type: technicalAssessmentSchema,
            required: true,
        },
        jobDescription: {   
            type: String,
            required: [true, "Job description is required"],
        },
        resumeText: {
            type: String,
        },
        selfDescription: {
            type: String,
        },
        matchScore: {
            type: Number,
            min:0,
            max:100,
        },
        technicalQuestions: [technicalQuestionSchema],
        behavioralQuestions: [behavioralQuestionSchema],
        skillGaps: [skillGapSchema],
        preparationPlan: [preparationPlanSchema],
        user:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "users"
        }
    },
    {
        timestamps: true,
    })
    
    const interviewReportModel = mongoose.model("InterviewReport", interviewReportSchema);

    module.exports = interviewReportModel;