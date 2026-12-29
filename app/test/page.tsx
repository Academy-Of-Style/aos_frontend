import type { Metadata } from 'next'
import { testPlans } from '@/lib/test-plans'
import { TestLinks } from './test-links'

export const metadata: Metadata = { title: 'Test links · AOS', robots: { index: false } }

export default function Page() {
  return <TestLinks people={testPlans.map(({ slug, label, sampleName, job, tasks }) => ({ slug, label, sampleName, job, count: tasks.length }))} />
}
