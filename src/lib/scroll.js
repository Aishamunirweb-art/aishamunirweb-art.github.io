// Scroll ka sara kaam aik hi jagah: har frame mein zyada se zyada aik dafa.
const jobs = new Set()
let frame = 0

function run() {
  frame = 0
  for (const job of jobs) job()
}
function queue() {
  if (!frame) frame = requestAnimationFrame(run)
}

export function onScroll(job) {
  if (!jobs.size) {
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
  }
  jobs.add(job)
  queue()
  return () => {
    jobs.delete(job)
    if (jobs.size) return
    removeEventListener('scroll', queue)
    removeEventListener('resize', queue)
  }
}

export const clamp = (v) => Math.min(1, Math.max(0, v))
export const lessMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
