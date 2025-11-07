import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const ReviewPage = () => {
  const { candidateId } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCandidate = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/candidates/${candidateId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch candidate data');
        }
        const data = await response.json();
        setCandidate(data);
      } catch (err) {
        console.error('Error fetching candidate:', err);
        setError('Failed to load candidate information');
      } finally {
        setLoading(false);
      }
    };

    if (candidateId) {
      fetchCandidate();
    } else {
      setError('No candidate ID provided');
      setLoading(false);
    }
  }, [candidateId]);

  const resumeUrl = candidate
    ? `http://localhost:5000/api/candidates/resume/${candidate.resumeFileId}`
    : '';
  const videoUrl = candidate
    ? `http://localhost:5000/api/candidates/video/${candidate.videoFileId}`
    : '';

  const progressValue = 100;

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="step-card step-card--loading">
          <div className="loading-indicator" />
          <p className="loading-text">Loading candidate details…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="step-card">
        <div className="step-card__header">
          <h1 className="step-card__title">Review &amp; Submit</h1>
          <p className="step-card__subtitle">Step 3 of 3</p>
          <div className="step-card__progress">
            <div className="step-card__progress-value" style={{ width: `${progressValue}%` }} />
          </div>
        </div>

        <div className="step-card__body">
          {(error || !candidate) ? (
            <>
              <div className="banner banner--error">
                {error || 'Candidate information not found'}
              </div>
              <div className="action-row action-row--end">
                <button type="button" className="button button--primary" onClick={() => navigate('/')}>Back to Form</button>
              </div>
            </>
          ) : (
            <>
              <div className="banner banner--success">
                <h3>Submission complete 🎉</h3>
                <p>Thank you for submitting your application. Review your details below.</p>
              </div>

              <div className="details-list">
                <div className="details-row">
                  <span className="details-label">First Name</span>
                  <span className="details-value">{candidate.firstName}</span>
                </div>
                <div className="details-row">
                  <span className="details-label">Last Name</span>
                  <span className="details-value">{candidate.lastName}</span>
                </div>
                <div className="details-row">
                  <span className="details-label">Position Applied For</span>
                  <span className="details-value">{candidate.positionAppliedFor}</span>
                </div>
                <div className="details-row">
                  <span className="details-label">Current Position</span>
                  <span className="details-value">{candidate.currentPosition}</span>
                </div>
                <div className="details-row">
                  <span className="details-label">Years of Experience</span>
                  <span className="details-value">{candidate.experienceInYears}</span>
                </div>
              </div>

              <div className="media-grid">
                <div className="media-card">
                  <div className="media-card__header">
                    <h4>Resume</h4>
                    <p>Download the resume you uploaded.</p>
                  </div>
                  <a
                    className="button button--outline button--full"
                    href={resumeUrl}
                    download={candidate.resumeFileName}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Download Resume (PDF)
                  </a>
                </div>

                <div className="media-card">
                  <div className="media-card__header">
                    <h4>Video Introduction</h4>
                    <p>Replay your recorded video.</p>
                  </div>
                  <video
                    src={videoUrl}
                    controls
                    className="video-preview recorded-preview"
                  />
                </div>
              </div>

              <div className="action-row action-row--end">
                <button type="button" className="button button--primary" onClick={() => navigate('/')}>Submit Another Application</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewPage;

