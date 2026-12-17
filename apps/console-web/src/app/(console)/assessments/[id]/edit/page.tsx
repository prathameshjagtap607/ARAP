'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getAssessment } from '@/lib/api/assessments';
import AssessmentForm from '@/components/forms/AssessmentForm';
import type { AssessmentResponse } from '@/lib/types/assessment';

export default function EditAssessmentPage() {
  const { id } = useParams();
  const [assessment, setAssessment] = useState<AssessmentResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAssessment(id as string)
      .then(setAssessment)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white/90 backdrop-blur-sm p-6 shadow-card animate-pulse space-y-3 max-w-xl">
          <div className="h-4 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 rounded w-40"></div>
          <div className="h-8 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 rounded w-full"></div>
          <div className="h-4 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 rounded w-3/4"></div>
        </div>
      </div>
    );
  }
  if (!assessment) return <p>Assessment not found</p>;

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <Link href="/assessments" className="hover:text-slate-700 hover:underline">
          Job Assessments
        </Link>
        <span className="mx-2">/</span>
        <span className="text-slate-900 font-medium">Edit</span>
      </nav>
      <h1 className="text-2xl font-bold text-slate-900">Edit Assessment</h1>
      <AssessmentForm
        initialData={{
          jobTitle: assessment.title,
          jobRole: '',
          experienceMinYears: 0,
          experienceMaxYears: 10,
          difficulty: assessment.difficulty_level as any,
          durationMinutes: assessment.duration_minutes,
        }}
        assessmentId={id as string}
        isEditing={true}
      />
    </div>
  );
}
