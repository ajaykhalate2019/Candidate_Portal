import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const CandidateForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    positionAppliedFor: '',
    currentPosition: '',
    experienceInYears: ''
  });
  const [resume, setResume] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const positions = [
    'Software Engineer',
    'Senior Software Engineer',
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'DevOps Engineer',
    'Product Manager',
    'Data Scientist',
    'UI/UX Designer',
    'Other'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      return;
    }

    if (file.type !== 'application/pdf') {
      setErrors(prev => ({
        ...prev,
        resume: 'Only PDF files are allowed'
      }));
      setResume(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors(prev => ({
        ...prev,
        resume: 'Resume file size must not exceed 5 MB'
      }));
      setResume(null);
      return;
    }

    setResume(file);
    setErrors(prev => ({
      ...prev,
      resume: ''
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First Name is required';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last Name is required';
    }
    if (!formData.positionAppliedFor.trim()) {
      newErrors.positionAppliedFor = 'Position Applied For is required';
    }
    if (!formData.currentPosition.trim()) {
      newErrors.currentPosition = 'Current Position is required';
    }

    const experienceRaw = formData.experienceInYears;
    const experienceValue = Number(experienceRaw);
    if (experienceRaw === '' || Number.isNaN(experienceValue) || experienceValue < 0) {
      newErrors.experienceInYears = 'Experience must be a valid non-negative number';
    }
    if (!resume) {
      newErrors.resume = 'Resume file is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('firstName', formData.firstName.trim());
      formDataToSend.append('lastName', formData.lastName.trim());
      formDataToSend.append('positionAppliedFor', formData.positionAppliedFor.trim());
      formDataToSend.append('currentPosition', formData.currentPosition.trim());
      formDataToSend.append('experienceInYears', formData.experienceInYears);
      formDataToSend.append('resume', resume);

      const response = await axios.post('http://localhost:5000/api/candidates/submit-info', formDataToSend);

      const dataToStore = {
        ...formData,
        resumeFileId: response.data.resumeFileId,
        resumeFileName: response.data.resumeFileName,
        candidateData: response.data.candidateData
      };

      sessionStorage.setItem('candidateData', JSON.stringify(dataToStore));
      navigate('/video');
    } catch (error) {
      console.error('Error submitting form:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText
      });

      let errorMessage = 'Failed to submit form. Please try again.';

      if (error.response) {
        errorMessage = error.response.data?.error || `Server error: ${error.response.status} ${error.response.statusText}`;
      } else if (error.request) {
        errorMessage = 'Unable to connect to server. Please make sure the server is running on http://localhost:5000';
      } else {
        errorMessage = error.message || 'An unexpected error occurred';
      }

      setErrors({
        submit: errorMessage
      });
    } finally {
      setLoading(false);
    }
  };

  const progressValue = 33;

  return (
    <div className="page-wrapper">
      <div className="step-card">
        <div className="step-card__header">
          <h1 className="step-card__title">Candidate Application</h1>
          <p className="step-card__subtitle">Step 1 of 3</p>
          <div className="step-card__progress">
            <div className="step-card__progress-value" style={{ width: `${progressValue}%` }} />
          </div>
        </div>

        <div className="step-card__body">
          {errors.submit && (
            <div className="banner banner--error">
              {errors.submit}
            </div>
          )}

          <form className="step-form" onSubmit={handleSubmit}>
            <div className="form-grid form-grid--two">
              <div className="form-field">
                <label htmlFor="firstName" className="field-label">
                  First Name <span className="required-indicator">*</span>
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  className={`modern-input ${errors.firstName ? 'has-error' : ''}`}
                  placeholder="e.g., Jane"
                  value={formData.firstName}
                  onChange={handleChange}
                  autoComplete="given-name"
                />
                {errors.firstName && <span className="field-error">{errors.firstName}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="lastName" className="field-label">
                  Last Name <span className="required-indicator">*</span>
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  className={`modern-input ${errors.lastName ? 'has-error' : ''}`}
                  placeholder="e.g., Doe"
                  value={formData.lastName}
                  onChange={handleChange}
                  autoComplete="family-name"
                />
                {errors.lastName && <span className="field-error">{errors.lastName}</span>}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="positionAppliedFor" className="field-label">
                Position Applied For <span className="required-indicator">*</span>
              </label>
              <input
                id="positionAppliedFor"
                name="positionAppliedFor"
                type="text"
                className={`modern-input ${errors.positionAppliedFor ? 'has-error' : ''}`}
                placeholder="e.g., Software Engineer"
                value={formData.positionAppliedFor}
                onChange={handleChange}
                list="position-suggestions"
              />
              <datalist id="position-suggestions">
                {positions.map(position => (
                  <option value={position} key={position} />
                ))}
              </datalist>
              {errors.positionAppliedFor && <span className="field-error">{errors.positionAppliedFor}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="currentPosition" className="field-label">
                Current Position <span className="required-indicator">*</span>
              </label>
              <input
                id="currentPosition"
                name="currentPosition"
                type="text"
                className={`modern-input ${errors.currentPosition ? 'has-error' : ''}`}
                placeholder="e.g., Junior Developer"
                value={formData.currentPosition}
                onChange={handleChange}
              />
              {errors.currentPosition && <span className="field-error">{errors.currentPosition}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="experienceInYears" className="field-label">
                Years of Experience <span className="required-indicator">*</span>
              </label>
              <input
                id="experienceInYears"
                name="experienceInYears"
                type="number"
                className={`modern-input ${errors.experienceInYears ? 'has-error' : ''}`}
                placeholder="e.g., 5"
                min="0"
                step="0.5"
                value={formData.experienceInYears}
                onChange={handleChange}
              />
              {errors.experienceInYears && <span className="field-error">{errors.experienceInYears}</span>}
            </div>

            <div className="form-field">
              <label className="field-label" htmlFor="resumeUpload">
                Upload Resume (PDF only, max 5 MB) <span className="required-indicator">*</span>
              </label>
              <div className={`file-upload ${errors.resume ? 'has-error' : ''}`}>
                <label htmlFor="resumeUpload" className="file-upload__label">
                  <span className="file-upload__button">Choose File</span>
                  <span className="file-upload__name">{resume ? resume.name : 'No file chosen'}</span>
                </label>
                <input
                  id="resumeUpload"
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                />
              </div>
              <p className="input-hint">Accepted format: PDF (max 5 MB)</p>
              {resume && (
                <p className="muted-text">Selected: {resume.name} ({(resume.size / 1024 / 1024).toFixed(2)} MB)</p>
              )}
              {errors.resume && <span className="field-error">{errors.resume}</span>}
            </div>

            <div className="form-footer">
              <button type="submit" className="button button--primary button--full" disabled={loading}>
                {loading ? 'Submitting…' : 'Next: Record Video'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CandidateForm;