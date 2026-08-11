import { useEffect, useState } from 'react';
import axios from 'axios';

const modules = [
  'Authentication',
  'Resume Analyzer',
  'Job Description Analyzer',
  'AI Mock Interview',
  'Coding Tracker',
  'AI Learning Roadmap',
  'Project Ideas',
  'Skill Gap Analyzer',
  'Cover Letter Generator',
  'Dashboard'
];

const BACKEND_URL = 'http://localhost:8080';
const AI_URL = 'http://localhost:8000';

const defaultDashboard = {
  resumeScore: 84,
  ats: 92,
  interviewScore: 88,
  learningProgress: 76,
  companyReadiness: 81
};

const defaultCoding = {
  solved: 24,
  easy: 10,
  medium: 9,
  hard: 5,
  currentStreak: 7,
  contestRating: 1432
};

const defaultResumeResult = {
  ats_score: 84,
  grammar_score: 88,
  missing_skills: ['Docker', 'Kubernetes', 'AWS'],
  suggestions: ['Add measurable achievements.', 'Improve project descriptions.']
};

const defaultJobResult = {
  match_score: 89,
  missing_skills: ['Docker', 'Redis', 'Spring Security', 'Kafka']
};

const defaultInterviewResult = {
  technical_score: 86,
  communication: 84,
  grammar: 88,
  confidence: 82,
  overall_rating: 85
};

function App() {
  const [selected, setSelected] = useState('Dashboard');
  const [resumeText, setResumeText] = useState('Java • Spring Boot • React • MySQL');
  const [jobDescription, setJobDescription] = useState('Looking for Java backend developer with Spring Boot, AWS, Docker');
  const [interviewAnswer, setInterviewAnswer] = useState('I focus on writing clean APIs, testing services, and collaborating with frontend teams.');
  const [roadmapCompany, setRoadmapCompany] = useState('Amazon');
  const [selectedFile, setSelectedFile] = useState(null);
  const [projectIdeaInput, setProjectIdeaInput] = useState('Java, Spring Boot, React');
  const [projectIdeas, setProjectIdeas] = useState([
    'Build a microservices-based e-commerce dashboard with JWT authentication.',
    'Create a real-time interview prep platform with WebSockets and analytics.'
  ]);
  const [skillGapInput, setSkillGapInput] = useState('Java, Spring Boot, AWS');
  const [skillGaps, setSkillGaps] = useState(['Docker', 'Kubernetes', 'System Design']);
  const [coverLetterRole, setCoverLetterRole] = useState('Software Engineer');
  const [coverLetterCompany, setCoverLetterCompany] = useState('Amazon');
  const [coverLetterDraft, setCoverLetterDraft] = useState('I am excited to apply for the Software Engineer role at Amazon.');
  const [dashboardData, setDashboardData] = useState(defaultDashboard);
  const [codingProgress, setCodingProgress] = useState(defaultCoding);
  const [resumeResult, setResumeResult] = useState(defaultResumeResult);
  const [jobResult, setJobResult] = useState(defaultJobResult);
  const [interviewResult, setInterviewResult] = useState(defaultInterviewResult);
  const [roadmapResult, setRoadmapResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await axios.get(`${BACKEND_URL}/dashboard`);
        setDashboardData(response.data);
      } catch {
        setDashboardData(defaultDashboard);
      }

      try {
        const response = await axios.post(`${BACKEND_URL}/coding/progress`, {});
        setCodingProgress(response.data);
      } catch {
        setCodingProgress(defaultCoding);
      }
    };

    loadDashboard();
  }, []);

  const analyzeResume = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      if (selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        const response = await axios.post(`${BACKEND_URL}/resume/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setResumeResult(response.data);
        setResumeText(response.data.extracted_text || resumeText);
        return;
      }

      const response = await axios.post(`${BACKEND_URL}/resume/analyze`, { resumeText });
      setResumeResult(response.data);
    } catch {
      try {
        const fallback = await axios.post(`${AI_URL}/resume/analyze`, { resume_text: resumeText });
        setResumeResult(fallback.data);
      } catch {
        setResumeResult(defaultResumeResult);
        setErrorMessage('Unable to reach the live services right now. Showing the default demo values.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeJobDescription = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await axios.post(`${BACKEND_URL}/job-description/analyze`, { jobDescription });
      setJobResult(response.data);
    } catch {
      try {
        const fallback = await axios.post(`${AI_URL}/job-description/analyze`, { job_description: jobDescription });
        setJobResult(fallback.data);
      } catch {
        setJobResult(defaultJobResult);
        setErrorMessage('Unable to reach the live services right now. Showing the default demo values.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const evaluateInterview = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await axios.post(`${BACKEND_URL}/interview/evaluate`, { answer: interviewAnswer });
      setInterviewResult(response.data);
    } catch {
      try {
        const fallback = await axios.post(`${AI_URL}/interview/evaluate`, { answer: interviewAnswer });
        setInterviewResult(fallback.data);
      } catch {
        setInterviewResult(defaultInterviewResult);
        setErrorMessage('Unable to reach the live services right now. Showing the default demo values.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const generateRoadmap = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await axios.post(`${BACKEND_URL}/roadmap/generate`, { company: roadmapCompany, skills: 'Java, Spring Boot' });
      setRoadmapResult(response.data);
    } catch {
      setRoadmapResult({
        company: roadmapCompany,
        skills: 'Java, Spring Boot',
        roadmap: [
          { week: 'Week 1', topic: 'Docker', status: 'Planned' },
          { week: 'Week 2', topic: 'AWS', status: 'Planned' },
          { week: 'Week 3', topic: 'Kafka', status: 'Planned' },
          { week: 'Week 4', topic: 'Microservices', status: 'Planned' }
        ]
      });
      setErrorMessage('Unable to reach the live services right now. Showing the default roadmap plan.');
    } finally {
      setIsLoading(false);
    }
  };

  const generateProjectIdeas = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await axios.post(`${BACKEND_URL}/project-ideas`, { stack: projectIdeaInput });
      setProjectIdeas(response.data.ideas || []);
    } catch {
      setProjectIdeas([
        `Build a ${projectIdeaInput.split(',')[0].trim()} dashboard with authentication and analytics.`,
        `Create a full-stack portfolio app showcasing ${projectIdeaInput} and deployment skills.`,
        `Design a real-time collaboration tool focused on interview preparation and coding practice.`
      ]);
      setErrorMessage('Unable to reach the backend. Showing local project idea suggestions.');
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeSkillGaps = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await axios.post(`${BACKEND_URL}/skill-gap/analyze`, { skills: skillGapInput });
      setSkillGaps(response.data.gaps || []);
    } catch {
      const gaps = [];
      if (!skillGapInput.toLowerCase().includes('docker')) gaps.push('Docker');
      if (!skillGapInput.toLowerCase().includes('aws')) gaps.push('AWS');
      if (!skillGapInput.toLowerCase().includes('system design')) gaps.push('System Design');
      if (gaps.length === 0) gaps.push('Communication & storytelling');
      setSkillGaps(gaps);
      setErrorMessage('Unable to reach the backend. Showing local skill-gap recommendations.');
    } finally {
      setIsLoading(false);
    }
  };

  const generateCoverLetter = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await axios.post(`${BACKEND_URL}/cover-letter/generate`, {
        role: coverLetterRole,
        company: coverLetterCompany
      });
      setCoverLetterDraft(response.data.cover_letter || 'Unable to generate cover letter at this time.');
    } catch {
      const draft = `Dear Hiring Manager,\n\nI am excited to apply for the ${coverLetterRole} position at ${coverLetterCompany}. I bring a strong foundation in software development, problem solving, and product-focused delivery. I would welcome the opportunity to contribute my skills to your team and grow further in a fast-paced environment.\n\nSincerely,\nA student preparing for placement success.`;
      setCoverLetterDraft(draft);
      setErrorMessage('Unable to reach the backend. Showing a local cover letter draft.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    if (selected === 'Resume Analyzer') {
      return (
        <section className="module-card">
          <h3>Resume Analyzer</h3>
          <label htmlFor="resume-file">Upload PDF resume</label>
          <input id="resume-file" type="file" accept="application/pdf" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
          <label htmlFor="resume-text">Resume text</label>
          <textarea id="resume-text" rows="6" value={resumeText} onChange={(e) => setResumeText(e.target.value)} />
          <button className="primary-btn" onClick={analyzeResume} disabled={isLoading}>
            {isLoading ? 'Analyzing...' : 'Analyze Resume'}
          </button>
          {errorMessage ? <p className="error-message">{errorMessage}</p> : null}
          <div className="result-box">
            <p><strong>ATS Score:</strong> {resumeResult.ats_score}%</p>
            <p><strong>Grammar Score:</strong> {resumeResult.grammar_score}%</p>
            <p><strong>Summary:</strong> {resumeResult.summary}</p>
            <p><strong>Detected Keywords:</strong> {(resumeResult.keywords || []).join(', ') || 'None detected'}</p>
            <p><strong>Missing Skills:</strong> {resumeResult.missing_skills.join(', ')}</p>
            <p><strong>Suggestions:</strong></p>
            <ul>
              {(resumeResult.suggestions || []).map((item, index) => (
                <li key={`${item}-${index}`}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      );
    }

    if (selected === 'Job Description Analyzer') {
      return (
        <section className="module-card">
          <h3>Job Description Analyzer</h3>
          <label htmlFor="job-description">Job description</label>
          <textarea id="job-description" rows="6" value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} />
          <button className="primary-btn" onClick={analyzeJobDescription} disabled={isLoading}>
            {isLoading ? 'Comparing...' : 'Compare with Resume'}
          </button>
          {errorMessage ? <p className="error-message">{errorMessage}</p> : null}
          <div className="result-box">
            <p><strong>Match Score:</strong> {jobResult.match_score}%</p>
            <p><strong>Missing Skills:</strong> {jobResult.missing_skills.join(', ')}</p>
          </div>
        </section>
      );
    }

    if (selected === 'AI Mock Interview') {
      return (
        <section className="module-card">
          <h3>AI Mock Interview</h3>
          <p>Question: Explain how you would design a scalable REST API for a real-world application.</p>
          <label htmlFor="interview-answer">Your answer</label>
          <textarea id="interview-answer" rows="6" value={interviewAnswer} onChange={(e) => setInterviewAnswer(e.target.value)} />
          <button className="primary-btn" onClick={evaluateInterview} disabled={isLoading}>
            {isLoading ? 'Evaluating...' : 'Evaluate Answer'}
          </button>
          {errorMessage ? <p className="error-message">{errorMessage}</p> : null}
          <div className="result-box">
            <p><strong>Technical Score:</strong> {interviewResult.technical_score}</p>
            <p><strong>Communication:</strong> {interviewResult.communication}</p>
            <p><strong>Grammar:</strong> {interviewResult.grammar}</p>
            <p><strong>Confidence:</strong> {interviewResult.confidence}</p>
            <p><strong>Overall Rating:</strong> {interviewResult.overall_rating}</p>
          </div>
        </section>
      );
    }

    if (selected === 'Coding Tracker') {
      return (
        <section className="module-card">
          <h3>Coding Tracker</h3>
          <div className="card-grid">
            <div className="card"><h3>Solved</h3><p>{codingProgress.solved}</p></div>
            <div className="card"><h3>Easy</h3><p>{codingProgress.easy}</p></div>
            <div className="card"><h3>Medium</h3><p>{codingProgress.medium}</p></div>
            <div className="card"><h3>Hard</h3><p>{codingProgress.hard}</p></div>
          </div>
          <div className="result-box">
            <p><strong>Current Streak:</strong> {codingProgress.currentStreak} days</p>
            <p><strong>Contest Rating:</strong> {codingProgress.contestRating}</p>
          </div>
        </section>
      );
    }

    if (selected === 'AI Learning Roadmap') {
      return (
        <section className="module-card">
          <h3>AI Learning Roadmap</h3>
          <label htmlFor="roadmap-company">Dream company</label>
          <input id="roadmap-company" value={roadmapCompany} onChange={(e) => setRoadmapCompany(e.target.value)} />
          <button className="primary-btn" onClick={generateRoadmap} disabled={isLoading}>
            {isLoading ? 'Generating...' : 'Generate Roadmap'}
          </button>
          {errorMessage ? <p className="error-message">{errorMessage}</p> : null}
          <div className="result-box">
            <p><strong>Target:</strong> {roadmapResult?.company || roadmapCompany}</p>
            <p><strong>Skills:</strong> {roadmapResult?.skills || 'Java, Spring Boot'}</p>
            <ul>
              {(roadmapResult?.roadmap || []).map((item) => (
                <li key={`${item.week}-${item.topic}`}>{item.week} - {item.topic} ({item.status})</li>
              ))}
            </ul>
          </div>
        </section>
      );
    }

    if (selected === 'Project Ideas') {
      return (
        <section className="module-card">
          <h3>Project Ideas</h3>
          <label htmlFor="project-input">Your current stack</label>
          <input id="project-input" value={projectIdeaInput} onChange={(e) => setProjectIdeaInput(e.target.value)} />
          <button className="primary-btn" onClick={generateProjectIdeas}>Generate Ideas</button>
          <div className="result-box">
            <ul>
              {projectIdeas.map((idea) => (<li key={idea}>{idea}</li>))}
            </ul>
          </div>
        </section>
      );
    }

    if (selected === 'Skill Gap Analyzer') {
      return (
        <section className="module-card">
          <h3>Skill Gap Analyzer</h3>
          <label htmlFor="skill-gap-input">Your current skills</label>
          <input id="skill-gap-input" value={skillGapInput} onChange={(e) => setSkillGapInput(e.target.value)} />
          <button className="primary-btn" onClick={analyzeSkillGaps}>Analyze Gaps</button>
          <div className="result-box">
            <p><strong>Recommended focus areas:</strong></p>
            <ul>
              {skillGaps.map((gap) => (<li key={gap}>{gap}</li>))}
            </ul>
          </div>
        </section>
      );
    }

    if (selected === 'Cover Letter Generator') {
      return (
        <section className="module-card">
          <h3>Cover Letter Generator</h3>
          <label htmlFor="cover-role">Role</label>
          <input id="cover-role" value={coverLetterRole} onChange={(e) => setCoverLetterRole(e.target.value)} />
          <label htmlFor="cover-company">Company</label>
          <input id="cover-company" value={coverLetterCompany} onChange={(e) => setCoverLetterCompany(e.target.value)} />
          <button className="primary-btn" onClick={generateCoverLetter}>Generate Cover Letter</button>
          <div className="result-box">
            <p>{coverLetterDraft}</p>
          </div>
        </section>
      );
    }

    return (
      <section>
        <div className="card-grid">
          <div className="card"><h3>Resume Score</h3><p>{dashboardData.resumeScore}%</p></div>
          <div className="card"><h3>ATS</h3><p>{dashboardData.ats}%</p></div>
          <div className="card"><h3>Interview Score</h3><p>{dashboardData.interviewScore}%</p></div>
          <div className="card"><h3>Learning Progress</h3><p>{dashboardData.learningProgress}%</p></div>
        </div>
        <div className="result-box">
          <p><strong>Company Readiness:</strong> {dashboardData.companyReadiness}%</p>
          <p><strong>Suggested Next Step:</strong> Improve Docker and cloud deployment knowledge.</p>
        </div>
      </section>
    );
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h1>AI Placement Coach</h1>
        <p>Placement-ready learning, powered by AI.</p>
        <nav>
          {modules.map((module) => (
            <button key={module} className={selected === module ? 'active' : ''} onClick={() => setSelected(module)}>
              {module}
            </button>
          ))}
        </nav>
      </aside>

      <main className="content">
        <header>
          <h2>{selected}</h2>
          <p>End-to-end placement guidance for students, from resume review to interview practice.</p>
        </header>
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
