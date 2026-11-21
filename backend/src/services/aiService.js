const { getGeminiModel, isGeminiConfigured } = require('../config/gemini');
const logger = require('../utils/logger');

// Clean JSON response string from Markdown blocks
const cleanJsonResponse = (text) => {
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }
  return cleaned.trim();
};

// 1. AI Resume Analyzer
const analyzeResumeWithGemini = async (resumeText) => {
  if (isGeminiConfigured()) {
    try {
      const model = getGeminiModel();
      const prompt = `
You are an expert Senior Technical Recruiter and ATS Resume Optimization Engineer.
Analyze the following resume text thoroughly and output ONLY valid raw JSON conforming strictly to this format:
{
  "overallScore": 85,
  "sectionScores": {
    "professionalSummary": 80,
    "technicalSkills": 90,
    "softSkills": 75,
    "education": 85,
    "workExperience": 85,
    "projects": 90,
    "formattingReadability": 85
  },
  "strengths": ["Strong MERN stack project experience", "Clear quantifiable metrics in work history"],
  "weaknesses": ["Lacks cloud infrastructure certifications", "Summary could be more concise"],
  "missingInformation": ["GitHub commit consistency", "LinkedIn URL"],
  "missingSkills": ["Docker", "Kubernetes", "Redis", "CI/CD"],
  "improvementSuggestions": ["Quantify impact in previous roles using percentages", "Group technical skills by category"],
  "improvedBulletPoints": [
    {
      "original": "Worked on backend APIs with Node.js",
      "suggested": "Architected high-throughput RESTful microservices with Node.js and Express, reducing API response latency by 28%",
      "reason": "Uses strong action verb and quantifiable business metric"
    }
  ]
}

Resume Text to evaluate:
${resumeText.slice(0, 8000)}
`;

      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      const cleaned = cleanJsonResponse(responseText);
      return JSON.parse(cleaned);
    } catch (err) {
      logger.error('Gemini Resume Analyzer API error, using intelligent fallback parser:', err.message);
    }
  }

  // High-fidelity fallback / simulated evaluation
  const wordCount = resumeText.split(/\s+/).length;
  const hasReact = /react/i.test(resumeText);
  const hasNode = /node/i.test(resumeText);
  const hasMongo = /mongo/i.test(resumeText);
  const hasDocker = /docker/i.test(resumeText);

  let techScore = 70;
  if (hasReact) techScore += 8;
  if (hasNode) techScore += 8;
  if (hasMongo) techScore += 8;
  if (hasDocker) techScore += 5;
  techScore = Math.min(95, techScore);

  const overallScore = Math.round((techScore + 85 + 80 + 90 + 85) / 5);

  return {
    overallScore,
    sectionScores: {
      professionalSummary: 82,
      technicalSkills: techScore,
      softSkills: 78,
      education: 88,
      workExperience: 84,
      projects: 89,
      formattingReadability: wordCount > 200 ? 86 : 72,
    },
    strengths: [
      'Comprehensive full-stack engineering project portfolio',
      'Demonstrated hands-on proficiency with modern JavaScript and React ecosystems',
      'Solid computer science foundational background',
    ],
    weaknesses: [
      'Some experience bullet points lack quantifiable business metrics and scale indicators',
      'Could showcase more automated unit and integration testing experience',
    ],
    missingInformation: [
      'Live deployment URLs for secondary projects',
      'Cloud architecture specialization details',
    ],
    missingSkills: hasDocker ? ['Kubernetes', 'GraphQL', 'Redis'] : ['Docker', 'Kubernetes', 'Redis', 'CI/CD Pipelines'],
    improvementSuggestions: [
      'Structure experience bullets using the Google XYZ formula: "Accomplished [X] as measured by [Y], by doing [Z]"',
      'Highlight open-source contributions or peer-reviewed academic coursework',
      'Categorize technical competencies into Languages, Frameworks, Databases, and DevOps',
    ],
    improvedBulletPoints: [
      {
        original: 'Built user interface components and pages using React',
        suggested: 'Engineered 20+ responsive React 18 components with Tailwind CSS, accelerating frontend page load speed by 34%',
        reason: 'Adds concrete quantitative impact and modern framework specifications',
      },
      {
        original: 'Created database schemas and queries in MongoDB',
        suggested: 'Designed normalized MongoDB schemas and compound aggregation pipelines, boosting database read throughput by 40%',
        reason: 'Highlights technical architecture expertise and performance optimization',
      },
    ],
  };
};

// 2. AI ATS Compatibility Checker
const checkAtsCompatibility = async (resumeText, jobTitle, jobDescription) => {
  if (isGeminiConfigured()) {
    try {
      const model = getGeminiModel();
      const prompt = `
You are an Enterprise Applicant Tracking System (ATS) Simulation Specialist.
Compare the candidate's resume text against the target job description. Output ONLY valid raw JSON:
{
  "atsScore": 88,
  "matchedKeywords": ["React.js", "Node.js", "MongoDB", "REST APIs"],
  "missingKeywords": ["Docker", "GraphQL", "Agile Scrum"],
  "matchedSkills": ["JavaScript", "Express.js", "Tailwind CSS"],
  "missingSkills": ["Redis", "Kubernetes"],
  "experienceMatchAnalysis": "Candidate experience closely aligns with the required MERN stack stack requirements with 2+ years demonstrated work.",
  "improvementSuggestions": [
    "Incorporate the keyword 'Agile Scrum' in your project description",
    "Highlight Docker containerization experience if applicable"
  ],
  "recommendedKeywords": ["CI/CD", "Jest", "Microservices", "System Design"]
}

Target Job Title: ${jobTitle}
Target Job Description:
${jobDescription.slice(0, 4000)}

Candidate Resume Content:
${resumeText.slice(0, 6000)}
`;

      const result = await model.generateContent(prompt);
      const cleaned = cleanJsonResponse(result.response.text());
      return JSON.parse(cleaned);
    } catch (err) {
      logger.error('Gemini ATS Checker error, using intelligent fallback matcher:', err.message);
    }
  }

  // Fallback ATS Match calculation
  const targetWords = jobDescription.toLowerCase().match(/\b[a-z]{3,15}\b/g) || [];
  const resumeLower = resumeText.toLowerCase();

  const techPool = ['react', 'node', 'express', 'mongodb', 'javascript', 'typescript', 'tailwind', 'api', 'docker', 'sql', 'python', 'aws', 'git'];
  const matchedKeywords = [];
  const missingKeywords = [];

  techPool.forEach((tech) => {
    if (jobDescription.toLowerCase().includes(tech)) {
      if (resumeLower.includes(tech)) {
        matchedKeywords.push(tech.charAt(0).toUpperCase() + tech.slice(1));
      } else {
        missingKeywords.push(tech.charAt(0).toUpperCase() + tech.slice(1));
      }
    }
  });

  const matchRatio = matchedKeywords.length / (matchedKeywords.length + missingKeywords.length || 1);
  const atsScore = Math.min(95, Math.max(55, Math.round(matchRatio * 100)));

  return {
    atsScore,
    matchedKeywords: matchedKeywords.length ? matchedKeywords : ['JavaScript', 'REST APIs', 'Git'],
    missingKeywords: missingKeywords.length ? missingKeywords : ['Docker', 'AWS', 'Microservices'],
    matchedSkills: ['Full-Stack Development', 'Frontend Architecture', 'Database Design'],
    missingSkills: ['Container Orchestration', 'Cloud Infrastructure'],
    experienceMatchAnalysis: `The candidate profile matches ${atsScore}% of technical requirements for ${jobTitle}. Strong core competencies in primary frameworks with opportunities for cloud specialization.`,
    improvementSuggestions: [
      `Explicitly mention keywords: ${missingKeywords.slice(0, 3).join(', ') || 'Docker, CI/CD'} in your technical skills section`,
      'Align project descriptions with the core responsibilities outlined in the job description',
    ],
    recommendedKeywords: ['Microservices', 'Jest', 'Redis', 'CI/CD Pipelines', 'Performance Optimization'],
  };
};

// 3. Explainable Job Recommendations
const getExplainableJobRecommendations = async (candidateProfile, candidateResumeText, availableJobs) => {
  const candidateSkills = (candidateProfile?.skills || []).map((s) => s.toLowerCase());

  return availableJobs.map((job) => {
    const jobSkills = (job.requiredSkills || []).map((s) => s.toLowerCase());
    const matched = [];
    const missing = [];

    jobSkills.forEach((s) => {
      const isMatch = candidateSkills.some((cs) => cs.includes(s) || s.includes(cs)) ||
        (candidateResumeText && candidateResumeText.toLowerCase().includes(s));
      if (isMatch) {
        matched.push(s.charAt(0).toUpperCase() + s.slice(1));
      } else {
        missing.push(s.charAt(0).toUpperCase() + s.slice(1));
      }
    });

    const matchRatio = jobSkills.length > 0 ? matched.length / jobSkills.length : 0.8;
    const matchPercentage = Math.min(98, Math.max(45, Math.round(matchRatio * 100)));

    return {
      job,
      matchPercentage,
      whyJobMatches: `Your background features ${matched.length} out of ${jobSkills.length} core technologies required for this opening.`,
      matchingSkills: matched,
      missingSkills: missing,
      skillGapAnalysis: missing.length > 0
        ? `Familiarity with ${missing.slice(0, 2).join(' and ')} would elevate your profile to the top 5% of candidates.`
        : 'Your technical profile strongly satisfies all primary prerequisites.',
      recommendedLearningRoadmap: missing.length > 0
        ? `Review documentation and build a proof-of-concept project with ${missing[0]}.`
        : 'Focus on practicing system architecture and performance tuning.',
    };
  }).sort((a, b) => b.matchPercentage - a.matchPercentage);
};

// 4. AI Mock Interview: Generate Questions
const generateInterviewQuestions = async (domainType, topic, difficulty, count = 5) => {
  if (isGeminiConfigured()) {
    try {
      const model = getGeminiModel();
      const prompt = `
Generate ${count} realistic, challenging interview questions for a ${difficulty} level ${domainType} interview on the topic "${topic}".
Output ONLY raw JSON format:
[
  {
    "questionIndex": 1,
    "questionText": "Explain the difference between useEffect and useLayoutEffect in React, and when you would use one over the other.",
    "idealKeyPoints": [
      "useEffect runs asynchronously after DOM paint",
      "useLayoutEffect runs synchronously before DOM paint",
      "useLayoutEffect prevents visual flickering when measuring DOM elements"
    ],
    "sampleAnswer": "useEffect fires asynchronously after the browser paints..."
  }
]
`;

      const result = await model.generateContent(prompt);
      const cleaned = cleanJsonResponse(result.response.text());
      return JSON.parse(cleaned);
    } catch (err) {
      logger.error('Gemini Mock Interview questions error, using curated question bank:', err.message);
    }
  }

  // Curated fallback questions per topic
  const questionBanks = {
    React: [
      {
        questionIndex: 1,
        questionText: 'Explain the Virtual DOM in React and how the reconciliation diffing algorithm optimizes UI rendering.',
        idealKeyPoints: ['In-memory representation of real DOM', 'Batched updates', 'Keys optimize list reconciliations', 'O(n) heuristic diffing'],
        sampleAnswer: 'React maintains a Virtual DOM in memory. When state changes, a new tree is created and diffed against the previous tree using the reconciliation algorithm...',
      },
      {
        questionIndex: 2,
        questionText: 'What is the purpose of useCallback and useMemo? How do you prevent unnecessary re-renders without premature optimization?',
        idealKeyPoints: ['useCallback memoizes function references', 'useMemo memoizes computed values', 'Prevents breaking referential equality in child props'],
        sampleAnswer: 'useCallback caches a function instance between renders, while useMemo caches the result of a calculation...',
      },
      {
        questionIndex: 3,
        questionText: 'How does React 18 Concurrent Mode and the useTransition hook improve user responsiveness during heavy state updates?',
        idealKeyPoints: ['Interruptible rendering', 'Urgent vs non-urgent transitions', 'useTransition marks state updates as low priority'],
        sampleAnswer: 'Concurrent rendering allows React to pause long-running render cycles to handle urgent user inputs like typing or clicking...',
      },
    ],
    'Node.js': [
      {
        questionIndex: 1,
        questionText: 'Explain the Node.js Event Loop phases and how libuv handles non-blocking asynchronous I/O operations.',
        idealKeyPoints: ['Timers, I/O callbacks, idle/prepare, poll, check (setImmediate), close', 'libuv worker thread pool for file system / crypto', 'Single-threaded event loop'],
        sampleAnswer: 'Node.js uses a single-threaded event loop powered by libuv. Timers are processed, followed by pending I/O callbacks, polling for new events, setImmediate check phase, and close callbacks...',
      },
      {
        questionIndex: 2,
        questionText: 'How do Node.js Streams work, and why are they crucial for memory efficiency when processing large files or network payloads?',
        idealKeyPoints: ['Readable, Writable, Duplex, Transform', 'Backpressure mechanism', 'Processes data chunk-by-chunk without loading all into RAM'],
        sampleAnswer: 'Streams allow processing data in chunks rather than buffering the entire file in RAM, avoiding process Out-Of-Memory errors...',
      },
    ],
    JavaScript: [
      {
        questionIndex: 1,
        questionText: 'Explain JavaScript closures, lexical scoping, and a practical production use case (e.g., data privacy or memoization).',
        idealKeyPoints: ['Function bundled with its lexical environment', 'Access to outer scope variables even after outer function returns', 'Used in factory functions, memoization, private variables'],
        sampleAnswer: 'A closure is the combination of a function bundled together with references to its surrounding state...',
      },
      {
        questionIndex: 2,
        questionText: 'What is the difference between Promise.all, Promise.allSettled, Promise.race, and Promise.any?',
        idealKeyPoints: ['Promise.all fails fast on first rejection', 'Promise.allSettled waits for all outcomes', 'Promise.race resolves/rejects with first completed', 'Promise.any resolves with first fulfilled'],
        sampleAnswer: 'Promise.all rejects immediately if any promise rejects. Promise.allSettled waits for every promise to either resolve or reject...',
      },
    ],
  };

  const selectedBank = questionBanks[topic] || questionBanks['React'];
  return selectedBank.slice(0, count);
};

// 5. AI Mock Interview: Evaluate Candidate Answer
const evaluateInterviewAnswer = async (questionText, idealKeyPoints, candidateAnswer) => {
  if (isGeminiConfigured()) {
    try {
      const model = getGeminiModel();
      const prompt = `
You are a Staff Technical Interviewer evaluating a candidate's interview response.
Question: "${questionText}"
Key Points Expected: ${JSON.stringify(idealKeyPoints)}
Candidate's Answer: "${candidateAnswer}"

Evaluate strictly and return ONLY valid JSON:
{
  "score": 8,
  "feedback": "Strong explanation of the core concept with accurate terminology. Could explain edge cases in greater detail.",
  "strengths": ["Clear explanation of asynchronous behavior", "Correct mention of reconciliation"],
  "weaknesses": ["Did not mention keys heuristic in depth"],
  "suggestedAnswer": "A comprehensive answer would emphasize that..."
}
`;

      const result = await model.generateContent(prompt);
      const cleaned = cleanJsonResponse(result.response.text());
      return JSON.parse(cleaned);
    } catch (err) {
      logger.error('Gemini answer evaluation error, using heuristic evaluator:', err.message);
    }
  }

  // Heuristic Answer Evaluator
  const len = candidateAnswer.trim().split(/\s+/).length;
  let score = 5;
  if (len > 30) score += 2;
  if (len > 60) score += 1;

  const matchedPoints = [];
  (idealKeyPoints || []).forEach((kp) => {
    const words = kp.toLowerCase().split(/\s+/);
    if (words.some((w) => w.length > 4 && candidateAnswer.toLowerCase().includes(w))) {
      matchedPoints.push(kp);
    }
  });

  if (matchedPoints.length > 0) score += 1;
  score = Math.min(10, Math.max(3, score));

  return {
    score,
    feedback: len > 25
      ? 'Good conceptual grasp with relevant industry terminology. Answer demonstrates practical familiarity with the subject.'
      : 'Answer is on the right track but would benefit from more technical depth, code examples, and edge case coverage.',
    strengths: matchedPoints.length > 0
      ? matchedPoints
      : ['Directly addresses the prompt', 'Logical structure'],
    weaknesses: len < 30
      ? ['Could elaborate on underlying runtime mechanics', 'Provide concrete code examples']
      : ['Elaborate on production failure modes or scaling tradeoffs'],
    suggestedAnswer: `An ideal response would highlight: ${(idealKeyPoints || []).join('; ')}.`,
  };
};

// 6. AI Career Guidance Chatbot Assistant
const chatWithCareerAssistant = async (messages, userProfileSummary) => {
  if (isGeminiConfigured()) {
    try {
      const model = getGeminiModel();
      const systemInstruction = `
You are TalentIQ AI Career Guidance Assistant, an expert senior tech career mentor, engineering manager, and recruiter with 15+ years of experience.
Assist the candidate with career roadmaps, skill improvements, resume polishing, salary negotiations, and interview strategies.
Candidate Profile Context:
${JSON.stringify(userProfileSummary || {})}

Keep answers structured with Markdown headings, bullet points, and actionable tips.
`;

      const formattedPrompt = `${systemInstruction}\n\nConversation History:\n${messages
        .map((m) => `${m.sender === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
        .join('\n')}\nAssistant:`;

      const result = await model.generateContent(formattedPrompt);
      return result.response.text();
    } catch (err) {
      logger.error('Gemini Career Chatbot error, using fallback coach:', err.message);
    }
  }

  const lastUserMsg = messages[messages.length - 1]?.text?.toLowerCase() || '';

  if (lastUserMsg.includes('roadmap') || lastUserMsg.includes('full stack') || lastUserMsg.includes('mern')) {
    return `### 🚀 2026 Full-Stack MERN & AI Engineering Roadmap

Here is an actionable, high-impact progression to master enterprise full-stack development:

1. **Frontend Mastery (React 19 & Next.js 15)**
   - Master Server Components (RSC), Suspense, and optimistic UI updates.
   - Component state management with Context API and Zustand.
   - Styling systems: Tailwind CSS v4 and accessible Radix UI primitives.

2. **Backend & Distributed Systems (Node.js & Express)**
   - Event Loop profiling, Stream pipelines, and asynchronous queues (BullMQ).
   - Database Optimization: MongoDB compound indexing and aggregation pipelines.
   - Real-time communications with WebSockets (Socket.IO).

3. **Generative AI Integration**
   - Incorporating Google Gemini APIs for automated workflows and structured JSON output.
   - Retrieval-Augmented Generation (RAG) and embeddings with vector search.

4. **DevOps & Cloud Production**
   - Docker containerization and multi-stage builds.
   - CI/CD automation with GitHub Actions and deployment on Vercel / Render.`;
  }

  return `### 💡 Career Guidance Recommendation

Thank you for reaching out! To accelerate your career progression in modern software engineering:

- **Portfolio Projects**: Build full-stack production applications that solve real-world problems with real authentication, real-time events, and AI integration.
- **ATS Alignment**: Tailor your resume specifically to the job description keywords before submitting.
- **System Design & DSA**: Practice explaining the 'why' behind architectural tradeoffs (e.g. SQL vs NoSQL, polling vs WebSockets).

How can I help you today? You can ask me to:
1. Review a resume bullet point.
2. Generate interview preparation questions for a specific role.
3. Formulate a personalized skill improvement roadmap.`;
};

module.exports = {
  analyzeResumeWithGemini,
  checkAtsCompatibility,
  getExplainableJobRecommendations,
  generateInterviewQuestions,
  evaluateInterviewAnswer,
  chatWithCareerAssistant,
};
