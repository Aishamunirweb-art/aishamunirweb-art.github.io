// Koi bhi card ya reel yahan se project ka popup kholti hai
const listeners = new Set()

export const openProject = (id, image) => listeners.forEach((fn) => fn({ id, image }))
export const closedProject = () => listeners.forEach((fn) => fn({ id: null }))
export function onProject(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
