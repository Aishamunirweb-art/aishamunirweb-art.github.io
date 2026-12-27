import { useEffect, useRef, useState } from 'react'
import { canHelpWith, contactHeading, contactStatus, links } from '../../data/content.js'
import Icon from '../ui/Icon.jsx'
import Reveal from '../ui/Reveal.jsx'
import SpellWord from '../ui/SpellWord.jsx'

const field =
  'field mt-1.5 block w-full rounded-xl border border-mute/60 bg-night px-4 py-3 text-[17px] text-white'

const social = [
  ['GitHub', links.github, 'github'],
  ['LinkedIn', links.linkedin, 'linkedin'],
  ['X', links.x, 'x'],
  ['Download CV', links.cv, 'download'],
]

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Purane browser ke liye doosra tareeqa
    const box = document.createElement('textarea')
    box.value = text
    box.style.cssText = 'position:fixed;opacity:0'
    document.body.append(box)
    box.select()
    const ok = document.execCommand('copy')
    box.remove()
    return ok
  }
}

function CopyEmail() {
  const [state, setState] = useState('idle')
  const timer = useRef(0)
  const button = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    const ok = await copyText(links.email)
    button.current?.focus({ preventScroll: true })
    setState(ok ? 'copied' : 'failed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 2200)
  }
  const label = { idle: 'Copy email', copied: 'Copied', failed: 'Copy failed' }[state]

  return (
    <button
      ref={button}
      type="button"
      onClick={copy}
      className={`btn inline-flex min-h-11 min-w-[142px] cursor-pointer items-center justify-center gap-2 rounded-full border px-4 text-base font-semibold ${state === 'copied' ? 'border-[#4ade80] text-[#86efac]' : 'border-edge bg-raised hover:border-sky'}`}
    >
      <Icon name={state === 'copied' ? 'check' : 'copy'} className="size-[18px]" />
      <span aria-live="polite">{label}</span>
    </button>
  )
}

function InfoCard({ icon, label, children, action, basis = 'basis-[210px]' }) {
  return (
    <div className="glow flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl p-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sky/12 text-sky">
        <Icon name={icon} />
      </span>
      <div className={`min-w-0 flex-1 ${basis}`}>
        <p className="text-base leading-snug font-semibold text-sky">{label}</p>
        <p className="leading-snug font-semibold">{children}</p>
      </div>
      {action}
    </div>
  )
}

const buttonLook = {
  idle: ['Send message', 'send', 'bg-coral text-night hover:bg-white'],
  sending: ['Sending…', null, 'bg-coral/85 text-night cursor-progress'],
  sent: ['Message sent', 'check', 'bg-[#4ade80] text-night'],
  failed: ['Not sent. Try again', 'alert', 'bg-night text-coral border-2 border-coral hover:bg-raised'],
}

function MessageForm() {
  const [status, setStatus] = useState('idle')

  const send = async (e) => {
    e.preventDefault()
    if (status === 'sending') return
    const form = e.currentTarget
    setStatus('sending')
    try {
      const reply = await fetch(links.form, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout?.(20000),
      })
      if (!reply.ok) throw new Error(reply.status)
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }
  // Dobara likhna shuru karein to button wapas "Send message" ho jata hai
  const typing = () => (status === 'sent' || status === 'failed') && setStatus('idle')
  const [label, icon, look] = buttonLook[status]

  return (
    <form onSubmit={send} onInput={typing} aria-busy={status === 'sending'} className="glow flex h-full flex-col rounded-3xl p-5 sm:p-8">
      <h3 className="h-card">Send me a message</h3>
      <input type="hidden" name="_subject" value="New message from portfolio website" />
      <input type="text" name="_gotcha" tabIndex="-1" autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="font-semibold">Your name
          <input name="name" required autoComplete="name" className={field} />
        </label>
        <label className="font-semibold">Your email
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
      </div>
      <label className="mt-4 block font-semibold">Subject (optional)
        <input name="subject" className={field} />
      </label>
      <label className="mt-4 flex flex-1 flex-col font-semibold">Message
        <textarea name="message" rows="5" required className={`${field} flex-1`} />
      </label>
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
      <button type="submit" aria-disabled={status === 'sending'} className={`btn inline-flex min-h-12 min-w-[196px] cursor-pointer items-center justify-center gap-2.5 rounded-full px-7 font-bold ${look}`}>
        {icon ? <Icon name={icon} /> : <span aria-hidden="true" className="spin size-5 rounded-full border-[3px] border-night/30 border-t-night" />}
        {label}
      </button>
      <p role="status" className="flex-1 basis-[200px] text-base leading-snug empty:hidden">
        {status === 'sent' && 'Message sent. Thank you, I will reply by email.'}
        {status === 'failed' && `The message was not sent. Please email me at ${links.email}.`}
      </p>
      </div>
    </form>
  )
}

export default function Contact() {
  return (
    <section id="contact" className="mx-auto grid max-w-[1180px] items-stretch gap-10 overflow-x-clip px-5 sm:px-6 lg:grid-cols-2 lg:gap-12">
      <Reveal from="left" className="flex flex-col justify-between gap-7">
        <div>
          <p className="inline-flex items-center gap-3 rounded-full border border-[#4ade80]/40 bg-[#4ade80]/10 py-2 pr-4 pl-3.5 max-sm:gap-2.5 max-sm:pr-3 max-sm:pl-3 max-sm:tracking-tight text-base leading-snug font-semibold text-[#bbf7d0]">
            <span aria-hidden="true" className="live-dot shrink-0" />
            {contactStatus}
          </p>
          <p className="mt-5"><SpellWord spellings={['shukria', 'shukrya', 'shukriya']} className="spell-big" /></p>
          <h2 className="h-feature mt-1 max-w-[13em]">{contactHeading}</h2>
        </div>
        <div className="flex flex-col gap-3">
          <InfoCard icon="mail" label="Email" action={<CopyEmail />}>
            <a href={`mailto:${links.email}`} className="inline-block py-1 break-all underline underline-offset-4 hover:text-coral">{links.email}</a>
          </InfoCard>
          <InfoCard icon="pin" label="Location" basis="basis-[120px]">{links.location}</InfoCard>
        </div>
        <div>
          <h3 className="h-small">What I can help with</h3>
          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3.5 rounded-2xl border border-violet/40 bg-violet/12 px-3.5 py-3.5 sm:grid-cols-[auto_auto_auto] sm:justify-between">
            {canHelpWith.map(({ group, icon, items }) => (
              <div key={group} className="last:max-sm:col-span-2">
                <h4 className="flex items-center gap-2 text-base leading-snug font-semibold text-[#d2c2ff]">
                  <Icon name={icon} className="size-4" />
                  {group}
                </h4>
                <ul className="mt-1.5 flex flex-col gap-1 text-base leading-[1.45]">
                  {items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {social.map(([label, href, icon]) => (
            <a key={label} href={href} download={icon === 'download'} className="btn inline-flex min-h-12 items-center gap-2.5 rounded-full border border-edge bg-panel px-5 font-semibold hover:border-sky">
              {/* X ka icon hi us ka naam hai, is liye naam dobara nahi dikhate */}
              <Icon name={icon} className="size-[18px]" />
              <span className={icon === 'x' ? 'sr-only' : ''}>{label}</span>
            </a>
          ))}
        </div>
      </Reveal>
      <Reveal from="right" delay={80}>
        <MessageForm />
      </Reveal>
    </section>
  )
}
