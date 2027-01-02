// src/projects/rv-reservations/components/DatePicker.tsx — Local-timezone safe date range picker

import { formatLocalDate, getNightsBetween, getTodayLocalIso } from '../dateUtils.ts'

interface DatePickerProps {
  value: { checkIn: string; checkOut: string }
  onChange: (dates: { checkIn: string; checkOut: string }) => void
  minDate?: string
}

export function DatePicker({ value, onChange, minDate }: DatePickerProps) {
  const effectiveMin = minDate ?? getTodayLocalIso()
  const nights = value.checkIn && value.checkOut ? getNightsBetween(value.checkIn, value.checkOut) : 0

  const handleDateSelect = (field: 'checkIn' | 'checkOut', dateStr: string) => {
    if (field === 'checkIn') {
      // Clear checkOut if the new checkIn moves on or past it so negative nights cannot occur
      const nextCheckOut = value.checkOut && dateStr && dateStr >= value.checkOut ? '' : value.checkOut
      onChange({ checkIn: dateStr, checkOut: nextCheckOut })
      return
    }
    if (value.checkIn && dateStr && dateStr <= value.checkIn) {
      return
    }
    onChange({ ...value, checkOut: dateStr })
  }

  return (
    <div className="rvr-date-picker">
      <div className="rvr-date-picker__fields">
        <div className="rvr-date-field">
          <label htmlFor="rvr-checkin-date">Check In</label>
          <input
            id="rvr-checkin-date"
            type="date"
            value={value.checkIn}
            min={effectiveMin}
            onChange={(e) => handleDateSelect('checkIn', e.target.value)}
          />
          {value.checkIn && (
            <span className="rvr-date-preview">{formatLocalDate(value.checkIn)}</span>
          )}
        </div>
        <div className="rvr-date-field">
          <label htmlFor="rvr-checkout-date">Check Out</label>
          <input
            id="rvr-checkout-date"
            type="date"
            value={value.checkOut}
            min={value.checkIn || effectiveMin}
            onChange={(e) => handleDateSelect('checkOut', e.target.value)}
          />
          {value.checkOut && (
            <span className="rvr-date-preview">{formatLocalDate(value.checkOut)}</span>
          )}
        </div>
      </div>

      {value.checkIn && value.checkOut && nights > 0 && (
        <div className="rvr-date-nights">
          {nights} night{nights === 1 ? '' : 's'}
        </div>
      )}
    </div>
  )
}
