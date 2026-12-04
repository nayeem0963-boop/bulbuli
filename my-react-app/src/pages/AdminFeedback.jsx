/**
 * /admin: the feedback dashboard, loaded only when /admin is opened. The dashboard (and its styles)
 * is a separate chunk, so the ordinary player never downloads code that only the owner uses.
 */
import { Suspense } from 'react'
import { lazyWithPreload } from '../shared/lib/lazyWithPreload.js'

const AdminFeedbackPage = lazyWithPreload(() => import('./AdminFeedbackPage.jsx'))

export default function AdminFeedback() {
  return (
    <Suspense fallback={<p role="status" style={{ padding: '2rem', textAlign: 'center' }}>Loading…</p>}>
      <AdminFeedbackPage />
    </Suspense>
  )
}
