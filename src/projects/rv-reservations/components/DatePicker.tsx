// src/projects/rv-reservations/components/DatePicker.tsx — Date range picker

import { useState, useMemo } from 'react'

interface DatePickerProps {
  value: { checkIn: string; checkOut: string }
  onChange: (dates: { checkIn: string; checkOut: string }) => void
  minDate?: string
}

export function DatePicker({ value, onChange, minDate = new Date().toISOString().split('T')[0] }: DatePickerProps) {
  const [focused, setFocused] = useState<'checkIn' | 'checkOut' | null>(null)

  const daysInMonth = useMemo(() => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    const days: number[] = []
    const firstDay = new Date(year, month, 1).getDay()
    const totalDays = new Date(year, month + 1, 0).getDate()
    for (let i = 1; i <= totalDays; i++) days.push(i)
    return { days, firstDay, totalDays, month: now.toLocaleString('default', { month: 'long' }), year }
  }, [])

  const formatDate = (d: string) => {
    if (!d) return ''
    const date = new Date(d)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const handleDateSelect = (field: 'checkIn' | 'checkOut', dateStr: string) => {
    if (field === 'checkOut' && value.checkIn && dateStr <= value.checkIn) return
    onChange({ ...value, [field]: dateStr })
    if (field === 'checkIn') setFocused('checkOut')
    else setFocused(null)
  }

  return (
    <div className="rvr-date-picker">
      <div className="rvr-date-picker__fields">
        <div className="rvr-date-field">
          <label>Check In</label>
          <input
            type="date"
            value={value.checkIn}
            min={minDate}
            onChange={(e) => handleDateSelect('checkIn', e.target.value)}
            onFocus={() => setFocused('checkIn')}
          />
          {value.checkIn && <span className="rvr-date-preview">{formatDate(value.checkIn)}</span>}
        </div>
        <div className="rvr-date-field">
          <label>Check Out</label>
          <input
            type="date"
            value={value.checkOut}
            min={value.checkIn || minDate}
            onChange={(e) => handleDateSelect('checkOut', e.target.value)}
            onFocus={() => setFocused('checkOut')}
          />
          {value.checkOut && <span className="rvr-date-preview">{formatDate(value.checkOut)}</span>}
        </div>
      </div>

      {value.checkIn && value.checkOut && (
        <div className="rvr-date-nights">
          {Math.ceil((new Date(value.checkOut).getTime() - new Date(value.checkIn).getTime()) / 86400000)} nights
        </div>
      )}
    </div>
  )
}
