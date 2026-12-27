import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { category, DAYS, dayName, compile, generateHtml, printTree } from '../../schedlang/compiler.ts'
import { examples } from '../../schedlang/examples.js'
import Reveal from '../ui/Reveal.jsx'

const SOURCE = 'https://github.com/Aishamunirweb-art/Academic-Portfolio/tree/main/projects/SchedLang'
const LINE = 24 // editor mein aik line ki oonchai (px)
const PAD = 12
const pill = 'btn min-h-11 cursor-pointer rounded-full border px-4 text-base font-semibold'
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const wide = () => matchMedia('(min-width: 1024px)').matches

/* ---------- Editor ---------- */
// Sirf rangon ke liye. Asal tokens compiler.ts banata hai.
const PARTS = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("[^"\n]*"?)|(\b\d+:\d+)|(\b\d+\b)|\b(teacher|room|section|course|schedule|max|capacity|size|credit|in)\b|\b(mon|tue|wed|thu|fri|sat)\b/g
const COLORS = ['text-mute italic', 'text-[#8fe3c4]', 'text-[#f5c86b]', 'text-[#f5c86b]', 'text-violet font-semibold', 'text-sky font-semibold']

function highlight(code) {
  const out = []
  let end = 0
  for (const m of code.matchAll(PARTS)) {
    if (m.index > end) out.push(code.slice(end, m.index))
    out.push(<span key={m.index} className={COLORS[m.slice(1).findIndex((x) => x !== undefined)]}>{m[0]}</span>)
    end = m.index + m[0].length
  }
  out.push(code.slice(end))
  return out
}

function Editor({ code, onChange, marks, area, scroller }) {
  const lines = code.split('\n').length
  const colored = useMemo(() => highlight(code), [code])
  return (
    <div ref={scroller} className="sl-editor relative h-[430px] overflow-auto rounded-2xl border border-edge bg-night/80 font-mono text-[16px] lg:h-[492px] lg:text-base" style={{ lineHeight: `${LINE}px` }}>
      <div className="relative flex min-h-full w-max min-w-full" style={{ paddingBlock: PAD }}>
        {[...marks].map(([line, kind]) => (
          <span key={line} aria-hidden="true" className={`absolute inset-x-0 border-l-4 ${kind === 'error' ? 'border-coral bg-coral/20' : 'border-[#f5c86b] bg-[#f5c86b]/15'}`} style={{ top: PAD + (line - 1) * LINE, height: LINE }} />
        ))}
        <div aria-hidden="true" className="sticky left-0 z-10 w-12 shrink-0 bg-[#0c1224] text-right text-mute select-none">
          {Array.from({ length: lines }, (_, i) => (
            <div key={i} className={`pr-3 ${marks.get(i + 1) === 'error' ? 'bg-coral font-bold text-night' : marks.has(i + 1) ? 'bg-[#f5c86b] font-bold text-night' : ''}`}>{i + 1}</div>
          ))}
        </div>
        <div className="relative grow">
          <pre aria-hidden="true" className="pr-6 pl-3 whitespace-pre">{colored}{'\n'}</pre>
          <textarea
            ref={area}
            value={code}
            onChange={(e) => onChange(e.target.value)}
            aria-label="SchedLang code"
            wrap="off"
            spellCheck="false"
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            className="absolute inset-0 block h-full w-full resize-none overflow-hidden bg-transparent pr-6 pl-3 whitespace-pre text-transparent caret-white outline-none"
          />
        </div>
      </div>
    </div>
  )
}

/* ---------- Messages ---------- */
function Messages({ result, onJump }) {
  const all = [...result.errors, ...result.warnings]
  if (all.length === 0) return <p className="rounded-xl bg-raised px-4 py-3">No errors or warnings.</p>
  return (
    <ul className="flex flex-col gap-2">
      {all.slice(0, 50).map((m, i) => (
        <li key={i}>
          <button type="button" onClick={() => onJump(m.line)} className={`w-full cursor-pointer rounded-xl border-l-4 bg-raised px-4 py-2.5 text-left leading-snug hover:bg-edge ${m.isWarning ? 'border-[#f5c86b]' : 'border-coral'}`}>
            <span className={`block text-[15px] font-semibold ${m.isWarning ? 'text-[#f5c86b]' : 'text-coral'}`}>{m.phase} {m.isWarning ? 'warning' : 'error'}, line {m.line}</span>
            <span className="[overflow-wrap:anywhere]">{m.message}</span>
          </button>
        </li>
      ))}
      {all.length > 50 && <li className="px-4 text-mute">and {all.length - 50} more</li>}
    </ul>
  )
}

/* ---------- Timetable ---------- */
const TINTS = ['#8fb4ff', '#b79cff', '#8fe3c4', '#f5c86b', '#7fd3f0', '#f0a6d8']
const HOUR = 46

// Aik hi waqt ki classes saath saath
function lanes(classes) {
  const placed = []
  let group = [], ends = []
  const close = () => {
    group.forEach((g) => { g.count = ends.length })
    group = []
    ends = []
  }
  for (const c of classes) {
    if (ends.every((e) => e <= c.start)) close()
    let lane = ends.findIndex((e) => e <= c.start)
    if (lane < 0) lane = ends.length
    ends[lane] = c.end
    const item = { c, lane, count: 1 }
    placed.push(item)
    group.push(item)
  }
  close()
  return placed
}
const more = (c) => `${dayName(c.day)} ${c.startText} to ${c.endText}, section ${c.section}, ${c.teacherName}`
const Extra = ({ c }) => <span className="sr-only">, {more(c)}. Go to line {c.line}</span>

function Timetable({ result, onJump }) {
  const [picked, setPicked] = useState('All')
  const sections = result.symbols.filter((s) => s.kind === 'section').map((s) => s.name)
  const section = sections.includes(picked) ? picked : 'All'
  const classes = result.classes.filter((c) => section === 'All' || c.section === section).sort((a, b) => a.start - b.start)
  const days = DAYS.slice(0, classes.some((c) => c.day === 'sat') ? 6 : 5)
  const from = Math.min(8, ...classes.map((c) => Math.floor(c.start / 60)))
  const to = Math.max(14, ...classes.map((c) => Math.ceil(c.end / 60)))
  const courses = [...new Set(result.classes.map((c) => c.course))]
  const tint = (c) => TINTS[courses.indexOf(c.course) % TINTS.length]

  return (
    <div className="flex h-full flex-col">
      {sections.length > 1 && (
        <div role="group" aria-label="Section" className="mb-3 flex flex-wrap gap-2">
          {['All', ...sections].map((name) => (
            <button key={name} type="button" aria-pressed={section === name} onClick={() => setPicked(name)} className={`${pill} ${section === name ? 'border-sky bg-sky text-night' : 'border-edge bg-raised hover:border-sky'}`}>
              {name === 'All' ? 'All sections' : name}
            </button>
          ))}
        </div>
      )}
      {classes.length === 0 && <p className="mb-3 rounded-xl bg-raised px-4 py-3">No classes to show yet. Fix the errors or add a schedule block.</p>}

      {/* Bari screen: hafte ka grid */}
      <div className="hidden overflow-hidden rounded-2xl border border-edge bg-night/60 p-3 sm:block">
        <div className="grid" style={{ gridTemplateColumns: `44px repeat(${days.length}, minmax(0, 1fr))` }}>
          <span />
          {days.map((d) => <strong key={d} className="pb-2 text-center text-base">{dayName(d).slice(0, 3)}</strong>)}
          <div aria-hidden="true" className="relative text-[14px] text-mute" style={{ height: (to - from) * HOUR + 10 }}>
            {Array.from({ length: to - from + 1 }, (_, i) => <span key={i} className="absolute left-0 leading-none" style={{ top: Math.max(0, i * HOUR - 6) }}>{String(from + i).padStart(2, '0')}:00</span>)}
          </div>
          {days.map((d) => {
            const placed = lanes(classes.filter((c) => c.day === d))
            return (
              <div key={d} className="relative border-l border-edge" style={{ height: (to - from) * HOUR, backgroundImage: `repeating-linear-gradient(to bottom, var(--color-edge) 0 1px, transparent 1px ${HOUR}px)` }}>
                {placed.map(({ c, lane, count }) => (
                  <button
                    key={`${c.line}-${lane}-${c.start}`}
                    type="button"
                    onClick={() => onJump(c.line)}
                    title={more(c)}
                    className={`sl-class @container absolute cursor-pointer overflow-hidden rounded-lg py-1 pr-0.5 pl-1 text-left text-[14px] leading-[1.25] hover:brightness-125 ${c.hasClash ? 'outline-2 -outline-offset-2 outline-coral' : ''}`}
                    style={{ top: (c.start / 60 - from) * HOUR + 1, height: ((c.end - c.start) / 60) * HOUR - 2, left: `calc(${(lane / count) * 100}% + 2px)`, width: `calc(${100 / count}% - 4px)`, '--tint': c.hasClash ? 'var(--color-coral)' : tint(c) }}
                  >
                    <strong className="block text-[15px]">{c.course}</strong>
                    <span className="block">{c.room}</span>
                    {c.hasClash ? <strong className="block text-coral"><span className="@max-[34px]:hidden">Clash</span><span aria-hidden="true" className="hidden @max-[34px]:inline">!</span></strong> : <span className="block text-mute">{c.section}</span>}
                    <Extra c={c} />
                  </button>
                ))}
              </div>
            )
          })}
        </div>
      </div>

      {/* Phone: din ke hisaab se list */}
      <div className="flex flex-col gap-4 sm:hidden">
        {days.filter((d) => classes.some((c) => c.day === d)).map((d) => (
          <div key={d}>
            <h3 className="h-small mb-1.5">{dayName(d)}</h3>
            <ul className="flex flex-col gap-2">
              {classes.filter((c) => c.day === d).map((c) => (
                <li key={`${c.line}-${c.section}-${c.start}`}>
                  <button type="button" onClick={() => onJump(c.line)} className={`sl-class flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left leading-snug ${c.hasClash ? 'outline-2 -outline-offset-2 outline-coral' : ''}`} style={{ '--tint': c.hasClash ? 'var(--color-coral)' : tint(c) }}>
                    <span className="shrink-0 text-base tabular-nums">{c.startText}<br />{c.endText}</span>
                    <span className="min-w-0 flex-1"><strong className="block">{c.course}, {c.room}</strong><span className="block text-base text-mute">{c.section}, {c.teacherName}</span></span>
                    {c.hasClash && <strong className="text-coral">Clash</strong>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Pipeline ---------- */
const CHIP = { Keyword: 'text-violet', Day: 'text-sky', String: 'text-[#8fe3c4]', Number: 'text-[#f5c86b]', Time: 'text-[#f5c86b]', Symbol: 'text-mute', Identifier: 'text-white', EOF: 'text-mute' }
const box = 'max-h-[380px] overflow-auto rounded-2xl border border-edge bg-night/70 p-4'

function Tokens({ tokens }) {
  const rows = Map.groupBy ? [...Map.groupBy(tokens, (t) => t.line)] : [...tokens.reduce((m, t) => m.set(t.line, [...(m.get(t.line) ?? []), t]), new Map())]
  return (
    <div className={box} tabIndex={0} role="region" aria-label="Tokens">
      <ol className="flex flex-col gap-2.5">
        {rows.slice(0, 200).map(([line, list]) => (
          <li key={line} className="flex gap-3">
            <span className="w-14 shrink-0 pt-1 text-[15px] text-mute">Line {line}</span>
            <span className="flex min-w-0 flex-wrap gap-1.5">
              {list.map((t) => (
                <span key={t.column} className="rounded-lg bg-raised px-2.5 py-1 leading-tight">
                  <span className={`block font-mono text-base [overflow-wrap:anywhere] ${CHIP[category(t.type)]}`}>{t.type === 'EOF' ? 'end' : t.type === 'String' ? `"${t.lexeme}"` : t.lexeme}</span>
                  <span className="block text-[14px] text-mute">{t.type}</span>
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

const RULES = [
  ['Names declared once and used correctly', /declared as a|is not declared|, not a |more than one schedule/],
  ['Times are real and in order', /not a real time|before it starts/],
  ['Rooms are big enough', /is too small for/],
  ['No room clash', /^room clash/],
  ['No teacher clash', /^teacher clash/],
  ['No section clash', /^section clash/],
]
function Table({ caption, head, rows }) {
  return (
    <div className="min-w-0 overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full text-left text-base leading-snug">
        <caption className="h-small pb-2 text-left">{caption}</caption>
        <thead><tr className="text-mute">{head.map((h) => <th key={h} className="border-b border-edge py-1.5 pr-3 font-medium">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((x, j) => <td key={j} className="border-b border-edge/60 py-1.5 pr-3 align-top">{x}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}
function Checks({ result }) {
  const semantic = result.errors.filter((e) => e.phase === 'Semantic')
  return (
    <div className={box} tabIndex={0} role="region" aria-label="Checks">
      <ul className="mb-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {RULES.map(([name, test]) => {
          const n = semantic.filter((e) => test.test(e.message)).length
          return <li key={name} className={`rounded-xl border-l-4 bg-raised px-3.5 py-2.5 leading-snug ${n ? 'border-coral' : 'border-[#8fe3c4]'}`}>{name}<strong className={`block ${n ? 'text-coral' : 'text-[#8fe3c4]'}`}>{n ? plural(n, 'error') : 'Passed'}</strong></li>
        })}
      </ul>
      <div className="grid gap-8 lg:grid-cols-2">
        <Table caption="Symbol table" head={['Name', 'Kind', 'Details', 'Line']} rows={result.symbols.map((s) => [s.name, s.kind, s.details, s.line])} />
        <Table caption="Teacher load" head={['Teacher', 'Classes', 'Hours', 'Limit', 'Status']} rows={result.loads.map((l) => [l.fullName, l.classes, l.hours, l.maxHours || '-', l.maxHours > 0 && l.hours > l.maxHours ? 'Over limit' : 'OK'])} />
      </div>
    </div>
  )
}

function Output({ result }) {
  const [raw, setRaw] = useState(false)
  const html = useMemo(() => (result.canExport ? generateHtml(result.classes, result.loads, 'Class Timetable') : ''), [result])
  if (!html) return <p className={box}>No HTML yet. Like the C# app, this phase only runs when there are no errors and at least one class.</p>
  const download = () => {
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
    Object.assign(document.createElement('a'), { href: url, download: 'timetable.html' }).click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const quiet = `${pill} border-edge bg-raised hover:border-sky`
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setRaw(!raw)} className={quiet}>{raw ? 'Show the page' : 'Show the HTML code'}</button>
        <button type="button" onClick={download} className={quiet}>Download timetable.html</button>
      </div>
      {raw ? <pre className={`${box} font-mono text-[15px] leading-relaxed`} tabIndex={0}>{html}</pre>
        : <iframe title="Generated HTML timetable" sandbox="" srcDoc={html} className="h-[380px] w-full rounded-2xl border border-edge bg-white" />}
    </div>
  )
}

function Pipeline({ result }) {
  const [open, setOpen] = useState(0)
  const count = (phase) => result.errors.filter((e) => e.phase === phase).length
  const stages = [
    ['Tokens', plural(result.tokens.length, 'token'), count('Lexical')],
    ['Syntax tree', plural(result.tree.length, 'declaration'), count('Syntax')],
    ['Checks', result.warnings.length ? plural(result.warnings.length, 'warning') : 'Names, times, clashes', count('Semantic')],
    ['Output', result.canExport ? 'HTML timetable ready' : 'Waiting for 0 errors', 0],
  ]
  return (
    <div className="mt-6">
      <h3 className="h-card">Inside the compiler</h3>
      <p className="mt-0.5 mb-4 text-mute">The four phases your code just went through. Select one to look inside.</p>
      <div role="group" aria-label="Compiler phases" className="relative mb-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-8">
        {stages.map(([name, info, errors], i) => (
          <button key={name} type="button" aria-pressed={open === i} onClick={() => setOpen(i)} className={`relative min-h-[76px] cursor-pointer rounded-2xl border px-3.5 py-3 text-left leading-snug transition-colors sm:px-4 ${open === i ? 'border-sky bg-raised' : 'border-edge bg-panel hover:border-sky'}`}>
            {i > 0 && <span aria-hidden="true" className="absolute top-1/2 -left-[33px] hidden h-0.5 w-8 bg-edge lg:block" />}
            <strong className="block">{name}</strong>
            <span className={`block text-base ${errors ? 'font-semibold text-coral' : 'text-mute'}`}>{errors ? plural(errors, 'error') : info}</span>
          </button>
        ))}
      </div>
      {open === 0 && <Tokens tokens={result.tokens} />}
      {open === 1 && <pre className={`${box} font-mono text-base leading-relaxed`} tabIndex={0} aria-label="Syntax tree">{printTree(result.tree)}</pre>}
      {open === 2 && <Checks result={result} />}
      {open === 3 && <Output result={result} />}
    </div>
  )
}

/* ---------- Poora section ---------- */
export default function Playground() {
  const [code, setCode] = useState(examples[0].code)
  const [tab, setTab] = useState('Code') // sirf choti screen par
  const area = useRef(null)
  const scroller = useRef(null)
  const later = useDeferredValue(code)
  const result = useMemo(() => compile(later), [later])
  const marks = useMemo(() => {
    const map = new Map(result.warnings.map((m) => [m.line, 'warning']))
    result.errors.forEach((m) => map.set(m.line, 'error'))
    return map
  }, [result])

  const bad = result.errors.length
  const issues = bad + result.warnings.length
  const status = bad
    ? `Compilation failed: ${plural(bad, 'error')}, ${plural(result.warnings.length, 'warning')}`
    : `Compiled successfully: ${plural(result.classes.length, 'class').replace('classs', 'classes')}, 0 errors, ${plural(result.warnings.length, 'warning')}`
  const [spoken, setSpoken] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setSpoken(status), 800)
    return () => clearTimeout(t)
  }, [status])

  const jump = (line) => {
    if (!wide()) flushSync(() => setTab('Code'))
    const lines = code.split('\n')
    const start = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0)
    area.current.focus({ preventScroll: true })
    area.current.setSelectionRange(start, start + (lines[line - 1]?.length ?? 0))
    scroller.current.scrollTo({ top: (line - 1) * LINE - scroller.current.clientHeight / 2 + LINE, left: 0 })
    if (!wide()) scroller.current.scrollIntoView({ block: 'center' })
  }
  const load = (e) => {
    setCode(e.code)
    // Clash wali line foran nazar aaye
    const line = compile(e.code).errors[0]?.line ?? 1
    scroller.current.scrollTo({ top: line > 1 ? (line - 1) * LINE - scroller.current.clientHeight / 2 : 0, left: 0 })
  }
  const pane = (name) => (tab === name ? '' : 'max-lg:hidden')

  return (
    <section id="playground" className="mx-auto max-w-[1180px] px-5 sm:px-6">
      <Reveal>
        <h2 className="h-section">SchedLang Live Playground</h2>
        <p className="mt-1 max-w-[44em] text-mute">
          A browser version of my C# compiler. Edit the code and the timetable updates as you type.{' '}
          <a href={SOURCE} className="font-semibold text-sky underline underline-offset-4 hover:text-white">See the C# code</a>
        </p>
      </Reveal>
      <div className="mt-6 rounded-3xl border border-edge bg-panel/90 p-3.5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div role="group" aria-label="Examples" className="flex flex-wrap gap-2">
            {examples.map((e) => (
              <button key={e.id} type="button" aria-pressed={code === e.code} onClick={() => load(e)} className={`${pill} max-sm:px-3.5 ${code === e.code ? 'border-coral bg-coral text-night' : 'border-edge bg-raised hover:border-sky'}`}>{e.name}</button>
            ))}
          </div>
          <p className={`font-semibold ${bad ? 'text-coral' : 'text-[#8fe3c4]'}`}>{status}</p>
          <p role="status" className="sr-only">{spoken}</p>
        </div>

        <div role="group" aria-label="View" className="mt-4 grid grid-cols-3 gap-1 rounded-full border border-edge bg-night/60 p-1 lg:hidden">
          {['Code', 'Timetable', 'Errors'].map((name) => (
            <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)} className={`min-h-11 cursor-pointer rounded-full text-base font-semibold max-[359px]:text-[15px] ${tab === name ? 'bg-sky text-night' : 'text-mute hover:text-white'}`}>
              {name}{name === 'Errors' && issues > 0 ? ` (${issues})` : ''}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-[5fr_6fr]">
          <div className={`min-w-0 ${pane('Code')}`}>
            <Editor code={code} onChange={setCode} marks={marks} area={area} scroller={scroller} />
          </div>
          <div className={`min-w-0 ${pane('Timetable')}`}><Timetable result={result} onJump={jump} /></div>
          <div className={`min-w-0 lg:col-span-2 ${pane('Errors')}`}><Messages result={result} onJump={jump} /></div>
        </div>
        <Pipeline result={result} />
      </div>
    </section>
  )
}
