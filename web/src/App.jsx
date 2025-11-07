import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import CandidateForm from './components/CandidateForm';
import VideoRecording from './components/VideoRecording';
import ReviewPage from './components/ReviewPage';

function App() {
 
  return (
    <BrowserRouter>
        <div className="App">
          <Routes>
            <Route path="/" element={<CandidateForm />} />
            <Route path="/video" element={<VideoRecording />} />
            <Route path="/review/:candidateId" element={<ReviewPage />} />
          </Routes>
        </div>
    </BrowserRouter>
  )
}

export default App

