import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Mail, Phone } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { formatDateTime, resolveFileUrl } from '../../utils/formatters';

const STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
];

export default function ApplicantDetailsPage() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    api
      .get(`/recruiters/applicants/${applicationId}`)
      .then((res) => {
        setApplication(res.data.application);
        setInterviews(res.data.interviews || []);
      })
      .finally(() => setLoading(false));
  }, [applicationId]);

  const handleStatusChange = async (newStatus) => {
    setUpdating(true);
    try {
      const res = await api.patch(`/applications/${applicationId}/status`, {
        status: newStatus,
        note,
      });
      setApplication(res.data.application);
      setNote('');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading candidate profile..." />;
  if (!application) return null;

  const { student, job } = application;

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Applicants
      </button>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{student?.name}</h1>
                <p className="mt-1 text-sm text-slate-600">
                  {student?.degree || 'B.Tech'} in {student?.branch || '—'} • Class of{' '}
                  {student?.graduationYear || '—'}
                </p>
                <p className="text-xs text-slate-500">{student?.college}</p>
              </div>
              <StatusBadge status={application.status} />
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {student?.email}
              </span>
              {student?.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {student.phone}
                </span>
              )}
              {student?.linkedin && (
                <a
                  href={student.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-navy-700 hover:underline"
                >
                  LinkedIn <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {student?.github && (
                <a
                  href={student.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-navy-700 hover:underline"
                >
                  GitHub <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            <div className="mt-6 grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">CGPA</p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {student?.cgpa ?? '—'} / 10
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">Applied Role</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{job?.title}</p>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase text-slate-400">Technical Skills</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {student?.skills?.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {application.coverLetter && (
              <div className="mt-5 border-t border-slate-200 pt-4">
                <p className="text-xs font-semibold uppercase text-slate-400">Cover Note</p>
                <p className="mt-1.5 text-sm text-slate-700">{application.coverLetter}</p>
              </div>
            )}

            <div className="mt-5 border-t border-slate-200 pt-4">
              <a
                href={resolveFileUrl(application.resume?.url)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
              >
                View / Download Resume ({application.resume?.originalName || 'PDF'})
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Application Timeline</h2>
            <div className="mt-4 space-y-3">
              {application.statusHistory?.map((item, idx) => (
                <div key={idx} className="flex items-start justify-between border-l-2 border-navy-700 pl-3 py-1">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.status}</p>
                    {item.note && <p className="text-xs text-slate-600">{item.note}</p>}
                  </div>
                  <span className="text-xs text-slate-400">
                    {formatDateTime(item.updatedAt)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Decision & Interview Panel */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Update Decision</h2>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional feedback or note for candidate..."
              className="mt-3 w-full rounded-lg border border-slate-300 p-2.5 text-xs outline-none focus:border-navy-700"
            />
            <div className="mt-3 grid grid-cols-2 gap-2">
              {STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={updating || application.status === st}
                  onClick={() => handleStatusChange(st)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                    application.status === st
                      ? 'border-navy-800 bg-navy-800 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Scheduled Interviews</h2>
            {interviews.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">No interviews scheduled yet.</p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {interviews.map((iv) => (
                  <div key={iv._id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">{iv.mode}</span>
                      <StatusBadge status={iv.status} />
                    </div>
                    <p className="mt-1 text-slate-700">{formatDateTime(iv.date)}</p>
                    {iv.meetingLink && (
                      <a
                        href={iv.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-block font-semibold text-navy-700 hover:underline"
                      >
                        Meeting Link
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
