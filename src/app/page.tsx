'use client';

import dynamic from 'next/dynamic';

const SkillMatrixGraph = dynamic(
  () => import('./components/SkillMatrixGraph'),
  { ssr: false }
);

export default function Home() {
  return <SkillMatrixGraph />;
}
