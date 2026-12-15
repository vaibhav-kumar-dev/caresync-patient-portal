import { useId } from 'react'
import { Area, Bar, CartesianGrid, ComposedChart, LabelList, Line, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { VitalReading } from '../../data/types'
import { VITALS } from '../../data/vitals'
import type { VitalKind } from '../../data/types'
import { useIsDark } from '../../lib/theme'

export const SERIES = {
  light: { primary: '#0891b2', secondary: '#f2675a' },
  dark: { primary: '#0ea5b7', secondary: '#f2675a' },
}

interface Point {
  t: number
  value: number
  value2?: number
}

interface TipProps {
  active?: boolean
  payload?: { payload: Point }[]
  kind: VitalKind
}

function ChartTooltip({ active, payload, kind }: TipProps) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  const meta = VITALS[kind]
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-white/10 dark:bg-ink-850">
      <p className="font-semibold text-slate-500 dark:text-slate-400">
        {new Date(p.t).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
      </p>
      <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums dark:text-white">
        {p.value.toFixed(meta.decimals)}
        {p.value2 !== undefined && `/${p.value2}`} <span className="font-medium text-slate-500 dark:text-slate-400">{meta.unit}</span>
      </p>
      {kind === 'bp' && <p className="text-slate-500 dark:text-slate-400">systolic / diastolic</p>}
    </div>
  )
}

export function VitalsChart({ kind, readings, days }: { kind: VitalKind; readings: VitalReading[]; days: number }) {
  const dark = useIsDark()
  const gid = useId().replace(/:/g, '')
  const meta = VITALS[kind]
  const c = dark ? SERIES.dark : SERIES.light
  const grid = dark ? 'rgba(255,255,255,0.06)' : '#eef2f6'
  const axis = dark ? '#7b8aa5' : '#64748b'
  const band = dark ? 'rgba(16,185,129,0.10)' : 'rgba(16,185,129,0.09)'
  const data: Point[] = readings.map((r) => ({ t: new Date(r.date).getTime(), value: r.value, value2: r.value2 }))

  const values = data.flatMap((d) => (d.value2 !== undefined ? [d.value, d.value2] : [d.value]))
  const lo = Math.min(meta.domain[0], ...values)
  const hi = Math.max(meta.domain[1], ...values)
  // Round the axis to friendly steps so ticks read 60, 70, 80… rather than odd values.
  const step = meta.decimals > 0 ? (hi - lo > 8 ? 2 : 1) : hi - lo > 60 ? 20 : 10
  const domain: [number, number] = [Math.floor(lo / step) * step, Math.ceil(hi / step) * step]
  const ticks = Array.from({ length: Math.round((domain[1] - domain[0]) / step) + 1 }, (_, i) => domain[0] + i * step)
  const tickFmt = (t: number) => new Date(t).toLocaleDateString(undefined, days <= 7 ? { weekday: 'short' } : { month: 'short', day: 'numeric' })
  const dotted = days <= 30

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 12, right: kind === 'bp' ? 62 : 12, bottom: 0, left: -12 }}>
        <defs>
          <linearGradient id={`fill-${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c.primary} stopOpacity={0.22} />
            <stop offset="1" stopColor={c.primary} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={grid} />
        <ReferenceArea y1={meta.normal[0]} y2={meta.normal[1]} fill={band} stroke="none" ifOverflow="hidden" />
        {meta.normal2 && <ReferenceArea y1={meta.normal2[0]} y2={meta.normal2[1]} fill={band} stroke="none" ifOverflow="hidden" />}
        <XAxis
          dataKey="t"
          type="number"
          scale="time"
          domain={['dataMin', 'dataMax']}
          tickFormatter={tickFmt}
          tick={{ fill: axis, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          minTickGap={24}
          tickMargin={8}
        />
        <YAxis domain={domain} ticks={ticks} tick={{ fill: axis, fontSize: 11 }} axisLine={false} tickLine={false} width={44} allowDecimals={meta.decimals > 0} />
        <Tooltip
          content={<ChartTooltip kind={kind} />}
          cursor={kind === 'sleep' ? { fill: dark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.04)' } : { stroke: axis, strokeDasharray: '4 4', strokeWidth: 1 }}
        />
        {kind === 'sleep' ? (
          <Bar dataKey="value" fill={c.primary} radius={[4, 4, 0, 0]} maxBarSize={18} animationDuration={900} />
        ) : (
          <Area
            type="monotone"
            dataKey="value"
            stroke={c.primary}
            strokeWidth={2}
            fill={`url(#fill-${gid})`}
            dot={dotted ? { r: 3, strokeWidth: 2, fill: dark ? '#111a2c' : '#fff' } : false}
            activeDot={{ r: 5, strokeWidth: 2, stroke: dark ? '#111a2c' : '#fff' }}
            animationDuration={1100}
          >
            {kind === 'bp' && <LabelList dataKey="value" content={<EndLabel count={data.length} text="Systolic" color={dark ? '#e2e8f0' : '#334155'} />} />}
          </Area>
        )}
        {kind === 'bp' && (
          <Line
            type="monotone"
            dataKey="value2"
            stroke={c.secondary}
            strokeWidth={2}
            dot={dotted ? { r: 3, strokeWidth: 2, fill: dark ? '#111a2c' : '#fff' } : false}
            activeDot={{ r: 5, strokeWidth: 2, stroke: dark ? '#111a2c' : '#fff' }}
            animationDuration={1100}
          >
            <LabelList dataKey="value2" content={<EndLabel count={data.length} text="Diastolic" color={dark ? '#e2e8f0' : '#334155'} />} />
          </Line>
        )}
      </ComposedChart>
    </ResponsiveContainer>
  )
}

interface LabelProps {
  x?: number | string
  y?: number | string
  index?: number
  count: number
  text: string
  color: string
}

/** Direct label at the end of a line so identity never relies on color alone. */
function EndLabel({ x, y, index, count, text, color }: LabelProps) {
  if (index !== count - 1 || x === undefined || y === undefined) return null
  return (
    <text x={Number(x) + 8} y={Number(y)} dy={4} fill={color} fontSize={11} fontWeight={600}>
      {text}
    </text>
  )
}
