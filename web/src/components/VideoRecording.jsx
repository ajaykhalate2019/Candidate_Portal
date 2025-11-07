import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Card, Button, Alert, ListGroup } from 'react-bootstrap';
import axios from 'axios';

const VideoRecording = () => {
  const navigate = useNavigate();
  const [candidateData, setCandidateData] = useState(null);
  const [stream, setStream] = useState(null);
  const [recording, setRecording] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);

  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const durationRef = useRef(0);

  const MAX_DURATION = 90; // 90 seconds

  useEffect(() => {
    // Load candidate data from sessionStorage
    const stored = sessionStorage.getItem('candidateData');
    if (stored) {
      setCandidateData(JSON.parse(stored));
    } else {
      // If no data, redirect to form
      navigate('/');
    }
  }, [navigate]);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [stream]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      setStream(mediaStream);
      setPermissionGranted(true);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setError('');
    } catch (err) {
      console.error('Error accessing camera/microphone:', err);
      setError('Failed to access camera and microphone. Please grant permissions and try again.');
      setPermissionGranted(false);
    }
  };

  const startRecording = () => {
    if (!stream) {
      setError('Please start camera first');
      return;
    }

    chunksRef.current = [];
    durationRef.current = 0;
    setDuration(0);
    setRecordedVideo(null);

    try {
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp8,opus'
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const videoUrl = URL.createObjectURL(blob);
        setRecordedVideo({ blob, url: videoUrl });
      };

      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      setRecording(true);

      // Start timer
      timerRef.current = setInterval(() => {
        durationRef.current += 1;
        setDuration(durationRef.current);

        // Auto-stop at 90 seconds
        if (durationRef.current >= MAX_DURATION) {
          stopRecording();
        }
      }, 1000);
    } catch (err) {
      console.error('Error starting recording:', err);
      setError('Failed to start recording. Please try again.');
      setRecording(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRecording(false);
  };

  const handleSubmit = async () => {
    if (!recordedVideo) {
      setError('Please record a video first');
      return;
    }

    if (!candidateData) {
      setError('Candidate data is missing. Please start over.');
      navigate('/');
      return;
    }

    // Validate duration
    if (duration > MAX_DURATION) {
      setError(`Video duration must not exceed ${MAX_DURATION} seconds`);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('video', recordedVideo.blob, 'video.webm');
      formData.append('candidateData', JSON.stringify(candidateData));

      const response = await axios.post('http://localhost:5000/api/candidates/submit-video', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // Clear sessionStorage and navigate to review page
      sessionStorage.removeItem('candidateData');
      navigate(`/review/${response.data.candidateId}`);
    } catch (error) {
      console.error('Error submitting video:', error);
      setError(error.response?.data?.error || 'Failed to submit video. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Container className="mt-5">
      <Card className="shadow">
        <Card.Header className="bg-primary text-white">
          <h2 className="mb-0">Video Recording Instructions</h2>
        </Card.Header>
        <Card.Body className="p-4">
          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <div className="mb-4">
            <h4>Please record a short video covering:</h4>
            <ListGroup variant="flush">
              <ListGroup.Item>1. A brief introduction about yourself</ListGroup.Item>
              <ListGroup.Item>2. Why are you interested in this position?</ListGroup.Item>
              <ListGroup.Item>3. Highlight your relevant experience</ListGroup.Item>
              <ListGroup.Item>4. Your long-term career goals</ListGroup.Item>
            </ListGroup>
            <Alert variant="info" className="mt-3">
              <strong>Note:</strong> Video duration must not exceed {MAX_DURATION} seconds.
            </Alert>
          </div>

          {!permissionGranted && (
            <div className="text-center mb-4">
              <Button variant="success" size="lg" onClick={startCamera}>
                Start Camera & Microphone
              </Button>
            </div>
          )}

          {permissionGranted && (
            <>
              <div className="mb-3">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  style={{
                    width: '100%',
                    maxWidth: '640px',
                    height: 'auto',
                    border: '2px solid #dee2e6',
                    borderRadius: '8px',
                    backgroundColor: '#000'
                  }}
                />
              </div>

              <div className="text-center mb-3">
                <div className="mb-2">
                  <h3 className={duration >= MAX_DURATION ? 'text-danger' : ''}>
                    {formatTime(duration)} / {formatTime(MAX_DURATION)}
                  </h3>
                </div>
                {!recording && !recordedVideo && (
                  <Button variant="danger" size="lg" onClick={startRecording}>
                    Start Recording
                  </Button>
                )}
                {recording && (
                  <Button variant="warning" size="lg" onClick={stopRecording}>
                    Stop Recording
                  </Button>
                )}
              </div>

              {recordedVideo && (
                <div className="mb-3">
                  <h5>Recorded Video Preview:</h5>
                  <video
                    src={recordedVideo.url}
                    controls
                    style={{
                      width: '100%',
                      maxWidth: '640px',
                      height: 'auto',
                      border: '2px solid #dee2e6',
                      borderRadius: '8px',
                      backgroundColor: '#000'
                    }}
                  />
                  <p className="text-muted mt-2">
                    Duration: {formatTime(duration)} seconds
                  </p>
                </div>
              )}

              {recordedVideo && (
                <div className="d-grid gap-2">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleSubmit}
                    disabled={loading || duration > MAX_DURATION}
                  >
                    {loading ? 'Submitting...' : 'Submit'}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setRecordedVideo(null);
                      setDuration(0);
                    }}
                  >
                    Record Again
                  </Button>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default VideoRecording;