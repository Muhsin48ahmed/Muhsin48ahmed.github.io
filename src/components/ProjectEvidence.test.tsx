import { fireEvent, render, screen } from '@testing-library/react'
import { portfolio } from '../content/portfolio'
import { CivicWorkflow, StudyCharts } from './ProjectEvidence'

test('shows the metric for the selected public service step', () => {
  render(<CivicWorkflow />)
  expect(screen.getByText('53,000+ applications')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: /Pay/ }))
  expect(screen.getByText('20,000+ payments')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: /Verify/ }))
  expect(screen.getByText('16,000+ documents')).toBeVisible()
})

test('the selected results chart and the full size link stay in sync', () => {
  const project = portfolio.projects.find((p) => p.exhibit === 'rides')!
  render(<StudyCharts project={project} />)
  fireEvent.click(screen.getByRole('button', { name: 'Hour & day' }))
  expect(screen.getByRole('img')).toHaveAttribute('src', project.charts![1]!.src)
  expect(screen.getByRole('link')).toHaveAttribute('href', project.charts![1]!.src)
})
