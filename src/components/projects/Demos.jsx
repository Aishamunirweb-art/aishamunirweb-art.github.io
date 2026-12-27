import { useEffect, useRef, useState } from 'react'

const action =
  'min-h-11 cursor-pointer btn rounded-full bg-sky px-5 text-base font-bold text-night hover:bg-white'

const rs = (n) => `Rs ${n.toLocaleString('en-US')}`

export function BidDemo() {
  const [bids, setBids] = useState([
    { id: 2, who: 'Bidder B', amount: 12500 },
    { id: 1, who: 'Bidder A', amount: 12000 },
  ])
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const add = (who) =>
    setBids((all) => [{ id: all[0].id + 1, who, amount: all[0].amount + 500 }, ...all].slice(0, 3))
  const placeBid = () => {
    add('You')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => add('Bidder A'), 1600)
  }

  return (
    <div className="flex h-full min-h-[320px] flex-col rounded-2xl bg-raised p-4 sm:p-5">
      <p className="text-base text-mute">Demo auction, highest bid</p>
      <p aria-live="polite" className="font-display text-[clamp(26px,3vw,34px)] leading-tight font-bold tracking-[-0.02em]">
        {rs(bids[0].amount)}
      </p>
      <ul className="mt-2 mb-4 flex flex-col gap-1.5 text-base">
        {bids.map((b, i) => (
          <li key={b.id} className={`flex justify-between rounded-lg px-3 py-1.5 ${i === 0 ? 'bg-coral font-bold text-night' : 'bg-night/60'}`}>
            <span>{b.who}</span>
            <span>{rs(b.amount)}</span>
          </li>
        ))}
      </ul>
      <button type="button" onClick={placeBid} className={`mt-auto ${action}`}>
        Place a bid (+ Rs 500)
      </button>
    </div>
  )
}

const GRAMS_PER_TOLA = 11.664

export function WeightDemo() {
  const [tola, setTola] = useState(2.5)
  return (
    <div className="flex h-full min-h-[220px] flex-col justify-center rounded-2xl bg-raised p-5 sm:p-7">
      <label htmlFor="tola" className="text-base text-mute">Demo: gold weight converter</label>
      <p aria-live="polite" className="mt-1 flex flex-wrap items-baseline gap-x-3 font-display text-[clamp(22px,2.6vw,30px)] leading-tight font-bold tracking-[-0.02em]">
        <span>{tola.toFixed(1)} tola</span>
        <span className="text-coral">{(tola * GRAMS_PER_TOLA).toFixed(2)} g</span>
      </p>
      <input
        id="tola"
        type="range"
        min="0.5"
        max="10"
        step="0.5"
        value={tola}
        onChange={(e) => setTola(Number(e.target.value))}
        className="mt-5 h-11 w-full cursor-pointer accent-coral"
      />
    </div>
  )
}
