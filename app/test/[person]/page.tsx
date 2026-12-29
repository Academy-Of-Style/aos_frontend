import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { testPlans } from '@/lib/test-plans'
import { TestChecklist } from './test-checklist'

export function generateStaticParams() {
  return testPlans.map(({ slug }) => ({ person: slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ person: string }> }): Promise<Metadata> {
  const { person } = await params
  const plan = testPlans.find(({ slug }) => slug === person)
  return { title: plan ? `${plan.label} test tasks · AOS` : 'Test tasks · AOS', description: 'Tasks for testing the Academy of Style workspace preview.', robots: { index: false } }
}

export default async function Page({ params }: { params: Promise<{ person: string }> }) {
  const { person } = await params
  const plan = testPlans.find(({ slug }) => slug === person)
  if (!plan) notFound()
  return <TestChecklist plan={plan} />
}
