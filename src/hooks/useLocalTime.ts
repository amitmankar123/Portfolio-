import { useEffect, useState } from 'react'

/** Live clock for a given IANA time zone, e.g. "Asia/Kolkata". */
export function useLocalTime(timeZone: string, withSeconds = false) {
  const format = () =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: withSeconds ? '2-digit' : undefined,
      hour12: false,
    }).format(new Date())

  const [time, setTime] = useState(format)

  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 1000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeZone, withSeconds])

  return time
}

/** e.g. "GMT+5:30" */
export function timeZoneOffsetLabel(timeZone: string) {
  const part = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'shortOffset' })
    .formatToParts(new Date())
    .find((p) => p.type === 'timeZoneName')
  return part?.value ?? ''
}
