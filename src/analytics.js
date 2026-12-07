export function initClarity() {
  const projectId = (import.meta.env.VITE_CLARITY_PROJECT_ID ?? 'zae8rwrfj9').trim()

  if (!import.meta.env.PROD || !projectId || window.clarity) return

  const load = () => {
    if (window.clarity) return

    window.clarity = (...args) => { (window.clarity.q ??= []).push(args) }
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.clarity.ms/tag/${encodeURIComponent(projectId)}`
    document.head.appendChild(script)
  }

  const schedule = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: 2000 })
    else window.setTimeout(load, 0)
  }

  if (document.readyState === 'complete') schedule()
  else window.addEventListener('load', schedule, { once: true })
}
