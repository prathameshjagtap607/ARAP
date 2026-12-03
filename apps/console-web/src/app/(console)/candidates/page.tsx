'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getSessions, deleteSession, markSessionReviewed, type SessionItem } from '@/lib/api/sessions';
import { fetchUsersList } from '@/lib/api/dashboards';
import { useAuth } from '@/context/AuthContext';

export default function CandidatesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterUserId, setFilterUserId] = useState('');
  const [userOptions, setUserOptions] = useState<{ id: string; email: string }[]>([]);

  useEffect(() => {
    if (!isAdmin) return;
    fetchUsersList().then(setUserOptions);
  }, [isAdmin]);

  async function handleDelete(sessionId: string) {
    if (!window.confirm('Delete this candidate session? This cannot be undone.')) {
      return;
    }
    setDeletingId(sessionId);
    try {
      await deleteSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete session');
    } finally {
      setDeletingId(null);
    }
  }

  async function handleMarkReviewed(sessionId: string) {
    setReviewingId(sessionId);
    try {
      await markSessionReviewed(sessionId);
      setSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? { ...s, reviewed: true } : s))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark as reviewed');
    } finally {
      setReviewingId(null);
    }
  }

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await getSessions(filterUserId || undefined);
        setSessions(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load sessions');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [filterUserId]);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      invited: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-amber-100 text-amber-800',
      completed: 'bg-green-100 text-green-800',
      expired: 'bg-red-100 text-red-800',
    };
    const icons = {
      invited: '✉️',
      in_progress: '⏳',
      completed: '✓',
      expired: '✕',
    };

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'}`}>
        <span>{icons[status as keyof typeof icons] || '•'}</span>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const filteredSessions = sessions.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.candidate_name.toLowerCase().includes(q) ||
      s.candidate_email.toLowerCase().includes(q) ||
      s.job_title.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold tracking-widest text-brand-600 uppercase mb-1">People</p>
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
          <span>👥</span> Candidates
        </h1>
        <div className="h-1 w-16 mt-3 rounded-full bg-gradient-to-r from-brand-500 to-sky-400" />
      </div>

      <div className="flex gap-3 flex-wrap">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, or assessment..."
          className="w-full max-w-sm px-4 py-2 border border-slate-200 bg-white rounded-lg text-sm shadow-card focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400"
        />

        {isAdmin && (
          <select
            value={filterUserId}
            onChange={(e) => setFilterUserId(e.target.value)}
            className="px-4 py-2 border border-slate-200 bg-white rounded-lg text-sm shadow-card focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400"
          >
            <option value="">All Users</option>
            {userOptions.map((u) => (
              <option key={u.id} value={u.id}>
                {u.email}
              </option>
            ))}
          </select>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 border-l-4 border-l-red-500 bg-red-50 px-4 py-3 shadow-card">
          <p className="text-sm font-medium text-red-900">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <p className="text-slate-600">Loading candidates...</p>
        </div>
      ) : sessions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-12 text-center shadow-card">
          <div className="text-4xl mb-3 opacity-30">📭</div>
          <p className="text-slate-500">No assessment sessions yet</p>
          <Link
            href="/assessments/create"
            className="mt-4 inline-block px-4 py-2 bg-brand-600 text-white font-medium rounded-lg hover:bg-brand-700 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
          >
            Create First Assessment
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-card hover:shadow-card-hover transition-shadow">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-brand-50/60 to-white border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Candidate Name
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Candidate Email
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Assessment
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Invited
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                  Completed
                </th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredSessions.map((session) => (
                <tr key={session.id} className="border-b border-slate-100 odd:bg-white even:bg-slate-50/50 hover:bg-brand-50/40 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-900 font-medium">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-xs font-bold uppercase">
                        {session.candidate_name?.charAt(0) || '?'}
                      </span>
                      {session.candidate_name}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-900">
                    {session.candidate_email}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {session.job_title}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {getStatusBadge(session.status)}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {formatDate(session.created_at)}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {formatDate(session.submitted_at || '')}
                  </td>
                  <td className="px-6 py-4 text-right space-x-3">
                    {session.status === 'completed' && (
                      <Link
                        href={`/candidates/${session.id}/results`}
                        className="text-sm font-medium text-blue-600 hover:text-blue-800"
                      >
                        View Results
                      </Link>
                    )}
                    {session.status === 'completed' && (
                      session.reviewed ? (
                        <span className="text-sm font-medium text-slate-400">Reviewed</span>
                      ) : (
                        <button
                          onClick={() => handleMarkReviewed(session.id)}
                          disabled={reviewingId === session.id}
                          className="text-sm font-medium text-green-600 hover:text-green-800 disabled:opacity-50"
                        >
                          {reviewingId === session.id ? 'Marking…' : 'Mark Reviewed'}
                        </button>
                      )
                    )}
                    <button
                      onClick={() => handleDelete(session.id)}
                      disabled={deletingId === session.id}
                      className="text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                    >
                      {deletingId === session.id ? 'Deleting…' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
