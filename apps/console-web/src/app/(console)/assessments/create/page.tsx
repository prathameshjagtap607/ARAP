'use client';

import Link from 'next/link';
import AssessmentForm from '@/components/forms/AssessmentForm';

export default function CreateAssessmentPage() {
  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <Link href="/assessments" className="hover:text-slate-700 hover:underline">
          Job Assessments
        </Link>
        <span className="mx-2">/</span>
        <span className="text-slate-900 font-medium">Create</span>
      </nav>
      <h1 className="text-2xl font-bold text-slate-900">Create New Assessment</h1>
      <AssessmentForm />
    </div>
  );
}
