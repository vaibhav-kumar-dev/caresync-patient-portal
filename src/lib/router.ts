import { useEffect, useState } from 'react'

export type Route = '/' | '/book' | '/appointments' | '/vitals' | '/medications' | '/records' | '/messages'

const ROUTES: Route[] = ['/', '/book', '/appointments', '/vitals', '/medications', '/records', '/messages']

export function currentRoute(): Route {
  const path = window.location.hash.replace(/^#/, '') || '/'
  return (ROUTES as string[]).includes(path) ? (path as Route) : '/'
}

export function navigate(route: Route): void {
  window.location.hash = route
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(currentRoute)
  useEffect(() => {
    const onHash = () => {
      setRoute(currentRoute())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return route
}
