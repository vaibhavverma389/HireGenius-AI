import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  FileCheck,
  ArrowRight,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

export const AIToolsHubPage = () => {
  const tools = [
    {
      title: 'AI Resume Health Analyzer',
      description: 'Upload and evaluate your resume against key tech hiring criteria. Generates section-wise scores, identifies missing skills, and suggests impact-oriented bullet points.',
      icon: Sparkles,
      badge: 'Gemini AI Diagnostic',
      to: '/ai/resume-analyzer',
      color: 'text-primary-600 bg-primary-50 dark:bg-primary-950/60',
    },
    {
      title: 'ATS Compatibility Matcher',
      description: 'Paste any target job description to simulate ATS screening. Pinpoints keyword gaps, missing technical skills, and tailored resume optimization suggestions.',
      icon: FileCheck,
      badge: 'ATS Job Matcher',
      to: '/ai/ats-checker',
      color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="text-center space-y-3">
        <Badge variant="primary">Google Gemini AI Suite</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          AI Resume & ATS Intelligence
        </h1>
        <p className="text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
          Unlock your true career potential with generative AI diagnostics and ATS keyword simulations.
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
