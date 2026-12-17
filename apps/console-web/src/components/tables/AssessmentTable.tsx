'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { AssessmentResponse } from '@/lib/types/assessment';
import { AssessmentsIcon } from '@/components/icons/Icon';

interface AssessmentTableProps {
  assessments: AssessmentResponse[];
  onDelete: (id: string) => Promise<void>;
}

export default function AssessmentTable({
  assessments,
  onDelete,
}: AssessmentTableProps) {
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (confirm('Delete this assessment? This action cannot be undone.')) {
      setDeleting(id);
      try {
        await onDelete(id);
      } finally {
        setDeleting(null);
      }
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (assessments.length === 0) {
    return (
      <div className="text-center py-12 rounded-xl border border-slate-200 bg-white/90 backdrop-blur-sm shadow-card animate-fade-in-up">
        <AssessmentsIcon className="h-10 w-10 mx-auto mb-3 text-slate-300" />
        <p className="text-slate-500 mb-4">No assessments yet</p>
        <Link
          href="/assessments/create"
          className="inline-block px-4 py-2 bg-brand-600 text-white font-medium rounded-lg hover:bg-brand-700 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all"
        >
          Create First Assessment
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white/90 backdrop-blur-sm shadow-card animate-fade-in-up">
      <table className="w-full">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
              Job Title
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
              Difficulty
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
              Duration
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
              Created
            </th>
            <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {assessments.map((assessment) => (
            <tr
              key={assessment.id}
              className="border-b border-slate-100 hover:bg-slate-50 hover:shadow-sm transition-all duration-200"
            >
              <td className="px-6 py-4 text-sm text-slate-900 font-medium">
                {assessment.title}
              </td>
              <td className="px-6 py-4 text-sm text-slate-600">
                {assessment.difficulty_level}
              </td>
              <td className="px-6 py-4 text-sm text-slate-600">
                {assessment.duration_minutes} min
              </td>
              <td className="px-6 py-4 text-sm text-slate-600">
                {formatDate(assessment.created_at)}
              </td>
              <td className="px-6 py-4 text-right space-x-2">
                <Link
                  href={`/assessments/${assessment.id}/edit`}
                  className="inline-block text-xs font-semibold text-slate-700 hover:text-white bg-slate-100 hover:bg-slate-700 border border-slate-200 rounded-lg px-3 py-1.5 transition-all active:scale-95"
                >
                  Edit
                </Link>
                <Link
                  href={`/assessments/${assessment.id}/invite`}
                  className="inline-block text-xs font-semibold text-emerald-700 hover:text-white bg-emerald-50 hover:bg-emerald-600 border border-emerald-200 rounded-lg px-3 py-1.5 transition-all active:scale-95"
                >
                  Invite
                </Link>
                <button
                  onClick={() => handleDelete(assessment.id)}
                  disabled={deleting === assessment.id}
                  className="inline-block text-xs font-semibold text-red-700 hover:text-white bg-red-50 hover:bg-red-600 border border-red-200 rounded-lg px-3 py-1.5 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                >
                  {deleting === assessment.id ? 'Deleting...' : 'Delete'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
