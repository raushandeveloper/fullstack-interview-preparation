import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useInterview } from '../hooks/useinterview.js'
import '../style/interview.scss'

const downloadPdf = (pdf, fileName) => {
  const downloadUrl = URL.createObjectURL(pdf)
  const downloadLink = document.createElement('a')
  downloadLink.href = downloadUrl
  downloadLink.download = fileName
  document.body.append(downloadLink)
  downloadLink.click()
  downloadLink.remove()
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
}

const fallbackPreparationPlan = [
  {
    focus: 'Review key concepts',
    tasks: [
      'Revisit the main topics from your technical questions',
      'Write down any concepts you want to clarify',
    ],
  },
  {
    focus: 'Practice technical explanations',
    tasks: [
      'Explain your approach to common engineering problems out loud',
      'Review trade-offs in your past technical decisions',
    ],
  },
  {
    focus: 'Practice behavioral answers',
    tasks: [
      'Prepare concise STAR stories about collaboration and problem-solving',
      'Practice describing your impact with specific examples',
    ],
  },
  {
    focus: 'Mock interview and final review',
    tasks: [
      'Run through a timed mock interview using questions from this report',
      'Review your notes, prepare questions for the interviewer, and rest',
    ],
  },
  {
    focus: 'Final preparation',
    tasks: [
      'Review your strongest examples and key role requirements',
      'Prepare your interview setup and get a good night of rest',
    ],
  },
  {
    focus: 'Technical refresh',
    tasks: [
      'Revisit the technical concepts you found most challenging',
      'Practice explaining solutions clearly and concisely',
    ],
  },
  {
    focus: 'Interview readiness',
    tasks: [
      'Review your notes and prepare thoughtful questions for the interviewer',
      'Take a break and arrive ready to focus',
    ],
  },
]

const Interview = () => {
  const { interviewId } = useParams()
  const {
    loading,
    error,
    report,
    getReportById,
    getResumePdf,
    getReportPdf,
  } = useInterview()
  const [activeSection, setActiveSection] = useState('technical')
  const [resumeError, setResumeError] = useState(null)
  const [reportExportError, setReportExportError] = useState(null)
  const [isDownloadingResume, setIsDownloadingResume] = useState(false)
  const [isExportingReport, setIsExportingReport] = useState(false)

  useEffect(() => {
    if (interviewId && report?._id !== interviewId) {
      getReportById(interviewId)
    }
  }, [getReportById, interviewId, report?._id])

  if (report?._id !== interviewId) {
    return (
      <main className="interview-report">
        <div className="report-state">
          {loading ? (
            <p role="status">Loading your interview report...</p>
          ) : error ? (
            <>
              <h1>We couldn’t load this report</h1>
              <p role="alert">{error}</p>
              <Link to="/">Back to interview prep</Link>
            </>
          ) : (
            <p role="status">Loading your interview report...</p>
          )}
        </div>
      </main>
    )
  }

  const interviewReport = report
  const generatedPlan = Array.isArray(interviewReport.preparationPlan)
    ? interviewReport.preparationPlan
    : []
  const preparationPlan = Array.from({ length: 7 }, (_, index) => ({
    ...(generatedPlan[index] ?? fallbackPreparationPlan[index]),
    day: index + 1,
  }))

  const handleDownloadResume = async () => {
    setResumeError(null)
    setIsDownloadingResume(true)

    try {
      const pdf = await getResumePdf(interviewReport._id)
      downloadPdf(pdf, `tailored-resume-${interviewReport._id}.pdf`)
    } catch (downloadError) {
      setResumeError(downloadError.message || 'Unable to download the tailored resume.')
    } finally {
      setIsDownloadingResume(false)
    }
  }

  const handleExportReport = async () => {
    setReportExportError(null)
    setIsExportingReport(true)

    try {
      const pdf = await getReportPdf(interviewReport._id)
      downloadPdf(pdf, `interview-report-${interviewReport._id}.pdf`)
    } catch (downloadError) {
      setReportExportError(downloadError.message || 'Unable to export the interview report.')
    } finally {
      setIsExportingReport(false)
    }
  }

  return (
    <main className="interview-report">
      <div className="report-container">
        <div className="report-title">
          <div>
            <p className="report-kicker">PERSONALIZED INTERVIEW REPORT</p>
            <h1>Your interview blueprint</h1>
            <p className="report-subtitle">
              Questions, insights, and a focused plan to help you prepare with confidence.
            </p>
          </div>
          <div className="report-actions">
            <div className="report-action-buttons">
              <Link className="share-button back-button" to="/">
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M16 10H4m0 0 5-5m-5 5 5 5" />
                </svg>
                Back to plans
              </Link>
              <button
                className="share-button"
                type="button"
                onClick={handleExportReport}
                disabled={loading || isExportingReport || isDownloadingResume}
                aria-busy={isExportingReport}
              >
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M10 3v9m0 0 3.5-3.5M10 12 6.5 8.5M4 13v2.5A1.5 1.5 0 0 0 5.5 17h9a1.5 1.5 0 0 0 1.5-1.5V13" />
                </svg>
                {isExportingReport ? 'Preparing PDF...' : 'Export report'}
              </button>
            </div>
            {reportExportError && (
              <p className="report-export-error" role="alert">{reportExportError}</p>
            )}
          </div>
        </div>

        <div className="report-layout">
          <nav className="report-navigation" aria-label="Report sections">
            <p className="navigation-label">YOUR REPORT</p>
            <button
              className={`navigation-link ${activeSection === 'technical' ? 'active' : ''}`}
              type="button"
              aria-pressed={activeSection === 'technical'}
              onClick={() => setActiveSection('technical')}
            >
              <span className="navigation-icon" aria-hidden="true">01</span>
              <span>Technical questions</span>
              <span className="navigation-count">{interviewReport.technicalQuestions.length}</span>
            </button>
            <button
              className={`navigation-link ${activeSection === 'behavioral' ? 'active' : ''}`}
              type="button"
              aria-pressed={activeSection === 'behavioral'}
              onClick={() => setActiveSection('behavioral')}
            >
              <span className="navigation-icon" aria-hidden="true">02</span>
              <span>Behavioral questions</span>
              <span className="navigation-count">{interviewReport.behavioralQuestions.length}</span>
            </button>
            <button
              className={`navigation-link ${activeSection === 'roadmap' ? 'active' : ''}`}
              type="button"
              aria-pressed={activeSection === 'roadmap'}
              onClick={() => setActiveSection('roadmap')}
            >
              <span className="navigation-icon" aria-hidden="true">03</span>
              <span>Preparation roadmap</span>
              <span className="navigation-count">{preparationPlan.length}d</span>
            </button>
            <div className="navigation-tip">
              <span className="tip-sparkle" aria-hidden="true">✳</span>
              <p>Make the answers your own. Your real examples are what make them memorable.</p>
            </div>
          </nav>

          <div className="report-main">
            <section className="resume-download-panel" aria-label="Tailored resume download">
              <button
                className="resume-download-button"
                type="button"
                onClick={handleDownloadResume}
                disabled={loading || isDownloadingResume || isExportingReport}
                aria-busy={isDownloadingResume}
              >
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M10 3v9m0 0 3.5-3.5M10 12 6.5 8.5M4 13v2.5A1.5 1.5 0 0 0 5.5 17h9a1.5 1.5 0 0 0 1.5-1.5V13" />
                </svg>
                <span className="resume-download-button-copy">
                  <span className="resume-download-kicker">YOUR EXPERIENCE, TAILORED</span>
                  <strong>{isDownloadingResume ? 'Preparing your resume...' : 'Download Resume'}</strong>
                  <span>Your original experience, focused on the skills this role needs.</span>
                </span>
                <span className="resume-download-format">PDF</span>
              </button>
              {resumeError && <p className="resume-download-error" role="alert">{resumeError}</p>}
            </section>

            {activeSection === 'technical' && (
              <section className="report-section" id="technical-questions" aria-labelledby="technical-title">
              <div className="section-heading">
                <div>
                  <p className="section-kicker">01 / TECHNICAL</p>
                  <h2 id="technical-title">Technical questions</h2>
                  <p>Explore the technical topics most relevant to the role.</p>
                </div>
                <span className="section-count">{interviewReport.technicalQuestions.length} questions</span>
              </div>

              <div className="question-list">
                {interviewReport.technicalQuestions.map((item, index) => (
                  <article className="question-card" key={item.question}>
                    <div className="question-topline">
                      <span>QUESTION {String(index + 1).padStart(2, '0')}</span>
                      <span className="question-type">Technical</span>
                    </div>
                    <h3>{item.question}</h3>
                    <div className="question-intention">
                      <span className="intention-mark" aria-hidden="true">◎</span>
                      <p><strong>What this explores</strong>{item.intention}</p>
                    </div>
                    <details className="sample-answer">
                      <summary>
                        <span>View sample answer</span>
                        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <path d="m5 7.5 5 5 5-5" />
                        </svg>
                      </summary>
                      <p>{item.answer}</p>
                    </details>
                  </article>
                ))}
              </div>
              </section>
            )}

            {activeSection === 'behavioral' && (
              <section className="report-section" id="behavioral-questions" aria-labelledby="behavioral-title">
              <div className="section-heading">
                <div>
                  <p className="section-kicker">02 / BEHAVIORAL</p>
                  <h2 id="behavioral-title">Behavioral questions</h2>
                  <p>Prepare clear stories that show how you work with others and solve problems.</p>
                </div>
                <span className="section-count">{interviewReport.behavioralQuestions.length} questions</span>
              </div>

              <div className="question-list">
                {interviewReport.behavioralQuestions.map((item, index) => (
                  <article className="question-card" key={item.question}>
                    <div className="question-topline">
                      <span>QUESTION {String(index + 1).padStart(2, '0')}</span>
                      <span className="question-type behavioral">Behavioral</span>
                    </div>
                    <h3>{item.question}</h3>
                    <div className="question-intention">
                      <span className="intention-mark" aria-hidden="true">◎</span>
                      <p><strong>What this explores</strong>{item.intention}</p>
                    </div>
                    <details className="sample-answer">
                      <summary>
                        <span>View sample answer</span>
                        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <path d="m5 7.5 5 5 5-5" />
                        </svg>
                      </summary>
                      <p>{item.answer}</p>
                    </details>
                  </article>
                ))}
              </div>
              </section>
            )}

            {activeSection === 'roadmap' && (
              <section className="report-section roadmap-section" id="preparation-plan" aria-labelledby="roadmap-title">
              <div className="section-heading">
                <div>
                  <p className="section-kicker">03 / YOUR NEXT STEPS</p>
                  <h2 id="roadmap-title">Seven-day preparation roadmap</h2>
                  <p>A practical sequence to help you focus your preparation.</p>
                </div>
              </div>

              <div className="roadmap-list">
                {preparationPlan.map((day) => (
                  <article className="roadmap-day" key={day.day}>
                    <div className="day-marker">
                      <span>DAY</span>
                      <strong>{String(day.day).padStart(2, '0')}</strong>
                    </div>
                    <div className="day-content">
                      <h3>{day.focus}</h3>
                      <ul>
                        {day.tasks.map((task) => <li key={task}>{task}</li>)}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
              </section>
            )}
          </div>

          <aside className="report-insights" aria-label="Interview insights">
            <section className="insight-card match-card" aria-labelledby="match-title">
              <div className="insight-heading">
                <div>
                  <p className="insight-kicker">ROLE ALIGNMENT</p>
                  <h2 id="match-title">Your match score</h2>
                </div>
                <span className="match-sparkle" aria-hidden="true">✳</span>
              </div>
              <div
                className="match-ring"
                role="img"
                aria-label={`${interviewReport.matchScore}% match`}
                style={{ '--match-score': `${interviewReport.matchScore}%` }}
              >
                <div className="match-ring-center">
                  <strong>{interviewReport.matchScore}</strong>
                  <span>out of 100</span>
                </div>
              </div>
              <p className="match-description">Strong alignment with the role requirements.</p>
              <div className="match-scale">
                <span>Role alignment</span>
                <strong>{interviewReport.matchScore}%</strong>
              </div>
              <div className="match-track" aria-hidden="true">
                <span style={{ width: `${interviewReport.matchScore}%` }} />
              </div>
            </section>

            <section className="insight-card skill-card" aria-labelledby="skill-gaps-title">
              <div className="insight-heading">
                <div>
                  <p className="insight-kicker">GROWTH AREAS</p>
                  <h2 id="skill-gaps-title">Skill gaps</h2>
                </div>
                <span className="skill-count">{interviewReport.skillGaps.length}</span>
              </div>
              {interviewReport.skillGaps.length === 0 ? (
                <div className="no-gaps">
                  <span className="no-gaps-icon" aria-hidden="true">✓</span>
                  <div>
                    <strong>Nothing flagged</strong>
                    <p>No specific skill gaps were identified in this report.</p>
                  </div>
                </div>
              ) : (
                <ul className="skill-gap-list">
                  {interviewReport.skillGaps.map((gap, index) => (
                    <li className="skill-gap-item" key={`${gap.skill}-${gap.severity}-${index}`}>
                      <span>{gap.skill}</span>
                      <span className={`skill-gap-severity severity-${gap.severity}`}>
                        {gap.severity}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="insight-card ask-card" aria-labelledby="ask-title">
              <p className="insight-kicker">NEED A HAND?</p>
              <h2 id="ask-title">Ask about your report</h2>
              <p className="ask-description">Have a question about a topic or answer? Start with a prompt.</p>
              <div className="ask-input-wrap">
                <input type="text" aria-label="Ask a question about your report" placeholder="Ask a question..." />
                <button type="button" aria-label="Send question">
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M3.5 10h12m-5-5 5 5-5 5" />
                  </svg>
                </button>
              </div>
              <p className="prompt-label">TRY A TOPIC</p>
              <button className="topic-prompt" type="button">
                <span aria-hidden="true">✦</span>
                Explain the Node.js event loop
              </button>
            </section>
          </aside>
        </div>

        <footer className="report-footer">
          <span>Prepared for your next interview</span>
          <span>Take a breath. You’ve got this.</span>
        </footer>
      </div>
    </main>
  )
}

export default Interview
