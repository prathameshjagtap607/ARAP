'use client';

import React from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-7xl">
      {/* Page Content */}
      <div className="space-y-6">
        {children}
      </div>
    </div>
  );
}
