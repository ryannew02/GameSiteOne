// src/projects/rv-reservations/components/AdminDispatchOps.tsx — Daily dispatch & turnaround prep checklists

import { useEffect, useState } from 'react'
import type { DispatchEntry, MaintenanceTask } from '../typesBooking.ts'
import { getApiClient } from '../services/apiFactory.ts'

const DRIVERS = ['Unassigned', 'Driver Mike', 'Driver Carlos', 'Owner James', 'Ops Team A']

export function AdminDispatchOps() {
  const [view, setView] = useState<'dispatch' | 'maintenance'>('dispatch')
  const [dispatch, setDispatch] = useState<DispatchEntry[]>([])
  const [tasks, setTasks] = useState<MaintenanceTask[]>([])
  const [driversByEntry, setDriversByEntry] = useState<Record<string, string>>({})

  useEffect(() => {
    let active = true
    const api = getApiClient()
    void Promise.all([api.getDispatchSchedule(), api.listMaintenanceTasks()]).then(([d, t]) => {
      if (!active) return
      setDispatch(d.sort((a, b) => a.date.localeCompare(b.date)))
      setTasks(t)
    })
    return () => { active = false }
  }, [])

  const handleToggleTask = async (taskId: string) => {
    const updated = await getApiClient().toggleMaintenanceTask(taskId)
    setTasks(updated)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" className={view === 'dispatch' ? 'rvr-btn-teal' : 'rvr-btn rvr-btn--ghost rvr-btn--sm'} onClick={() => setView('dispatch')}>
          Daily Dispatch ({dispatch.length})
        </button>
        <button type="button" className={view === 'maintenance' ? 'rvr-btn-teal' : 'rvr-btn rvr-btn--ghost rvr-btn--sm'} onClick={() => setView('maintenance')}>
          Turnaround &amp; Maintenance ({tasks.filter((t) => !t.completed).length} open)
        </button>
      </div>

      {view === 'dispatch' ? (
        <div className="rvr-gantt-wrap">
          <table className="rvr-ops-table">
            <thead>
              <tr><th>Date</th><th>Type</th><th>Unit</th><th>Destination</th><th>Window</th><th>Assigned Driver</th></tr>
            </thead>
            <tbody>
              {dispatch.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.date}</td>
                  <td><span className="rvr-tow-badge">{entry.type}</span></td>
                  <td><strong>{entry.unitNickname}</strong></td>
                  <td>{entry.destination}</td>
                  <td>{entry.timeWindow}</td>
                  <td>
                    <select
                      aria-label={`Driver for ${entry.unitNickname}`}
                      value={driversByEntry[entry.id] ?? entry.assignedDriver}
                      onChange={(e) => setDriversByEntry((prev) => ({ ...prev, [entry.id]: e.target.value }))}
                    >
                      {DRIVERS.map((drv) => <option key={drv} value={drv}>{drv}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {tasks.map((task) => (
            <label
              key={task.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                padding: '8px 10px',
                borderBottom: '1px solid #f1f5f9',
                textDecoration: task.completed ? 'line-through' : 'none',
                color: task.completed ? 'var(--rvr-muted)' : 'inherit',
              }}
            >
              <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input type="checkbox" checked={task.completed} onChange={() => void handleToggleTask(task.id)} />
                <strong>{task.unitId}</strong> — {task.title}
              </span>
              <span className="rvr-tow-badge">{task.category} · {task.assignedTo}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}
