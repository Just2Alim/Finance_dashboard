export default function DecisionChart({ title, subtitle, rows, suffix = '', formatValue = value => String(value), maxValue }) {
  const safeRows = (rows || []).filter(row => Number.isFinite(Number(row.value)) && Number(row.value) >= 0)
  const scale = Math.max(1, Number(maxValue) || 0, ...safeRows.map(row => Number(row.value)))

  return <section className="panel decision-chart" aria-label={title}>
    <div className="panel-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div></div>
    <div className="decision-chart-rows">
      {safeRows.map((row, index) => <div className="decision-chart-row" key={row.label + index}>
        <div className="decision-chart-label"><span>{row.label}</span><b>{formatValue(Number(row.value))}{suffix}</b></div>
        <div className="decision-chart-track" role="img" aria-label={`${row.label}: ${formatValue(Number(row.value))}${suffix}`}>
          <i className={row.tone || ''} style={{ width: `${Math.min(100, Number(row.value) / scale * 100)}%` }} />
        </div>
      </div>)}
    </div>
  </section>
}
