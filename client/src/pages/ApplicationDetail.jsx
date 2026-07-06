import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  getApplication,
  analyzeJob,
  optimizeResume,
  generateCoverLetter,
  updateApplicationStatus,
  deleteApplication,
} from '../api/applications.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import Alert from '../components/Alert.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import MatchScoreRing from '../components/MatchScoreRing.jsx';

const STATUSES = ['draft', 'applied', 'interview', 'offer', 'rejected', 'withdrawn'];

/**
 * Single application detail — AI actions + tracking.
 */
export default function ApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const loadApplication = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getApplication(id);
      setApplication(res.data);
    } catch (err) {
      if (err.status === 401) {
        navigate('/login');
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadApplication();
  }, [loadApplication]);

  const runAction = async (action, apiFn) => {
    setActionLoading(action);
    setError(null);
    setSuccess(null);
    try {
      const res = await apiFn(id);
      setApplication(res.data);
      setSuccess(`${action} completed successfully`);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleStatusChange = async (e) => {
    const status = e.target.value;
    setActionLoading('status');
    try {
      const res = await updateApplicationStatus(id, status);
      setApplication(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this application permanently?')) return;
    try {
      await deleteApplication(id);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  const copyCoverLetter = () => {
    navigator.clipboard.writeText(application.coverLetter.content);
    setSuccess('Cover letter copied to clipboard');
  };

  if (loading) return <LoadingSpinner label="Loading application..." />;
  if (!application) {
    return (
      <div className="card text-center">
        <p className="text-slate-600">Application not found.</p>
        <Link to="/" className="btn-primary mt-4 inline-flex">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const { jobAnalysis, resumeOptimization, coverLetter } = application;

  return (
    <div>
      <div className="mb-6">
        <Link to="/" className="text-sm text-brand-600 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>

      <Alert type="error" message={error} onDismiss={() => setError(null)} />
      <Alert type="success" message={success} onDismiss={() => setSuccess(null)} />

      {/* Header */}
      <div className="card mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{application.jobTitle}</h1>
            {application.company && (
              <p className="text-lg text-slate-600">{application.company}</p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={application.status} />
              {application.resume?.originalFileName && (
                <span className="text-sm text-slate-500">
                  Resume: {application.resume.originalFileName}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:items-end">
            <label className="text-xs font-medium text-slate-500">Update status</label>
            <select
              value={application.status}
              onChange={handleStatusChange}
              disabled={actionLoading === 'status'}
              className="input-field w-full sm:w-40"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* AI action buttons */}
        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
          <button
            type="button"
            className="btn-primary"
            disabled={!!actionLoading}
            onClick={() => runAction('Job analysis', analyzeJob)}
          >
            {actionLoading === 'Job analysis' ? 'Analyzing...' : 'Analyze Job Match'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={!!actionLoading}
            onClick={() => runAction('Resume optimization', optimizeResume)}
          >
            {actionLoading === 'Resume optimization' ? 'Optimizing...' : 'Optimize Resume'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={!!actionLoading}
            onClick={() => runAction('Cover letter', generateCoverLetter)}
          >
            {actionLoading === 'Cover letter' ? 'Generating...' : 'Generate Cover Letter'}
          </button>
          <button type="button" className="btn-secondary text-red-600 border-red-200 ml-auto" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Job Analysis */}
        {jobAnalysis?.analyzedAt && (
          <div className="card lg:col-span-2">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Job Analysis</h2>
            <div className="flex flex-col sm:flex-row gap-6">
              <MatchScoreRing score={jobAnalysis.matchScore} />
              <div className="flex-1 space-y-4">
                <p className="text-slate-700">{jobAnalysis.summary}</p>
                <SkillList title="Required Skills" items={jobAnalysis.requiredSkills} color="slate" />
                <SkillList title="Your Matching Skills" items={jobAnalysis.matchingSkills} color="emerald" />
                <SkillList title="Skill Gaps" items={jobAnalysis.skillGaps} color="amber" />
                <SkillList title="Recommendations" items={jobAnalysis.recommendations} color="brand" />
              </div>
            </div>
          </div>
        )}

        {/* Resume Optimization */}
        {resumeOptimization?.optimizedAt && (
          <div className="card">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Resume Optimization</h2>
            <div className="space-y-4 text-sm">
              <div>
                <h3 className="font-medium text-slate-700 mb-1">Optimized Summary</h3>
                <p className="text-slate-600 whitespace-pre-wrap">{resumeOptimization.optimizedSummary}</p>
              </div>
              <SkillList title="Bullet Suggestions" items={resumeOptimization.bulletSuggestions} />
              <SkillList title="Keywords to Add" items={resumeOptimization.keywordAdditions} color="brand" />
            </div>
          </div>
        )}

        {/* Cover Letter */}
        {coverLetter?.content && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Cover Letter</h2>
              <button type="button" onClick={copyCoverLetter} className="text-sm text-brand-600 hover:underline">
                Copy
              </button>
            </div>
            <div className="prose prose-sm max-w-none text-slate-700 whitespace-pre-wrap text-sm leading-relaxed">
              {coverLetter.content}
            </div>
          </div>
        )}

        {/* Job Description */}
        <div className="card lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900 mb-3">Job Description</h2>
          <p className="text-sm text-slate-600 whitespace-pre-wrap max-h-64 overflow-y-auto">
            {application.jobDescription}
          </p>
        </div>
      </div>
    </div>
  );
}

/** Helper: render a titled list of skills or tips */
function SkillList({ title, items = [], color = 'slate' }) {
  if (!items?.length) return null;
  const tagClass =
    color === 'emerald'
      ? 'bg-emerald-50 text-emerald-800'
      : color === 'amber'
        ? 'bg-amber-50 text-amber-800'
        : color === 'brand'
          ? 'bg-brand-50 text-brand-800'
          : 'bg-slate-100 text-slate-700';

  return (
    <div>
      <h3 className="text-sm font-medium text-slate-700 mb-2">{title}</h3>
      <ul className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <li key={i} className={`rounded-full px-3 py-1 text-xs ${tagClass}`}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
