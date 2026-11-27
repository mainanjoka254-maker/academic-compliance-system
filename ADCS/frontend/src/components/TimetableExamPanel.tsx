import { FormEvent, useEffect, useState } from 'react'
import api from '@/services/api'

type ExamSession = {
  id: number
  course_id: number
  title: string
  exam_type: string
  scheduled_date: string
  start_time: string
  end_time: string
  duration_minutes: number
  venue: string | null
  instructions: string | null
  is_published: boolean
}
type CourseOption = { id: number; code: string; name: string }

function errorMessage(error: unknown, fallback: string) {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error &&
    typeof error.response === 'object' &&
    error.response !== null &&
    'data' in error.response &&
    typeof error.response.data === 'object' &&
    error.response.data !== null &&
    'detail' in error.response.data &&
    typeof error.response.data.detail === 'string'
  ) {
    return error.response.data.detail
  }
  return fallback
}

export default function TimetableExamPanel({ role }: { role: string }) {
  const [exams, setExams] = useState<ExamSession[]>([])
  const [courses, setCourses] = useState<CourseOption[]>([])
  const [form, setForm] = useState({
    course_id: '',
    title: '',
    exam_type: 'final',
    scheduled_date: '',
    start_time: '',
    end_time: '',
    duration_minutes: 120,
    venue: '',
    instructions: '',
    is_published: false,
  })
  const [editingId, setEditingId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    setLoading(true)
    setError('')
    ;(async () => {
      try {
        const [eResp, cResp] = await Promise.all([
          api.get<ExamSession[]>('/exams/timetable'),
          api.get<CourseOption[]>('/courses'),
        ])
        setExams(Array.isArray(eResp.data) ? eResp.data : [])
        setCourses(Array.isArray(cResp.data) ? cResp.data : [])
      } catch (requestError) {
        setError(errorMessage(requestError, 'Timetable could not be loaded.'))
      } finally {
        setLoading(false)
      }
    })()
  }, [role])

  const myExams = role === 'student'
    ? exams
    : exams

  async function saveExam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusyId(-1)
    try {
      if (editingId) {
        await api.put(`/exams/${editingId}`, {
          title: form.title,
          exam_type: form.exam_type,
          scheduled_date: form.scheduled_date,
          start_time: form.start_time,
          end_time: form.end_time,
          duration_minutes: form.duration_minutes,
          venue: form.venue || undefined,
          instructions: form.instructions || undefined,
          is_published: form.is_published,
        })
        setNotice('Exam updated.')
      } else {
        await api.post('/exams', {
          course_id: Number(form.course_id),
          title: form.title,
          exam_type: form.exam_type,
          scheduled_date: form.scheduled_date,
          start_time: form.start_time,
          end_time: form.end_time,
          duration_minutes: form.duration_minutes,
          venue: form.venue || undefined,
          instructions: form.instructions || undefined,
          is_published: form.is_published,
        })
        setNotice('Exam created.')
      }
      setForm({
        course_id: '',
        title: '',
        exam_type: 'final',
        scheduled_date: today,
        start_time: '',
        end_time: '',
        duration_minutes: 120,
        venue: '',
        instructions: '',
        is_published: false,
      })
      setEditingId(null)
      const eResp = await api.get<ExamSession[]>('/exams/timetable')
      setExams(Array.isArray(eResp.data) ? eResp.data : [])
    } catch (requestError) {
      setError(errorMessage(requestError, 'Exam could not be saved.'))
    } finally {
      setBusyId(null)
    }
  }

  async function editExam(exam: ExamSession) {
    setEditingId(exam.id)
    setForm({
      course_id: String(exam.course_id),
      title: exam.title,
      exam_type: exam.exam_type,
      scheduled_date: exam.scheduled_date,
      start_time: exam.start_time,
      end_time: exam.end_time,
      duration_minutes: exam.duration_minutes,
      venue: exam.venue ?? '',
      instructions: exam.instructions ?? '',
      is_published: exam.is_published,
    })
  }

  async function deleteExam(id: number) {
    if (!window.confirm('Delete this exam session?')) return
    setBusyId(id)
    setError('')
    try {
      await api.delete(`/exams/${id}`)
      setNotice('Exam deleted.')
      const eResp = await api.get<ExamSession[]>('/exams/timetable')
      setExams(Array.isArray(eResp.data) ? eResp.data : [])
    } catch (requestError) {
      setError(errorMessage(requestError, 'Exam could not be deleted.'))
    } finally {
      setBusyId(null)
    }
  }

  async function togglePublish(id: number, published: boolean) {
    setBusyId(id)
    setError('')
    try {
      await api.put(`/exams/${id}`, { is_published: !published })
      setNotice(`Exam ${!published ? 'published' : 'unpublished'}.`)
      const eResp = await api.get<ExamSession[]>('/exams/timetable')
      setExams(Array.isArray(eResp.data) ? eResp.data : [])
    } catch (requestError) {
      setError(errorMessage(requestError, 'Publish status could not be updated.'))
    } finally {
      setBusyId(null)
    }
  }

  if (loading) return <div className="p-6 text-slate-500">Loading timetable…</div>

  const examTypeLabel = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

  return (
    <section className="space-y-5 rounded-xl border p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold text-navy-900 dark:text-white">
          {role === 'student' ? 'My Exam Timetable' : 'Exam & Timetable Management'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {role === 'student'
            ? 'View your published exam sessions for enrolled courses.'
            : 'Create and manage exam sessions for your assigned courses.'}
        </p>
      </div>
      {error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}

      {role !== 'student' && (
        <>
          <form onSubmit={saveExam} className="grid gap-3 sm:grid-cols-4 items-end">
            <div className="col-span-4 sm:col-span-2">
              <label className="flex flex-col gap-1 text-sm font-medium block">Course</label>
              <select
                className="rounded border px-3 py-2"
                value={form.course_id}
                onChange={(e) => setForm({ ...form, course_id: e.target.value })}
              >
                <option value="">Select a course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-4 sm:col-span-2">
              <label className="flex flex-col gap-1 text-sm font-medium block">Title</label>
              <input
                className="rounded border px-3 py-2"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Final Examination"
                required
              />
            </div>
            <div className="sm:col-span-1">
              <label className="flex flex-col gap-1 text-sm font-medium block">Type</label>
              <select
                className="rounded border px-3 py-2"
                value={form.exam_type}
                onChange={(e) => setForm({ ...form, exam_type: e.target.value })}
              >
                <option value="final">Final</option>
                <option value="midterm">Midterm</option>
                <option value="quiz">Quiz</option>
                <option value="practical">Practical</option>
              </select>
            </div>
            <div className="sm:col-span-1">
              <label className="flex flex-col gap-1 text-sm font-medium block">Date</label>
              <input
                className="rounded border px-3 py-2"
                type="date"
                value={form.scheduled_date}
                onChange={(e) => setForm({ ...form, scheduled_date: e.target.value })}
                min={today}
                required
              />
            </div>
            <div className="sm:col-span-1">
              <label className="flex flex-col gap-1 text-sm font-medium block">Start</label>
              <input
                className="rounded border px-3 py-2"
                type="time"
                value={form.start_time}
                onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                required
              />
            </div>
            <div className="sm:col-span-1">
              <label className="flex flex-col gap-1 text-sm font-medium block">End</label>
              <input
                className="rounded border px-3 py-2"
                type="time"
                value={form.end_time}
                onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                required
              />
            </div>
            <div className="sm:col-span-1">
              <label className="flex flex-col gap-1 text-sm font-medium block">Duration (min)</label>
              <input
                className="rounded border px-3 py-2"
                type="number"
                value={form.duration_minutes}
                onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) || 120 })}
                min="15"
                required
              />
            </div>
            <div className="col-span-4 sm:col-span-1">
              <label className="flex flex-col gap-1 text-sm font-medium block">Venue</label>
              <input
                className="rounded border px-3 py-2"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="Hall / Room"
              />
            </div>
            <div className="col-span-4 sm:col-span-2">
              <label className="flex flex-col gap-1 text-sm font-medium block">Instructions</label>
              <textarea
                className="rounded border px-3 py-2"
                value={form.instructions}
                onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                rows={2}
                placeholder="Special instructions for students"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="flex items-center gap-2 text-sm font-medium block">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                />
                Publish to students
              </label>
            </div>
            <div className="col-span-5 sm:col-span-1">
              <button
                type="submit"
                className="rounded bg-primary-600 px-4 py-2 text-white disabled:opacity-50 w-full"
                disabled={busyId === -1 || !form.course_id || !form.title || !form.scheduled_date || !form.start_time || !form.end_time}
              >
                {busyId === -1 ? (editingId ? 'Update exam' : 'Create exam') : 'Saving…'}
              </button>
            </div>
            {editingId && (
              <div className="col-span-5 sm:col-span-1">
                <button
                  type="button"
                  className="rounded border px-4 py-2 text-slate-700 w-full"
                  onClick={() => { setEditingId(null); setForm({ course_id: '', title: '', exam_type: 'final', scheduled_date: today, start_time: '', end_time: '', duration_minutes: 120, venue: '', instructions: '', is_published: false }) }}
                >
                  Cancel
                </button>
              </div>
            )}
          </form>
        </>
      )}

      <div className="rounded border overflow-hidden max-h-[500px] overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50/50 dark:bg-slate-800/50">
            <tr>
              <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Date</th>
              <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Time</th>
              <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Course</th>
              <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Exam</th>
              <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Venue</th>
              <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Status</th>
              {role !== 'student' ? <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-right text-slate-600 dark:text-slate-300 font-medium">Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {myExams.length === 0 ? (
              <tr>
                <td colSpan={role !== 'student' ? 7 : 6} className="p-4 text-center text-slate-500 dark:text-slate-400">
                  {role === 'student' ? 'No published exams for your enrolled courses.' : 'No exam sessions created yet.'}
                </td>
              </tr>
            ) : myExams.map((exam) => {
              const course = courses.find((c) => c.id === exam.course_id)
              return (
                <tr key={exam.id} className="border-b border-slate-100/50 dark:border-slate-700/20">
                  <td className="p-2 font-medium text-navy-900 dark:text-white">{exam.scheduled_date}</td>
                  <td className="p-2 text-slate-500 dark:text-slate-400">{exam.start_time} — {exam.end_time}</td>
                  <td className="p-2 text-navy-900 dark:text-white">{course?.code || exam.course_id} — {course?.name || ''}</td>
                  <td className="p-2 capitalize text-slate-600 dark:text-slate-400">{examTypeLabel(exam.exam_type)}</td>
                  <td className="p-2 text-slate-500 dark:text-slate-400">{exam.venue || '—'}</td>
                  <td className="p-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                      exam.is_published
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-900/30'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300 border border-amber-200/50 dark:border-amber-900/30'
                    }`}>
                      {exam.is_published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  {role !== 'student' ? (
                    <td className="p-2 text-right">
                      {editingId === exam.id ? (
                        <button
                          className="rounded bg-green-600 px-3 py-1 text-xs text-white disabled:opacity-50"
                          onClick={() => void saveExam(new Event('submit') as unknown as FormEvent<HTMLFormElement>)}
                          disabled={busyId === exam.id}
                        >
                          Save
                        </button>
                      ) : (
                        <button
                          className="rounded border border-primary-200 bg-white px-3 py-1 text-xs text-primary-700 hover:bg-primary-50 dark:border-primary-500/30 dark:bg-slate-800 dark:text-primary-300 transition"
                          onClick={() => void editExam(exam)}
                          disabled={busyId === exam.id}
                        >
                          Edit
                        </button>
                      )}
                      <button
                        className="ml-1 rounded border border-primary-200 bg-white px-3 py-1 text-xs text-primary-700 hover:bg-primary-50 dark:border-primary-500/30 dark:bg-slate-800 dark:text-primary-300 transition"
                        onClick={() => void togglePublish(exam.id, exam.is_published)}
                        disabled={busyId === exam.id}
                      >
                        {exam.is_published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        className="ml-1 rounded border border-red-200 bg-white px-3 py-1 text-xs text-red-700 hover:bg-red-50 dark:border-red-900/30 dark:bg-slate-800 dark:text-red-300 transition"
                        onClick={() => void deleteExam(exam.id)}
                        disabled={busyId === exam.id}
                      >
                        Delete
                      </button>
                    </td>
                  ) : null}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
