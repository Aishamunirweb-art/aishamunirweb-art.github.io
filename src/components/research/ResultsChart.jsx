import { useEffect, useRef, useState } from 'react'
import { research } from '../../data/content.js'
import useSeen from '../../hooks/useSeen.js'

const { gemini, xlmr } = research.chart
const pct = (v) => `${v.toFixed(1)}%`

// Wahi data, do size: choti screen par chart tang hai taake text bara dikhe
const wide = { box: '20 40 540 320', x1: 110, x2: 360, top: 40, step: 17, axis: [60, 305], ticks: [332, 353], value: 21, label: 18, gap: 18, dot: 9, stroke: 5, shift: [8, -1, 14] }
const narrow = { box: '0 12 304 254', x1: 66, x2: 180, top: 30, step: 12, axis: [22, 214], ticks: [237, 256], value: 15.5, label: 15.5, gap: 13, dot: 6.5, stroke: 3.5, shift: [5, -1, 13] }

// Sahi numbers: 400 aur 165 mein se kitne durust thay
const exact = {
  benchmark: { title: 'RUSAD', rows: [['Gemini', '90.75%', '363 of 400'], ['XLM-R', '83.00%', '332 of 400']] },
  fresh: { title: 'New comments', rows: [['Gemini', '80.00%', '132 of 165'], ['XLM-R', '81.21%', '134 of 165']] },
}

function Plot({ size, label, className, active, onPick }) {
  const { box, x1, x2, top, step, axis, ticks, value, gap, dot, stroke, shift } = size
  const y = (v) => top + (94 - v) * step // accuracy (76–94%) ko chart ki height mein badalta hai
  const line = (data, color) => (
    <g>
      <line x1={x1} y1={y(data.benchmark)} x2={x2} y2={y(data.fresh)} stroke={color} strokeWidth={stroke} strokeLinecap="round" pathLength="1" className="draw" />
      <circle className="dot-start" cx={x1} cy={y(data.benchmark)} r={dot} fill={color} stroke="#101830" strokeWidth="2" />
      <circle className="dot-end" cx={x2} cy={y(data.fresh)} r={dot} fill={color} stroke="#101830" strokeWidth="2" />
    </g>
  )
  return (
    <svg viewBox={box} role="group" aria-label={label} className={`mt-3 w-full ${className}`}>
      {[['benchmark', x1], ['fresh', x2]].map(([key, x]) => (
        <g
          key={key}
          role="button"
          tabIndex="0"
          aria-label={`Exact values, ${exact[key].title}: ${exact[key].rows.map((v) => v.join(', ')).join('; ')}`}
          className={`zone ${active === key ? 'zone-on' : ''}`}
          onPointerEnter={(e) => e.pointerType === 'mouse' && onPick(key)}
          onPointerLeave={(e) => e.pointerType === 'mouse' && onPick(null)}
          onClick={() => onPick(key)}
          onFocus={() => onPick(key)}
          onBlur={() => onPick(null)}
        >
          <rect x={x - (x2 - x1) / 2 + 2} y={axis[0] - 4} width={x2 - x1 - 4} height={ticks[1] - axis[0] + 10} rx="10" />
        </g>
      ))}
      <g aria-hidden="true" pointerEvents="none">
      <line x1={x1} y1={axis[0]} x2={x1} y2={axis[1]} stroke="#33426b" />
      <line x1={x2} y1={axis[0]} x2={x2} y2={axis[1]} stroke="#33426b" />
      {line(xlmr, '#8fb4ff')}
      {line(gemini, '#ff8a6b')}
      <g fill="#fff" fontSize={value} fontWeight="700">
        <text className="label-start" x={x1 - gap} y={y(gemini.benchmark) + shift[0]} textAnchor="end">{pct(gemini.benchmark)}</text>
        <text className="label-start" x={x1 - gap} y={y(xlmr.benchmark) + shift[0]} textAnchor="end">{pct(xlmr.benchmark)}</text>
        <text className="label-end" x={x2 + gap} y={y(xlmr.fresh) + shift[1]}>{pct(xlmr.fresh)} XLM-R</text>
        <text className="label-end" x={x2 + gap} y={y(gemini.fresh) + shift[2]}>{pct(gemini.fresh)} Gemini</text>
      </g>
      <g fill="#c6d0e8" fontSize={size.label} textAnchor="middle">
        <text x={x1} y={ticks[0]}>RUSAD</text>
        <text x={x1} y={ticks[1]}>400 reviews</text>
        <text x={x2} y={ticks[0]}>New comments</text>
        <text x={x2} y={ticks[1]}>165 comments</text>
      </g>
      </g>
    </svg>
  )
}

export default function ResultsChart() {
  const [ref, seen] = useSeen(0.4)
  const [active, setActive] = useState(null)
  const plot = useRef(null)
  const shown = active && exact[active]

  // Phone par chart se bahar tap karne se numbers band ho jate hain
  useEffect(() => {
    if (!active) return
    const outside = (e) => !plot.current.contains(e.target) && setActive(null)
    addEventListener('pointerdown', outside)
    return () => removeEventListener('pointerdown', outside)
  }, [active])

  const summary = `Accuracy. Gemini few-shot: ${pct(gemini.benchmark)} on RUSAD, ${pct(gemini.fresh)} on new comments. XLM-RoBERTa: ${pct(xlmr.benchmark)} on RUSAD, ${pct(xlmr.fresh)} on new comments.`
  return (
    <figure ref={ref} className={seen ? 'chart' : 'chart chart-wait'}>
      <figcaption>
        <span className="h-small block">{research.chartTitle}</span>
        <span className="block text-base text-[#c6d0e8]">Accuracy of each model on the same items</span>
      </figcaption>
      <div ref={plot} className="relative">
        <Plot size={narrow} label={summary} active={active} onPick={setActive} className="block min-[480px]:hidden" />
        <Plot size={wide} label={summary} active={active} onPick={setActive} className="hidden min-[480px]:block" />
        {shown && (
          <div aria-hidden="true" className="pointer-events-none absolute top-1 right-0 rounded-xl border border-sky/50 bg-night px-3 py-2 text-[15px] leading-snug sm:px-4 sm:py-3 sm:text-base">
            <p className="font-display font-semibold">{shown.title}</p>
            {shown.rows.map(([model, value, count]) => (
              <p key={model} className="mt-1">
                <span className={`mr-1.5 inline-block size-2.5 rounded-full ${model === 'Gemini' ? 'bg-coral' : 'bg-sky'}`} />
                {model} <strong>{value}</strong>
                <span className="block pl-4 text-mute">{count} correct</span>
              </p>
            ))}
          </div>
        )}
      </div>
      <p className="mt-3 text-base text-[#c6d0e8]">{research.chartNote}</p>
    </figure>
  )
}
