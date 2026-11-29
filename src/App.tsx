import { useEffect, useState } from 'react'
import { apiUrl } from './api'
import { describeIssue, formatParameter, getCoverage } from './coverage'
import { checkpointLabel, locales, translations } from './i18n'
import type { Language, Messages } from './i18n'
import { Legend, PendulumPlot, TimePlot } from './Plots'
import { defaults, useTrajectory } from './trajectory'
import type { Mode, Model, Parameters, Series } from './trajectory'

const modes: Mode[] = ['simulation', 'inference', 'comparison']
const languages = { fr: 'Français', en: 'English' }
const languagePreference = 'surrogate-demo-language'

const sliders: { key: keyof Messages['sliders']; unit: string; min: number; max: number; step: number }[] = [
  { key: 'duration', unit: 's', min: 1, max: 30, step: 1 },
  { key: 'l', unit: 'm', min: 0.25, max: 3, step: 0.05 },
  { key: 'm', unit: 'kg', min: 0.25, max: 3, step: 0.05 },
  { key: 'b', unit: 'kg/s', min: 0, max: 0.5, step: 0.01 },
  { key: 'theta0', unit: 'rad', min: -3.14, max: 3.14, step: 0.01 },
]

const scenarioPresets: { key: 'good' | 'divergent'; parameters: Parameters }[] = [
  {
    key: 'good',
    parameters: { ...defaults, l: 2, m: 1.5, b: 0.3, theta0: -Math.PI / 2 },
  },
  {
    key: 'divergent',
    parameters: { ...defaults, l: 0.4, theta0: 2.6 },
  },
]

const formatNumber = (value: number, locale: string, digits = 2) =>
  value.toLocaleString(locale, { maximumFractionDigits: digits })

function CoverageBadge({ model, parameters, language }: { model: Model; parameters: Parameters; language: Language }) {
  const { coverage } = translations[language]
  const { kind, issues } = getCoverage(parameters, model.training_coverage)
  return <div className="coverage" data-coverage={kind}>
    <div className="coverage-heading" role="status">
      <span>{coverage.selected}</span>
      <strong>{coverage.labels[kind]}</strong>
    </div>
    <p>{coverage.notes[kind]}</p>
    {issues.length > 0 && <ul>
      {issues.map(issue => <li key={issue.key}>{describeIssue(issue, kind, language)}</li>)}
    </ul>}
  </div>
}

function ModelDetails({ model, language }: { model: Model; language: Language }) {
  const { model: text } = translations[language]
  const locale = locales[language]
  return <dl className="model-details">
    <div><dt>{text.architecture}</dt><dd>5 → {Array(model.num_hidden_layers).fill(model.hidden_size).join(' → ')} → 2</dd></div>
    <div><dt>{text.activation}</dt><dd>ReLU</dd></div>
    <div><dt>{text.parameters}</dt><dd>{formatNumber(model.parameter_count, locale)}</dd></div>
    <div><dt>{text.step}</dt><dd>{formatNumber(1000 / model.sample_hz, locale, 1)} ms</dd></div>
    <div><dt>{text.rate}</dt><dd>{formatNumber(model.learning_rate, locale, 6)}</dd></div>
    <div><dt>{text.training}</dt><dd>{formatNumber(model.epochs, locale)} {model.epochs === 1 ? text.epoch : text.epochs}</dd></div>
    <div><dt>{text.dataset}</dt><dd>{formatNumber(model.training_trajectories, locale)} {model.training_trajectories === 1 ? text.trajectory : text.trajectories}</dd></div>
    <div><dt>{text.run}</dt><dd><code>{model.id}</code></dd></div>
  </dl>
}

export default function App() {
  const [mode, setMode] = useState<Mode>('comparison')
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem(languagePreference) === 'en' ? 'en' : 'fr'
    } catch {
      return 'fr'
    }
  })
  const [parameters, setParameters] = useState(defaults)
  const [models, setModels] = useState<Model[] | null>(null)
  const [modelId, setModelId] = useState('')
  const [catalogError, setCatalogError] = useState(false)
  const [catalogVersion, setCatalogVersion] = useState(0)
  const trajectory = useTrajectory()
  const text = translations[language]
  const locale = locales[language]

  useEffect(() => {
    document.documentElement.lang = language
    document.title = text.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', text.description)
    try {
      localStorage.setItem(languagePreference, language)
    } catch {
      // Switching languages still works when storage is unavailable.
    }
  }, [language, text])

  useEffect(() => {
    const controller = new AbortController()
    async function loadModels() {
      try {
        const response = await fetch(apiUrl('/models'), {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]),
        })
        if (!response.ok) throw new Error()
        setModels(await response.json() as Model[])
      } catch {
        if (!controller.signal.aborted) setCatalogError(true)
      }
    }
    void loadModels()
    return () => controller.abort()
  }, [catalogVersion])

  const selectedModel = models?.find(model => model.id === modelId) ?? models?.[0]
  const frame = trajectory.frames.at(-1)
  const usesModel = mode !== 'simulation'
  const displayedInputs = trajectory.run ?? parameters
  const series: Series[] = mode === 'comparison'
    ? ['inference', 'simulation']
    : [mode === 'simulation' ? 'simulation' : 'inference']

  function switchMode(next: Mode) {
    if (next === mode) return
    trajectory.reset()
    setMode(next)
  }

  return <>
    <header className="topbar">
      <div className="topbar-inner">
        <div className="wordmark"><span className="mark" aria-hidden="true">θ</span>Surrogate Demo</div>
        <nav aria-label={text.navigation}>
          {modes.map(key => <button key={key} type="button"
            aria-current={mode === key ? 'page' : undefined} onClick={() => switchMode(key)}>
            {text.pages[key].title}
          </button>)}
        </nav>
        <div className="language-switch" role="group" aria-label={text.language}>
          {(Object.keys(languages) as Language[]).map(option => <button key={option} type="button"
            lang={option} aria-label={languages[option]} title={languages[option]}
            aria-pressed={language === option} onClick={() => setLanguage(option)}>
            <span className={`flag flag-${option}`} aria-hidden="true" />
            <span aria-hidden="true">{option.toUpperCase()}</span>
          </button>)}
        </div>
      </div>
    </header>

    <main className="workspace">
      <div className="heading">
        <div>
          <p className="eyebrow">{text.lab}</p>
          <h1>{text.pages[mode].title}</h1>
          <p>{text.pages[mode].description}</p>
        </div>
        <div className="status" data-status={trajectory.status} role="status">
          <span aria-hidden="true" />{text.status[trajectory.status]}
        </div>
      </div>

      <div className={usesModel ? 'dashboard with-model' : 'dashboard'}>
        <aside className="panel controls">
          <form onSubmit={event => {
            event.preventDefault()
            if (trajectory.busy || (usesModel && !selectedModel)) return
            trajectory.start({ ...parameters, mode, model_id: usesModel ? selectedModel?.id : undefined })
          }}>
            <fieldset disabled={trajectory.busy}>
              <legend>{text.physical}</legend>
              {usesModel && <div className="scenario-picker">
                <span>{text.scenarios.label}</span>
                <div>
                  {scenarioPresets.map(preset => <button key={preset.key} className="secondary" type="button"
                    onClick={() => { setParameters(preset.parameters); trajectory.reset() }}>
                    {text.scenarios[preset.key]}
                  </button>)}
                </div>
              </div>}
              {sliders.map(({ key, unit, min, max, step }) => <label className="slider" key={key}>
                <span>{text.sliders[key]}<span className="slider-value">{formatParameter(key, parameters[key], locale)} {unit}</span></span>
                <input type="range" min={min} max={max} step={step} value={parameters[key]}
                  aria-label={text.sliders[key]}
                  aria-valuetext={formatParameter(key, parameters[key], locale) + ' ' + unit}
                  list={key === 'theta0' ? 'angle-grid' : undefined}
                  onChange={event => {
                    let value = event.target.valueAsNumber
                    if (key === 'theta0') {
                      if (Math.abs(value) === 1.57) value = Math.sign(value) * Math.PI / 2
                      if (Math.abs(value) === max) value = Math.sign(value) * Math.PI
                    }
                    setParameters({ ...parameters, [key]: value })
                  }} />
              </label>)}
              <datalist id="angle-grid">
                <option value="-3.14" label="−π" />
                <option value="-1.57" label="−π/2" />
                <option value="1.57" label="π/2" />
                <option value="3.14" label="π" />
              </datalist>
            </fieldset>

            <div className="actions">
              {trajectory.busy
                ? <button type="button" className="secondary" onClick={trajectory.stop}
                    disabled={trajectory.status === 'stopping'}>{text.actions.stop}</button>
                : <button type="submit" className="primary"
                    disabled={usesModel && !selectedModel}>{trajectory.run ? text.actions.restart : text.actions.start}</button>}
              <button type="button" className="secondary" disabled={trajectory.busy}
                onClick={() => { setParameters(defaults); trajectory.reset() }}>{text.actions.reset}</button>
            </div>
            {trajectory.error && <p className="error" role="alert">{text.errors[trajectory.error]}</p>}
          </form>
        </aside>

        {usesModel && <aside className="panel controls model-panel" aria-label={text.model.title}>
          <fieldset disabled={trajectory.busy}>
            <legend>{text.model.title}</legend>
            {selectedModel ? <>
              <label className="model-select">{text.model.checkpoint}
                <select value={selectedModel.id} onChange={event => setModelId(event.target.value)}>
                  {models?.map(model => <option value={model.id} key={model.id}>{checkpointLabel(model.label, language)}</option>)}
                </select>
              </label>
              <CoverageBadge model={selectedModel} parameters={parameters} language={language} />
              <ModelDetails model={selectedModel} language={language} />
            </> : <>
              <p className="help" role="status">
                {catalogError ? text.model.unavailable : models ? text.model.empty : text.model.loading}
              </p>
              {(catalogError || models) && <button className="secondary" type="button" onClick={() => {
                setCatalogError(false)
                setModels(null)
                setCatalogVersion(value => value + 1)
              }}>{text.model.refresh}</button>}
            </>}
          </fieldset>
        </aside>}

        <div className="viewer">
          <div className="viewer-bar">
            <Legend series={series} language={language} />
            <div className="clock">
              {formatNumber(frame?.time ?? 0, locale)} / {displayedInputs.duration} s
              {trajectory.sampleHz && <span> · {trajectory.sampleHz} Hz</span>}
            </div>
          </div>
          <div className="charts">
            <TimePlot frames={trajectory.frames} series={series} duration={displayedInputs.duration} axis={0} language={language} />
            <TimePlot frames={trajectory.frames} series={series} duration={displayedInputs.duration} axis={1} language={language} />
          </div>
          <PendulumPlot frame={frame} series={series} parameters={displayedInputs} language={language} />
          {mode === 'comparison' && <section className="panel metrics" aria-label={text.metrics.title}>
            <div><h2>{text.metrics.title}</h2><span>{text.metrics.since}</span></div>
            <div><span>{text.metrics.angle}</span><strong>{frame?.mae ? `${formatNumber(frame.mae[0], locale, 4)} rad` : '—'}</strong></div>
            <div><span>{text.metrics.velocity}</span><strong>{frame?.mae ? `${formatNumber(frame.mae[1], locale, 4)} rad/s` : '—'}</strong></div>
          </section>}
        </div>
      </div>
    </main>
  </>
}
