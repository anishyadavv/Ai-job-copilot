import { Link } from 'react-router-dom';
import { useApplications } from '../hooks/useApplications.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import Alert from '../components/Alert.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

/**
 * Application tracking dashboard — lists all job applications.
 */
export default function Dashboard() {
  const { applications, loading, error, refetch } = useApplications();

  if (loading) return <LoadingSpinner label="Loading applications..." />;

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Application Dashboard</h1>
          <p className="mt-1 text-slate-600">Track and manage your job applications in one place.</p>
        </div>
        <Link to="/new" className="btn-primary">
          + New Application
        </Link>
      </div>

      <Alert type="error" message={error} />

      {applications.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-slate-600 mb-4">No applications yet. Upload your resume and add a job to get started.</p>
          <Link to="/new" className="btn-primary">
            Create Your First Application
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {applications.map((app) => (
            <Link
              key={app._id}
              to={`/applications/${app._id}`}
              className="card block transition hover:border-brand-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h2 className="font-semibold text-slate-900 line-clamp-1">{app.jobTitle}</h2>
                  {app.company && <p className="text-sm text-slate-500">{app.company}</p>}
                </div>
                <StatusBadge status={app.status} />
              </div>

              {app.jobAnalysis?.matchScore != null && (
                <p className="text-sm text-brand-600 font-medium mb-2">
                  {app.jobAnalysis.matchScore}% match
                </p>
              )}

              <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                {app.hasAnalysis && <span className="rounded bg-slate-100 px-2 py-0.5">Analyzed</span>}
                {app.coverLetter?.content && (
                  <span className="rounded bg-slate-100 px-2 py-0.5">Cover letter</span>
                )}
                {app.resumeOptimization?.optimizedAt && (
                  <span className="rounded bg-slate-100 px-2 py-0.5">Optimized</span>
                )}
              </div>

              <p className="mt-3 text-xs text-slate-400">
                Updated {new Date(app.updatedAt).toLocaleDateString()}
              </p>
            </Link>
          ))}
        </div>
      )}

      {applications.length > 0 && (
        <button type="button" onClick={refetch} className="mt-6 text-sm text-brand-600 hover:underline">
          Refresh list
        </button>
      )}
    </div>
  );
}
