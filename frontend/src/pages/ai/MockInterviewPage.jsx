import React, { useState } from 'react';
import {
  Bot,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Award,
  ArrowRight,
  Send,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import { aiService } from '../../services/aiService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';

export const MockInterviewPage = () => {
  // Session Configuration State
  const [domainType, setDomainType] = useState('Technical');
  const [topic, setTopic] = useState('React');
  const [difficulty, setDifficulty] = useState('Intermediate');

  // Active Session State
  const [session, setSession] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [candidateAnswer, setCandidateAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [finalScorecard, setFinalScorecard] = useState(null);

  const handleStartSession = async (e) => {
    e.preventDefault();
    setIsInitializing(true);
    setEvaluation(null);
    setFinalScorecard(null);

    try {
      const res = await aiService.startMockInterview({
        domainType,
        topic,
        difficulty,
      });

      if (res.success && res.data) {
        setSession(res.data);
        setCurrentQuestionIndex(0);
        setCandidateAnswer('');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to initialize mock interview.');
    } finally {
      setIsInitializing(false);
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!candidateAnswer.trim()) {
      alert('Please enter your answer before submitting.');
      return;
    }

    setIsEvaluating(true);
    try {
      const res = await aiService.submitMockAnswer(
        session.sessionId,
        currentQuestionIndex,
        candidateAnswer
      );

      if (res.success && res.data) {
        setEvaluation(res.data.evaluation);

        if (res.data.isCompleted) {
          setFinalScorecard({
            overallScore: res.data.overallScore,
            finalFeedback: res.data.finalFeedback,
          });
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to evaluate answer.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    setEvaluation(null);
    setCandidateAnswer('');
    setCurrentQuestionIndex((prev) => prev + 1);
  };

  const handleResetSession = () => {
    setSession(null);
    setEvaluation(null);
    setFinalScorecard(null);
    setCurrentQuestionIndex(0);
  };

  const currentQ = session?.currentQuestion;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-md border border-purple-800 space-y-1">
        <div className="flex items-center gap-2">
          <Bot className="w-6 h-6 text-purple-400" />
          <h1 className="text-2xl font-bold">Interactive AI Mock Interview Prep</h1>
          <Badge variant="purple">Gemini Powered</Badge>
        </div>
        <p className="text-xs text-purple-200">
          Simulate realistic technical and behavioral rounds with instant, question-by-question AI evaluation.
        </p>
      </div>

      {/* Screen 1: Session Configuration */}
      {!session && !finalScorecard && (
        <Card className="p-6 sm:p-8 space-y-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary-600" />
            Configure Your Mock Interview
          </h2>

          <form onSubmit={handleStartSession} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Interview Category
                </label>
                <select
                  value={domainType}
                  onChange={(e) => setDomainType(e.target.value)}
                  className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
                >
                  <option value="Technical">Technical Engineering</option>
                  <option value="HR">Behavioral & HR Round</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Target Domain / Skill
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
                >
                  <option value="React">React.js</option>
                  <option value="Node.js">Node.js & Express</option>
                  <option value="JavaScript">Core JavaScript</option>
                  <option value="Python">Python</option>
                  <option value="Java">Java</option>
                  <option value="SQL">SQL & Database Design</option>
                  <option value="DSA">Data Structures & Algorithms</option>
                  <option value="System Design">System Design & Cloud</option>
                  <option value="Behavioral & HR">Behavioral / HR Scenarios</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Experience Tier
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
                >
                  <option value="Entry-Level">Entry-Level (0-2 yrs)</option>
                  <option value="Intermediate">Mid-Level (2-5 yrs)</option>
                  <option value="Senior">Senior (5+ yrs)</option>
                </select>
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isInitializing}
                className="w-full sm:w-auto px-8"
              >
                Begin AI Interview Session
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Screen 2: Active Interview Question & Evaluation */}
      {session && !finalScorecard && (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Badge variant="purple">{session.topic}</Badge>
                <Badge variant="default">{session.difficulty}</Badge>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                Question {currentQuestionIndex + 1} of {session.totalQuestions}
              </span>
            </div>

            {/* Question Card */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2">
              <span className="text-[11px] font-bold uppercase text-primary-600">
                Interview Question:
              </span>
              <p className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                {currentQ?.questionText || 'Explain your approach to this technical challenge.'}
              </p>
            </div>

            {/* Answer Input */}
            {!evaluation ? (
              <form onSubmit={handleSubmitAnswer} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Your Response:
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={candidateAnswer}
                    onChange={(e) => setCandidateAnswer(e.target.value)}
                    placeholder="Structure your answer clearly, reference relevant runtime mechanics, code examples, or trade-offs..."
                    className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                </div>

                <div className="flex justify-between items-center pt-2">
                  <Button variant="ghost" size="sm" onClick={handleResetSession}>
                    Quit Session
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isEvaluating}
                    icon={Send}
                  >
                    Submit Answer for AI Grading
                  </Button>
                </div>
              </form>
            ) : (
              /* Evaluation Feedback Card */
              <div className="space-y-4 pt-2">
                <div className="p-4 rounded-2xl bg-primary-50/50 dark:bg-primary-950/40 border border-primary-200 dark:border-primary-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-primary-700 dark:text-primary-300 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-primary-600" />
                      Gemini Feedback & Scoring
                    </span>
                    <Badge variant="purple" size="md">
                      Score: {evaluation.score} / 10
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {evaluation.feedback}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                    <div>
                      <span className="font-bold text-emerald-600 block mb-1">Strengths:</span>
                      <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                        {evaluation.strengths?.map((s, i) => (
                          <li key={i}>• {s}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <span className="font-bold text-amber-600 block mb-1">Improvements:</span>
                      <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                        {evaluation.weaknesses?.map((w, i) => (
                          <li key={i}>• {w}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {evaluation.suggestedAnswer && (
                    <div className="pt-2 border-t border-primary-200/60 dark:border-primary-800/60">
                      <span className="font-bold text-slate-800 dark:text-slate-200 text-xs block mb-1">
                        Model Answer Reference:
                      </span>
                      <p className="text-xs text-slate-600 dark:text-slate-300 italic">
                        "{evaluation.suggestedAnswer}"
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-2">
                  <Button variant="primary" size="md" onClick={handleNextQuestion} icon={ArrowRight}>
                    {currentQuestionIndex >= session.totalQuestions - 1
                      ? 'View Final Evaluation Scorecard'
                      : 'Next Question'}
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Screen 3: Final Completed Scorecard */}
      {finalScorecard && (
        <Card className="p-8 text-center space-y-6">
          <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
            <Award className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Mock Interview Completed!
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {finalScorecard.finalFeedback?.summary}
            </p>
          </div>

          {/* Large Overall Score */}
          <div className="py-2">
            <span className="text-5xl font-extrabold text-primary-600">
              {finalScorecard.overallScore}
            </span>
            <span className="text-sm text-slate-400 block font-semibold">/ 100 Overall Score</span>
            <div className="mt-2">
              <Badge variant="success" size="md">
                Readiness Level: {finalScorecard.finalFeedback?.readinessLevel || 'Job Ready'}
              </Badge>
            </div>
          </div>

          <div className="max-w-md mx-auto text-left p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 space-y-2 text-xs">
            <span className="font-bold text-slate-800 dark:text-slate-200 block">
              Strategic Recommendations:
            </span>
            <ul className="space-y-1 text-slate-600 dark:text-slate-400 list-disc list-inside">
              {finalScorecard.finalFeedback?.areasOfImprovement?.map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
          </div>

          <div className="pt-4 flex justify-center gap-3">
            <Button variant="primary" size="md" onClick={handleResetSession} icon={RotateCcw}>
              Start New Interview Round
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
