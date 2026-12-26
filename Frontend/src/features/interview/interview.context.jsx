import { createContext, useState } from 'react'

export const InterviewContext = createContext(null)

export const InterviewProvider = ({ children }) => {
  const [loading, setLoading] = useState(false)
  const [report, setReport] = useState(null)
  const [reports, setReports] = useState([])
  const [reportsLoading, setReportsLoading] = useState(false)
  const [reportsError, setReportsError] = useState(null)
  const [error, setError] = useState(null)

  return (
    <InterviewContext.Provider
      value={{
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
      }}
    >
      {children}
    </InterviewContext.Provider>
  )
}
