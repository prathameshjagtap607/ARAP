'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getSessions, deleteSession, markSessionReviewed, type SessionItem } from '@/lib/api/sessions';
import { fetchUsersList } from '@/lib/api/dashboards';
import { useAuth } from '@/context/AuthContext';
import { InboxIcon } from '@/components/icons/Icon';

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
      invited: 'bg-blue-50 text-blue-700',
      in_progress: 'bg-amber-50 text-amber-700',
      completed: 'bg-emerald-50 text-emerald-700',
      expired: 'bg-red-50 text-red-700',
    };
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors duration-300 ${styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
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
        <p className="text-xs font-semibold tracking-widest text-slate-400 uppercase mb-1">People</p>
        <h1 className="text-2xl font-bold text-slate-900">Candidates</h1>
      </div>

      <div className="flex gap-3 flex-wrap">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, or assessment..."
          className="w-full max-w-sm px-4 py-2 border border-slate-200 bg-white/90 backdrop-blur-sm rounded-lg text-sm shadow-card focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400"
        />

        {isAdmin && (
          <select
            value={filterUserId}
            onChange={(e) => setFilterUserId(e.target.value)}
            className="px-4 py-2 border border-slate-200 bg-white/90 backdrop-blur-sm rounded-lg text-sm shadow-card focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400"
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
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm font-medium text-red-900">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white/90 backdrop-blur-sm p-6 shadow-card animate-pulse space-y-3">
          <div className="h-10 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 rounded w-full" />
          <div className="h-10 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 rounded w-full" />
          <div className="h-10 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 rounded w-full" />
        </div>
      ) : sessions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white/90 backdrop-blur-sm px-4 py-12 text-center shadow-card">
          <InboxIcon className="h-10 w-10 mx-auto mb-3 text-slate-300" />
          <p className="text-slate-500">No assessment sessions yet</p>
          <Link
            href="/assessments/create"
            className="mt-4 inline-block px-4 py-2 bg-brand-600 text-white font-medium rounded-lg hover:bg-brand-700 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
          >
            Create First Assessment
          </Link>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white/90 backdrop-blur-sm px-4 py-12 text-center shadow-card">
          <InboxIcon className="h-10 w-10 mx-auto mb-3 text-slate-300" />
          <p className="text-slate-500">No candidates match your search</p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white/90 backdrop-blur-sm shadow-card animate-fade-in-up">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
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
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">
                  Invited
                </th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">
                  Completed
                </th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredSessions.map((session) => (
                <tr key={session.id} className="border-b border-slate-100 hover:bg-slate-50 hover:shadow-sm transition-all duration-200">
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
                  <td className="px-6 py-4 text-sm text-slate-600 text-right">
                    {formatDate(session.created_at)}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 text-right">
                    {formatDate(session.submitted_at || '')}
                  </td>
                  <td className="px-6 py-4 text-right space-x-3 whitespace-nowrap">
                    {session.status === 'completed' && (
                      <Link
                        href={`/candidates/${session.id}/results`}
                        className="text-xs font-semibold text-blue-700 hover:text-white bg-blue-50 hover:bg-blue-600 border border-blue-200 rounded-lg px-3 py-1.5 transition-all active:scale-95"
                      >
                        View Results
                      </Link>
                    )}
                    {session.status === 'completed' && (
                      session.reviewed ? (
                        <span className="text-xs font-semibold text-slate-400 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 rounded-lg px-3 py-1.5">Reviewed</span>
                      ) : (
                        <button
                          onClick={() => handleMarkReviewed(session.id)}
                          disabled={reviewingId === session.id}
                          className="text-xs font-semibold text-emerald-700 hover:text-white bg-emerald-50 hover:bg-emerald-600 border border-emerald-200 rounded-lg px-3 py-1.5 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                        >
                          {reviewingId === session.id ? 'Marking…' : 'Mark Reviewed'}
                        </button>
                      )
                    )}
                    <button
                      onClick={() => handleDelete(session.id)}
                      disabled={deletingId === session.id}
                      className="text-xs font-semibold text-red-700 hover:text-white bg-red-50 hover:bg-red-600 border border-red-200 rounded-lg px-3 py-1.5 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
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
