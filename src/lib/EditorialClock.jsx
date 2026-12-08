import { createContext, useContext, useEffect, useState } from 'react'

const EditorialTime = createContext(0)

export function EditorialClock({ initialTime, children }) {
  const [time, setTime] = useState(initialTime)
  useEffect(() => {
    const refresh = () => setTime(Date.now())
    refresh()
    const timer = window.setInterval(refresh, 30_000)
    window.addEventListener('focus', refresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [])
  return <EditorialTime.Provider value={time}>{children}</EditorialTime.Provider>
}

export const useEditorialTime = () => useContext(EditorialTime)
