export default function TeamDecisions({ decisions, formats }) {
  return <section className="panel content-panel team-decisions">
    <div className="panel-heading"><div><h2>Решения команды</h2><p>По каждому каналу: формат, предложение, действие и метрика</p></div></div>
    <div className="team-decision-grid">
      {decisions.map((item, index) => <article className="team-decision-tile" key={item.name + index}>
        <div className="team-decision-title"><b>{item.name}</b><span>{item.status === 'Не принято' ? 'Проект решения' : item.status || 'Проект решения'}</span></div>
        <dl>
          <div><dt>Формат</dt><dd>{item.format || '—'}</dd></div>
          <div><dt>Оффер</dt><dd>{item.offer || '—'}</dd></div>
          <div><dt>Действие</dt><dd>{item.cta || '—'}</dd></div>
          <div><dt>Метрика</dt><dd>{item.metric || '—'}</dd></div>
        </dl>
      </article>)}
    </div>
    {formats.length > 0 && <p className="decision-format-note">Форматы для усиления: {formats.join(', ')}</p>}
  </section>
}
