import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createApplication } from '../api/applications.js';
import { getResumes } from '../api/resumes.js';
import Alert from '../components/Alert.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

/**
 * New application — pick an existing resume or upload a new PDF (no text stored in DB).
 */
export default function NewApplication() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [form, setForm] = useState({ jobTitle: '', company: '', jobDescription: '' });
  const [resumeMode, setResumeMode] = useState('existing'); // 'existing' | 'upload'
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    getResumes()
      .then((res) => {
        const list = res.data || [];
        setResumes(list);
        if (list.length > 0) {
          setSelectedResumeId(list[0]._id);
        } else {
          setResumeMode('upload');
        }
      })
      .catch(() => setResumeMode('upload'))
      .finally(() => setLoadingResumes(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('jobTitle', form.jobTitle);
      formData.append('company', form.company);
      formData.append('jobDescription', form.jobDescription);

      if (resumeMode === 'existing') {
        if (!selectedResumeId) {
          throw new Error('Please select a resume or upload a new PDF');
        }
        formData.append('resumeId', selectedResumeId);
      } else if (resumeFile) {
        formData.append('resume', resumeFile);
      } else {
        throw new Error('Please upload a PDF resume');
      }

      const res = await createApplication(formData);
      navigate(`/applications/${res.data._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loadingResumes) return <LoadingSpinner label="Loading resumes..." />;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">New Application</h1>
        <p className="mt-1 text-slate-600">
          Link a PDF resume and job description. Resume content stays in your file — not in the database.
        </p>
      </div>

      <Alert type="error" message={error} onDismiss={() => setError(null)} />

      <form onSubmit={handleSubmit} className="card space-y-6">
        <div>
          <label htmlFor="jobTitle" className="label">Job Title *</label>
          <input
            id="jobTitle"
            name="jobTitle"
            className="input-field"
            value={form.jobTitle}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="company" className="label">Company</label>
          <input
            id="company"
            name="company"
            className="input-field"
            value={form.company}
            onChange={handleChange}
          />
        </div>

        <div>
          <label htmlFor="jobDescription" className="label">Job Description *</label>
          <textarea
            id="jobDescription"
            name="jobDescription"
            className="input-field min-h-[180px]"
            value={form.jobDescription}
            onChange={handleChange}
            required
          />
        </div>

        <div className="border-t border-slate-100 pt-6 space-y-4">
          <label className="label mb-0">Resume (PDF) *</label>

          {resumes.length > 0 && (
            <div className="flex gap-4 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="resumeMode"
                  checked={resumeMode === 'existing'}
                  onChange={() => setResumeMode('existing')}
                />
                Use saved resume
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="resumeMode"
                  checked={resumeMode === 'upload'}
                  onChange={() => setResumeMode('upload')}
                />
                Upload new PDF
              </label>
            </div>
          )}

          {resumeMode === 'existing' && resumes.length > 0 ? (
            <select
              className="input-field"
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              required
            >
              {resumes.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.originalFileName}
                </option>
              ))}
            </select>
          ) : (
            <div>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-slate-500 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700"
                required={resumeMode === 'upload' || resumes.length === 0}
              />
              <p className="mt-1 text-xs text-slate-500">PDF only, max 5MB</p>
            </div>
          )}

          <p className="text-xs text-slate-500">
            Manage resumes on the{' '}
            <Link to="/resumes" className="text-brand-600 hover:underline">
              Resumes
            </Link>{' '}
            page.
          </p>
        </div>

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? 'Creating...' : 'Create Application'}
        </button>
      </form>
    </div>
  );
}
