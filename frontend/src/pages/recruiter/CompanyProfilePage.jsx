import React, { useState, useEffect } from 'react';
import {
  Building,
  CheckCircle2,
  AlertTriangle,
  Save,
  Globe,
  MapPin,
  Users,
  Calendar,
} from 'lucide-react';
import { recruiterService } from '../../services/recruiterService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Spinner } from '../../components/common/Spinner';

export const CompanyProfilePage = () => {
  const [company, setCompany] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [logo, setLogo] = useState('');
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('Software & Technology');
  const [companySize, setCompanySize] = useState('51-200');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [foundedYear, setFoundedYear] = useState(2020);

  useEffect(() => {
    const fetchCompany = async () => {
      setIsLoading(true);
      try {
        const res = await recruiterService.getCompany();
        if (res.success && res.data) {
          const c = res.data;
          setCompany(c);
          setName(c.name || '');
          setLogo(c.logo || '');
          setDescription(c.description || '');
          setWebsite(c.website || '');
          setIndustry(c.industry || 'Software & Technology');
          setCompanySize(c.companySize || '51-200');
          setCity(c.location?.city || '');
          setState(c.location?.state || '');
          setFoundedYear(c.foundedYear || 2020);
        }
      } catch (err) {
        console.error('Error loading company:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCompany();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg('');

    try {
      const res = await recruiterService.updateCompany({
        name,
        logo,
        description,
        website,
        industry,
        companySize,
        foundedYear: Number(foundedYear),
        location: {
          city,
          state,
          country: 'India',
        },
      });

      if (res.success) {
        setCompany(res.data);
        setSuccessMsg('Company details updated successfully!');
        setTimeout(() => setSuccessMsg(''), 3000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update company.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const status = company?.verificationStatus || 'Pending';

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Employer & Company Profile
        </h1>
        <p className="text-xs text-slate-500">
          Manage your organization profile, brand logo, and administrative verification status
        </p>
      </div>

      {/* KYC Verification Status Banner */}
      <div
        className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
          status === 'Verified'
            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
            : status === 'Rejected'
            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800'
            : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800'
        }`}
      >
        <div className="flex items-center gap-3">
          {status === 'Verified' ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0" />
          )}
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">
              KYC Verification: {status}
            </h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              {status === 'Verified'
                ? 'Your organization is officially verified. Candidate trust badge is active on all your job listings.'
                : 'Your profile has been submitted and is awaiting administrator verification.'}
            </p>
          </div>
        </div>
        <Badge variant={status === 'Verified' ? 'success' : 'warning'}>{status}</Badge>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Edit Form */}
      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Brand & Overview</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Company Name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. TechCorp Innovations"
            />
            <Input
              label="Company Logo URL"
              value={logo}
              onChange={(e) => setLogo(e.target.value)}
              placeholder="https://... logo image link"
              helperText="Paste direct public image URL or Cloudinary asset"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Company Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell candidates about your company's mission, values, work culture, and products..."
              className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Website URL"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://techcorp.example.com"
            />

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Industry
              </label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
              >
                <option value="Software & Technology">Software & Technology</option>
                <option value="Financial Services">Financial Services</option>
                <option value="E-Commerce & Retail">E-Commerce & Retail</option>
                <option value="Healthcare & AI">Healthcare & AI</option>
                <option value="Consulting">Consulting</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Company Size
              </label>
              <select
                value={companySize}
                onChange={(e) => setCompanySize(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
              >
                <option value="1-10">1-10 employees</option>
                <option value="11-50">11-50 employees</option>
                <option value="51-200">51-200 employees</option>
                <option value="201-500">201-500 employees</option>
                <option value="501-1000">501-1000 employees</option>
                <option value="1000+">1000+ enterprise</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Bengaluru"
            />
            <Input
              label="State"
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="e.g. Karnataka"
            />
            <Input
              label="Founded Year"
              type="number"
              value={foundedYear}
              onChange={(e) => setFoundedYear(e.target.value)}
            />
          </div>
        </Card>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSaving}
            icon={Save}
            className="px-8"
          >
            Save Company Profile
          </Button>
        </div>
      </form>
    </div>
  );
};
