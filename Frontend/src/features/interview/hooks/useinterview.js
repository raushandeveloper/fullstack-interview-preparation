import { useCallback, useContext } from 'react'
import {
  generateInterviewReport,
  getAllInterviewReports,
  getInterviewReportById,
  generateResumePdf,
  generateInterviewReportPdf,
  generateResumeFromDetails,
} from '../Services/interview.api.js'
import { InterviewContext } from '../interview.context.jsx'

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback

export const useInterview = () => {
  const context = useContext(InterviewContext)

  if (!context) {
    throw new Error('useInterview must be used within an InterviewProvider')
  }

  const {
    loading,
    setLoading,
    report,
    setReport,
    reports,
    setReports,
    reportsLoading,
    setReportsLoading,
    reportsError,
    setReportsError,
    error,
    setError,
  } = context

  const generateReport = useCallback(async (payload) => {
    setLoading(true)
    setError(null)

    try {
      const response = await generateInterviewReport(payload)
      const generatedReport = response?.interviewReport

      if (!generatedReport?._id) {
        setError('The server response did not include an interview report.')
        return null
      }

      setReport(generatedReport)
      return generatedReport
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to generate the interview report.'))
      return null
    } finally {
      setLoading(false)
    }
  }, [setError, setLoading, setReport])

  const getReportById = useCallback(async (interviewId) => {
    setLoading(true)
    setError(null)

    try {
      const response = await getInterviewReportById(interviewId)
      const interviewReport = response?.interviewReport

      if (!interviewReport) {
        setError('The server response did not include an interview report.')
        return null
      }

      setReport(interviewReport)
      return interviewReport
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to load this interview report.'))
      return null
    } finally {
      setLoading(false)
    }
  }, [setError, setLoading, setReport])

  const getReports = useCallback(async () => {
    setReportsLoading(true)
    setReportsError(null)

    try {
      const response = await getAllInterviewReports()

      if (!Array.isArray(response?.interviewReports)) {
        setReportsError('The server response did not include the interview reports.')
        return null
      }

      setReports(response.interviewReports)
      return response.interviewReports
    } catch (requestError) {
      setReportsError(getErrorMessage(requestError, 'Unable to load your interview reports.'))
      return null
    } finally {
      setReportsLoading(false)
    }
  }, [setReports, setReportsError, setReportsLoading])

  const getResumePdf = useCallback(async (interviewReportId) => {
    setLoading(true)
    setError(null)

    try {
      return await generateResumePdf(interviewReportId)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to generate the tailored resume.'))
      throw requestError
    } finally {
      setLoading(false)
    }
  }, [setError, setLoading])

  const getReportPdf = useCallback(async (interviewReportId) => {
    setLoading(true)
    setError(null)

    try {
      return await generateInterviewReportPdf(interviewReportId)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to export the interview report.'))
      throw requestError
    } finally {
      setLoading(false)
    }
  }, [setError, setLoading])

  const createResumePdf = useCallback(async (details) => {
    try {
      return await generateResumeFromDetails(details)
    } catch (requestError) {
      throw new Error(getErrorMessage(requestError, 'Unable to create your resume PDF.'))
    }
  }, [])

  return {
    loading,
    error,
    report,
    reports,
    reportsLoading,
    reportsError,
    generateReport,
    getReportById,
    getReports,
    getResumePdf,
    getReportPdf,
    createResumePdf,
  }
}
