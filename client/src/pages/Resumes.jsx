import { useState, useEffect, useCallback } from 'react';
import { getResumes, uploadResume, deleteResume } from '../api/resumes.js';
import Alert from '../components/Alert.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

/** Manage PDF resumes (stored on server disk, metadata only in DB) */
export default function Resumes() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getResumes();
      setResumes(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      await uploadResume(file);
      setSuccess('Resume uploaded');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resume?')) return;
    try {
      await deleteResume(id);
      setSuccess('Resume deleted');
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading resumes..." />;

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Resumes</h1>
          <p className="mt-1 text-slate-600">
            PDFs are stored securely on the server — resume text is never saved in the database.
          </p>
        </div>
        <label className="btn-primary cursor-pointer">
          {uploading ? 'Uploading...' : '+ Upload PDF'}
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            disabled={uploading}
            onChange={handleUpload}
          />
        </label>
      </div>

      <Alert type="error" message={error} onDismiss={() => setError(null)} />
      <Alert type="success" message={success} onDismiss={() => setSuccess(null)} />

      {resumes.length === 0 ? (
        <div className="card text-center py-12 text-slate-600">
          No resumes yet. Upload a PDF to use across applications.
        </div>
      ) : (
        <ul className="space-y-3">
          {resumes.map((r) => (
            <li key={r._id} className="card flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-slate-900">{r.originalFileName}</p>
                <p className="text-xs text-slate-500">
                  Uploaded {new Date(r.createdAt).toLocaleDateString()}
                  {r.fileSize ? ` · ${(r.fileSize / 1024).toFixed(1)} KB` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(r._id)}
                className="text-sm text-red-600 hover:underline"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
