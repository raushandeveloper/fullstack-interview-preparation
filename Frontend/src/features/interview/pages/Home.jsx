import { useEffect, useRef, useState } from 'react'
import '../style/home.scss'
import { useInterview } from '../hooks/useinterview.js'
import { Link, useNavigate } from 'react-router'

const initialResumeDetails = {
  fullName: '',
  targetRole: '',
  email: '',
  phone: '',
  location: '',
  linkedinUrl: '',
  portfolioUrl: '',
  professionalSummary: '',
  skillsText: '',
  workExperience: '',
  projects: '',
  education: '',
  certifications: '',
  languages: '',
}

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

const formatPlanDate = (value) => {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

const Home = () => {
    const {
      loading,
      error,
      generateReport,
      reports,
      reportsLoading,
      reportsError,
      getReports,
      createResumePdf,
    } = useInterview()
    const [jobDescription, setJobDescription] = useState('')
    const [selfDescription, setSelfDescription] = useState('')
    const [resumeSource, setResumeSource] = useState('upload')
    const [resumeDetails, setResumeDetails] = useState(initialResumeDetails)
    const [generatedResumeFile, setGeneratedResumeFile] = useState(null)
    const [resumeBuilderLoading, setResumeBuilderLoading] = useState(false)
    const [resumeBuilderError, setResumeBuilderError] = useState(null)
    const resumeinputRef = useRef()
    const resumeBuilderFieldsRef = useRef()

    const navigate = useNavigate()

    useEffect(() => {
        getReports()
    }, [getReports])

    const handleGenerateReport = async (event) => {
        event.preventDefault()
        const resumeFile = resumeSource === 'builder'
          ? generatedResumeFile
          : resumeinputRef.current?.files?.[0]

        if (!resumeFile) {
            setResumeBuilderError('Create and download your resume PDF before generating the interview plan.')
            return
        }

        const report = await generateReport({ jobDescription, selfDescription, resumeFile })

        if (report?._id) {
            navigate(`/interview/${report._id}`)
        }
    }

    const handleResumeDetailsChange = (event) => {
        const { name, value } = event.target
        setResumeDetails((currentDetails) => ({ ...currentDetails, [name]: value }))
        setGeneratedResumeFile(null)
        setResumeBuilderError(null)
    }

    const handleResumeSourceChange = (source) => {
        setResumeSource(source)
        setGeneratedResumeFile(null)
        setResumeBuilderError(null)
    }

    const handleCreateResume = async () => {
        const invalidField = resumeBuilderFieldsRef.current?.querySelector(':invalid')
        if (invalidField) {
            invalidField.reportValidity()
            return
        }

        const skills = resumeDetails.skillsText
            .split(',')
            .map((skill) => skill.trim())
            .filter(Boolean)
        if (skills.length === 0) {
            setResumeBuilderError('Add at least one skill, separated by commas.')
            return
        }

        setResumeBuilderLoading(true)
        setResumeBuilderError(null)

        try {
            const pdf = await createResumePdf({
                ...resumeDetails,
                skills,
            })
            const name = resumeDetails.fullName
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '') || 'my'
            const fileName = `${name}-resume.pdf`

            setGeneratedResumeFile(new File([pdf], fileName, { type: 'application/pdf' }))
            downloadPdf(pdf, fileName)
        } catch (createError) {
            setResumeBuilderError(createError.message || 'Unable to create your resume PDF.')
        } finally {
            setResumeBuilderLoading(false)
        }
    }

  return (
    <main className="interview-home">
      <div className="page-content">
        <section className="welcome-section" aria-labelledby="page-title">
          <h1 id="page-title">
            Create your
            <span> custom interview plan.</span>
          </h1>
          <p className="welcome-copy">
            Let our AI analyze the job requirements and your unique profile to generate a personalized interview report. Get tailored questions, insights, and strategies to help you prepare with confidence.
          </p>
        </section>

        <section className="interview-workspace" aria-label="Interview preparation">
          <form className="brief-card" onSubmit={handleGenerateReport}>
            <div className="card-heading">
              <div className="heading-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M7 3.75h7l4.25 4.5v12H7a2 2 0 0 1-2-2v-12a2.5 2.5 0 0 1 2-2.5Z" />
                  <path d="M14 4v5h4M8.5 13h7M8.5 16.5h7" />
                </svg>
              </div>
              <div>
                <h2>Build your interview brief</h2>
                <p>Tell us about the opportunity and what you bring.</p>
              </div>
              <span className="required-legend"><i aria-hidden="true">*</i> Required</span>
            </div>

            <div className="brief-fields">
              <div className="field-group job-description-field">
                <div className="field-label-row">
                  <label htmlFor="jobDescription">Job description <span className="required-mark">*</span></label>
                  <span className="field-hint">Required</span>
                </div>
                <textarea
                  onChange={(event) => setJobDescription(event.target.value)}
                  name="jobDescription"
                  id="jobDescription"
                  placeholder="Paste the job description here. Include the responsibilities and qualifications..."
                  required
                />
                <p className="field-helper">We’ll use this to tailor your questions to the role.</p>
              </div>

              <div className="field-group resume-field">
                <div className="field-label-row">
                  <span className="resume-field-label">Resume</span>
                  <span className="field-hint">
                    {resumeSource === 'upload' ? 'Required' : 'Create one here'}
                  </span>
                </div>
                <div className="resume-source-switch" role="group" aria-label="Choose how to provide your resume">
                  <button
                    className={resumeSource === 'upload' ? 'selected' : ''}
                    type="button"
                    aria-pressed={resumeSource === 'upload'}
                    onClick={() => handleResumeSourceChange('upload')}
                  >
                    I have a resume
                  </button>
                  <button
                    className={resumeSource === 'builder' ? 'selected' : ''}
                    type="button"
                    aria-pressed={resumeSource === 'builder'}
                    onClick={() => handleResumeSourceChange('builder')}
                  >
                    I need to create one
                  </button>
                </div>

                {resumeSource === 'upload' ? (
                  <label className="upload-zone" htmlFor="resume">
                    <input
                      ref={resumeinputRef}
                      className="upload-input"
                      type="file"
                      name="resume"
                      id="resume"
                      accept=".pdf,application/pdf"
                      required
                    />
                    <span className="upload-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none">
                        <path d="M12 15V4m0 0L8 8m4-4 4 4M5 14v4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14" />
                      </svg>
                    </span>
                    <span className="upload-copy">
                      <strong>Choose a file <span>to upload</span></strong>
                      <small>PDF format</small>
                    </span>
                    <svg className="upload-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M7 17 17 7M7 7h10v10" />
                    </svg>
                  </label>
                ) : (
                  <div className="resume-builder">
                    <div className="resume-builder-intro">
                      <strong>No resume yet? Let’s build yours.</strong>
                      <p>Fill in what you know. If you’re a fresher, you can skip work experience and add projects instead.</p>
                    </div>

                    <div className="resume-builder-fields" ref={resumeBuilderFieldsRef}>
                      <section className="resume-builder-section">
                        <h3>Personal details</h3>
                        <div className="resume-builder-grid">
                          <label className="resume-builder-field">
                            Full name <span>*</span>
                            <input
                              autoComplete="name"
                              name="fullName"
                              onChange={handleResumeDetailsChange}
                              required
                              value={resumeDetails.fullName}
                            />
                          </label>
                          <label className="resume-builder-field">
                            Email address <span>*</span>
                            <input
                              autoComplete="email"
                              name="email"
                              onChange={handleResumeDetailsChange}
                              required
                              type="email"
                              value={resumeDetails.email}
                            />
                          </label>
                          <label className="resume-builder-field">
                            Phone number
                            <input
                              autoComplete="tel"
                              name="phone"
                              onChange={handleResumeDetailsChange}
                              type="tel"
                              value={resumeDetails.phone}
                            />
                          </label>
                          <label className="resume-builder-field">
                            City / location
                            <input
                              autoComplete="address-level2"
                              name="location"
                              onChange={handleResumeDetailsChange}
                              value={resumeDetails.location}
                            />
                          </label>
                          <label className="resume-builder-field">
                            Target role
                            <input
                              name="targetRole"
                              onChange={handleResumeDetailsChange}
                              placeholder="e.g. Frontend Developer"
                              value={resumeDetails.targetRole}
                            />
                          </label>
                          <label className="resume-builder-field">
                            LinkedIn profile
                            <input
                              name="linkedinUrl"
                              onChange={handleResumeDetailsChange}
                              placeholder="https://linkedin.com/in/your-name"
                              type="url"
                              value={resumeDetails.linkedinUrl}
                            />
                          </label>
                          <label className="resume-builder-field resume-builder-full-width">
                            Portfolio or GitHub link
                            <input
                              name="portfolioUrl"
                              onChange={handleResumeDetailsChange}
                              placeholder="https://github.com/your-name"
                              type="url"
                              value={resumeDetails.portfolioUrl}
                            />
                          </label>
                        </div>
                      </section>

                      <section className="resume-builder-section">
                        <h3>Profile and skills</h3>
                        <div className="resume-builder-grid">
                          <label className="resume-builder-field resume-builder-full-width">
                            Professional summary <span>*</span>
                            <textarea
                              name="professionalSummary"
                              onChange={handleResumeDetailsChange}
                              placeholder="Write 2–4 lines about your strengths, interests, and the kind of work you want to do."
                              required
                              minLength={20}
                              value={resumeDetails.professionalSummary}
                            />
                          </label>
                          <label className="resume-builder-field resume-builder-full-width">
                            Skills <span>*</span>
                            <input
                              name="skillsText"
                              onChange={handleResumeDetailsChange}
                              placeholder="JavaScript, React, communication..."
                              required
                              value={resumeDetails.skillsText}
                            />
                            <small>Separate skills with commas.</small>
                          </label>
                        </div>
                      </section>

                      <section className="resume-builder-section">
                        <h3>Experience and education</h3>
                        <div className="resume-builder-grid">
                          <label className="resume-builder-field resume-builder-full-width">
                            Work experience
                            <textarea
                              name="workExperience"
                              onChange={handleResumeDetailsChange}
                              placeholder="Role, company, dates, and what you accomplished. Leave blank if you’re just starting out."
                              value={resumeDetails.workExperience}
                            />
                          </label>
                          <label className="resume-builder-field resume-builder-full-width">
                            Projects
                            <textarea
                              name="projects"
                              onChange={handleResumeDetailsChange}
                              placeholder="Project name, tools used, and what you built or learned."
                              value={resumeDetails.projects}
                            />
                          </label>
                          <label className="resume-builder-field resume-builder-full-width">
                            Education <span>*</span>
                            <textarea
                              name="education"
                              onChange={handleResumeDetailsChange}
                              placeholder="Degree or course, institution, and graduation year."
                              required
                              value={resumeDetails.education}
                            />
                          </label>
                          <label className="resume-builder-field">
                            Certifications
                            <textarea
                              name="certifications"
                              onChange={handleResumeDetailsChange}
                              placeholder="Courses or certificates"
                              value={resumeDetails.certifications}
                            />
                          </label>
                          <label className="resume-builder-field">
                            Languages
                            <textarea
                              name="languages"
                              onChange={handleResumeDetailsChange}
                              placeholder="e.g. English, Hindi"
                              value={resumeDetails.languages}
                            />
                          </label>
                        </div>
                      </section>
                    </div>

                    <button
                      className="generate-button resume-builder-button"
                      type="button"
                      onClick={handleCreateResume}
                      disabled={resumeBuilderLoading}
                      aria-busy={resumeBuilderLoading}
                    >
                      {resumeBuilderLoading ? 'Creating your resume...' : 'Generate & download resume PDF'}
                      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <path d="M10 3v9m0 0 3.5-3.5M10 12 6.5 8.5M4 13v2.5A1.5 1.5 0 0 0 5.5 17h9a1.5 1.5 0 0 0 1.5-1.5V13" />
                      </svg>
                    </button>
                    {generatedResumeFile && (
                      <p className="resume-builder-success" role="status">
                        Your PDF is ready and will be used for the interview report.
                      </p>
                    )}
                    {resumeBuilderError && <p className="resume-builder-error" role="alert">{resumeBuilderError}</p>}
                  </div>
                )}
              </div>

              <div className="field-group self-description-field">
                <div className="field-label-row">
                  <label htmlFor="selfDescription">A little about you</label>
                  <span className="field-hint">Required</span>
                </div>
                <textarea
                  onChange={(event) => setSelfDescription(event.target.value)}
                  name="selfDescription"
                  id="selfDescription"
                  placeholder="Share your strengths, experience, or anything you’d like to highlight..."
                  required
                />
              </div>
            </div>

            <div className="card-footer">
              <p className="footer-note">
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M10 2.5 3.5 5v4.4c0 4.1 2.8 6.7 6.5 8.1 3.7-1.4 6.5-4 6.5-8.1V5L10 2.5Z" />
                  <path d="m7.5 10 1.7 1.7 3.5-3.5" />
                </svg>
                Your details help personalize your report.
              </p>
              <button className="generate-button" type="submit" disabled={loading} aria-busy={loading}>
                {loading ? 'Generating report...' : 'Generate interview report'}
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M4 10h12m-5-5 5 5-5 5" />
                </svg>
              </button>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
          </form>

          <aside className="guidance-card" aria-labelledby="guidance-title">
            <div className="guidance-art" aria-hidden="true">
              <span className="art-orbit art-orbit-one" />
              <span className="art-orbit art-orbit-two" />
              <span className="art-star art-star-one">✦</span>
              <span className="art-star art-star-two">✳</span>
              <span className="art-core">
                <svg viewBox="0 0 48 48" fill="none">
                  <path d="M24 6 28.6 19.4 42 24l-13.4 4.6L24 42l-4.6-13.4L6 24l13.4-4.6L24 6Z" />
                </svg>
              </span>
              <span className="art-caption">MADE FOR YOU</span>
            </div>

            <div className="guidance-copy">
              <p className="guidance-eyebrow">A clearer way to prepare</p>
              <h2 id="guidance-title">Walk in ready.<br />Leave an impression.</h2>
              <p className="guidance-description">
                Turn your experience and the role requirements into a plan you
                can feel confident about.
              </p>

              <ol className="prep-steps">
                <li>
                  <span className="step-number">01</span>
                  <span>Share the role and your experience</span>
                </li>
                <li>
                  <span className="step-number">02</span>
                  <span>Get questions tailored to the opportunity</span>
                </li>
                <li>
                  <span className="step-number">03</span>
                  <span>Review your personalized interview report</span>
                </li>
              </ol>
            </div>

            <div className="guidance-footer">
              <span className="guidance-footer-mark" aria-hidden="true">✳</span>
              <span>One thoughtful step closer to your next role.</span>
            </div>
          </aside>
        </section>

        <section className="recent-plans" aria-labelledby="recent-plans-title">
          <div className="recent-plans-heading">
            <div>
              <p className="recent-plans-kicker">YOUR SAVED REPORTS</p>
              <h2 id="recent-plans-title">My Recent Interview Plans</h2>
              <p>Pick up where you left off and revisit a previous report.</p>
            </div>
            <span className="recent-plans-count">
              {reports.length} {reports.length === 1 ? 'plan' : 'plans'}
            </span>
          </div>

          {reportsLoading ? (
            <p className="recent-plans-message" role="status">Loading your saved plans...</p>
          ) : reportsError ? (
            <div className="recent-plans-error">
              <p role="alert">{reportsError}</p>
              <button type="button" onClick={getReports}>Try again</button>
            </div>
          ) : reports.length > 0 ? (
            <div className="recent-plans-grid">
              {reports.map((plan) => (
                <Link className="recent-plan-card" key={plan._id} to={`/interview/${plan._id}`}>
                  <div className="recent-plan-topline">
                    <span className="recent-plan-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none">
                        <path d="M7 3.75h7l4.25 4.5v12H7a2 2 0 0 1-2-2v-12a2.5 2.5 0 0 1 2-2.5Z" />
                        <path d="M14 4v5h4M8.5 13h7M8.5 16.5h5" />
                      </svg>
                    </span>
                    <span className="recent-plan-score">
                      {typeof plan.matchScore === 'number' ? `${plan.matchScore}% match` : 'Saved plan'}
                    </span>
                  </div>
                  <h3>{plan.title || plan.position_applied || 'Interview plan'}</h3>
                  <p className="recent-plan-date">{formatPlanDate(plan.createdAt)}</p>
                  <span className="recent-plan-link">
                    View report
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M4 10h12m-5-5 5 5-5 5" />
                    </svg>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="recent-plans-empty">
              <span className="empty-plan-icon" aria-hidden="true">✳</span>
              <div>
                <h3>No interview plans yet</h3>
                <p>Your generated interview reports will be saved here.</p>
              </div>
            </div>
          )}
        </section>

        <footer className="page-footer">
          <span>A thoughtful start to your next interview.</span>
          <span>Prepare with purpose.</span>
        </footer>
      </div>
    </main>
  )
}

export default Home
