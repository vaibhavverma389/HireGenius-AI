import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { authService } from '../../services/authService';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

export const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const email = searchParams.get('email');

  const [status, setStatus] = useState('verifying'); // 'verifying', 'success', 'error'
  const [message, setMessage] = useState('');

  useEffect(() => {
    const doVerify = async () => {
      if (!token || !email) {
        setStatus('error');
        setMessage('Missing verification token or email in URL.');
        return;
      }

      try {
        const res = await authService.verifyEmail(token, email);
        setStatus('success');
        setMessage(res.message || 'Email successfully verified!');
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification token is invalid or expired.');
      }
    };

    doVerify();
  }, [token, email]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Card className="max-w-md w-full p-8 text-center space-y-5">
        {status === 'verifying' && (
          <div className="space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-primary-600 mx-auto" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Verifying Email Address
            </h2>
            <p className="text-xs text-slate-500">
              Validating verification credentials for {email}...
            </p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Account Verified!
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">{message}</p>
            <Link to="/login" className="block pt-2">
              <Button variant="primary" size="md" className="w-full">
                Proceed to Sign In
              </Button>
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4">
            <div className="w-12 h-12 bg-rose-100 dark:bg-rose-950/60 text-rose-600 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Verification Failed
            </h2>
            <p className="text-xs text-rose-600 leading-relaxed">{message}</p>
            <Link to="/login" className="block pt-2">
              <Button variant="outline" size="sm" className="w-full">
                Back to Sign In
              </Button>
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
};
