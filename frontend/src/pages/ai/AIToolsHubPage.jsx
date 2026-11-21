import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  FileCheck,
  Bot,
  MessageSquare,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

export const AIToolsHubPage = () => {
  const tools = [
    {
      title: 'AI Resume Health Analyzer',
      description: 'Upload and evaluate your resume against 50+ tech hiring criteria. Generates section-wise scores, identifies missing skills, and suggests impact-oriented bullet points.',
      icon: Sparkles,
      badge: 'Gemini 1.5 Diagnostic',
      to: '/ai/resume-analyzer',
      color: 'text-primary-600 bg-primary-50 dark:bg-primary-950/60',
    },
    {
      title: 'ATS Compatibility Matcher',
      description: 'Paste any target job description to simulate enterprise ATS screening. Pinpoints keyword gaps, missing technical skills, and tailored resume optimization suggestions.',
      icon: FileCheck,
      badge: 'Explainable Matching',
      to: '/ai/ats-checker',
      color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60',
    },
    {
      title: 'Interactive AI Mock Interview',
      description: 'Practice custom technical or behavioral interview rounds (React, Node, Python, DSA, System Design) with real-time scoring and comprehensive model answer references.',
      icon: Bot,
      badge: 'Adaptive Rounds',
      to: '/ai/mock-interview',
      color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/60',
    },
    {
      title: 'AI Career Guidance Assistant',
      description: 'Chat with an AI engineering mentor about personalized learning roadmaps, salary benchmarks, resume phrasing, and career transition roadmaps.',
      icon: MessageSquare,
      badge: 'Conversational Mentor',
      to: '/ai/career-assistant',
      color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="text-center space-y-3">
        <Badge variant="primary">Google Gemini 1.5 Intelligence Suite</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          Intelligent Recruitment & Career Tools
        </h1>
        <p className="text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
          Unlock your true career potential with generative AI diagnostics, ATS keyword simulations, and automated mock rounds.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tools.map((tool, idx) => {
          const Icon = tool.icon;
          return (
            <Card key={idx} hover className="p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-2xl ${tool.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <Badge variant="purple">{tool.badge}</Badge>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{tool.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {tool.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <Link to={tool.to}>
                  <Button variant="primary" size="sm" className="w-full text-xs">
                    Launch AI Tool <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
