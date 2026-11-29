import { useEffect, useState } from 'react'
import './App.css'

const RESEARCH_URL =
  'https://www.medrxiv.org/content/10.1101/2025.10.27.25338918v1'

// Each outcome has its own model, which returns a probability between 0 and 1.
const outcomes = [
  { key: 'rightfn', label: 'Right femur' },
  { key: 'leftfn', label: 'Left femur' },
  { key: 'ls1', label: 'Lumbar spine 1' },
  { key: 'ls2', label: 'Lumbar spine 2' },
  { key: 'ls3', label: 'Lumbar spine 3' },
  { key: 'ls4', label: 'Lumbar spine 4' },
  { key: 'ls', label: 'Any lumbar spine' },
  { key: 'anydx', label: 'Any site' },
]


function App() {
  const [age, setAge] = useState('')
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [menopauseAge, setMenopauseAge] = useState('')
  const [cutoff, setCutoff] = useState('sens90')

  const [probabilities, setProbabilities] = useState(null)
  const [cutoffs, setCutoffs] = useState(null)
  const [classifications, setClassifications] = useState(null)

  const [errorMessage, setErrorMessage] = useState('')

  // Recalculate after every relevant input change so the displayed results stay synchronized.
  useEffect(() => {
    if (age === '' || height === '' || weight === '') {
      return
    }

    async function fetchPrediction() {
      setErrorMessage('')
      try {
        const response = await fetch('http://localhost:8000/predict', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            cutoff,
            age,
            height,
            weight,
            // Only include menopause_age if it's not empty
            ...(menopauseAge.trim() !== ''
              ? { menopause_age: menopauseAge }
              : {}),
          }),
        })

        const result = await response.json()

      
        if (!response.ok) {
          const message = Array.isArray(result.error) ? result.error.join(', ') : result.error
          setProbabilities(null)
          setCutoffs(null)
          setClassifications(null)
          setErrorMessage(message || `Request failed (${response.status})`)
          return
        }

        setProbabilities(result.probabilities)
        setClassifications(result.classifications)
        setCutoffs(result.cutoffs)
      } catch (error) {
        console.error('Error fetching prediction:', error)
        setProbabilities(null)
        setClassifications(null)
        setCutoffs(null)
        setErrorMessage(`Error fetching prediction: ${error.message}`)
      }
    }

    fetchPrediction()
  }, [age, height, weight, menopauseAge, cutoff])

  
  return (
    <div className="app">
      <header className="app-header">
        <h1>Osteoporosis Model Explorer</h1>
        <p>Explore model predictions across eight skeletal sites from four patient characteristics.</p>
      </header>
      
      <div className="app-layout">
        <section className="panel input-panel" aria-labelledby="input-heading">
          <h2 id="input-heading">Patient inputs</h2>
          {/*Text inputs allow exact values outside arbitrary slider ranges.*/}
          <label>
            <span><strong>Age</strong></span>
            <div className="input-with-unit">
              <input type="number" value={age} onChange={(e) => setAge(e.target.value)} />
              <span className="input-unit">yrs</span>
              
            </div>
            <small className="input-hint">18–120 yrs</small>
          </label>
          <label>
            <span><strong>Height</strong></span>
            <div className="input-with-unit">
              <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} />
              <span className="input-unit">cm</span>
            </div>
            <small className="input-hint">100–250 cm</small>
          </label>
          <label>
            <span><strong>Weight</strong></span>
            <div className="input-with-unit">
              <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} />
              <span className="input-unit">kg</span>
            </div>
            <small className="input-hint">30–300 kg</small>
          </label>
          <label>
            <span><strong>Menopause age</strong> (optional)</span>
            <div className="input-with-unit">
              <input type="number" value={menopauseAge} onChange={(e) => setMenopauseAge(e.target.value)} />
              <span className="input-unit">yrs</span>
            </div>
            <small className="input-hint">18–65 yrs</small>
          </label>
          <div>
          <p className="cutoff-label">Screening threshold</p>
          <div className="cutoff-options">
            <button
              type="button"
              className={cutoff === 'sens90' ? 'cutoff-button selected' : 'cutoff-button'}
              onClick={() => setCutoff('sens90')}
            >
              <strong>High sensitivity</strong>
              <span>Catches about 9 in 10 cases. Flags more people.</span>
            </button>

            <button
              type="button"
              className={cutoff === 'youden' ? 'cutoff-button selected' : 'cutoff-button'}
              onClick={() => setCutoff('youden')}
            >
              <strong>Balanced</strong>
              <span>Youden's index. Fewer false alarms, more cases missed.</span>
            </button>
          </div>
        </div>

          {age && height && weight && errorMessage && <p className="error" role="alert">{errorMessage}</p>}
        </section>

        <section className="panel results-panel" aria-labelledby="results-heading">
          <h2 id="results-heading">Results</h2>
          <table>
            <thead>
              <tr>
                <th scope="col">Outcome</th>
                <th scope="col">Probability</th>
                <th scope="col">Cutoff</th>
                <th scope="col">Classification</th>
              </tr>
            </thead>
            <tbody>
              {outcomes.map(({ key, label }) => (
                <tr key={key}>
                  <th scope="row">{label}</th>
                  <td>{age && height && weight ? probabilities?.[key]?.[0]?.toFixed(2) ?? '—' : '—'}</td>
                  <td>{age && height && weight ? cutoffs?.[key]?.[0]?.toFixed(2) ?? '—' : '—'}</td>
                  <td>
                    {age && height && weight
                      ? classifications?.[key]?.[0] === 0
                        ? 'Below threshold'
                        : classifications?.[key]?.[0] === 1
                          ? 'Above threshold'
                          : '—'
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!age || !height || !weight) && <p className="empty-hint">Enter age, height, and weight to see predictions.</p>}
        </section>
      </div>

      <section className="panel about-panel" aria-labelledby="about-heading">
        <h2 id="about-heading">About these results</h2>

        <h3>Above or below threshold</h3>
        <p>
          Each outcome has its own model, which returns a probability between 0 and 1.
          The screening threshold you choose sets the cutoff. A probability at or
          above that outcome’s cutoff is labelled Above threshold; a probability
          below it is labelled Below threshold.
        </p>
        <p>
          <strong>Above threshold</strong> means the model estimates higher risk at
          that site. It may help you decide whether to talk to a doctor about a bone
          density (DXA) scan. <strong>Below threshold</strong> means lower estimated
          risk; it does not rule anything out, because no cutoff catches every case.
        </p>

        <h3>About the models</h3>
        <p>
          Each outcome uses a logistic regression model based on age, height, BMI
          (calculated from height and weight), and age at menopause. A separate model
          is fitted for each of the eight outcomes.
        </p>

        <p>
          <strong>Disclaimer:</strong> This is a research demo. These models do not
          replace a DXA scan or clinical judgement.
        </p>

        <h3>Research</h3>
        <p>
          <a href={RESEARCH_URL} target="_blank" rel="noreferrer">
            Read the research preprint
          </a>
        </p>
      </section>
    </div>
  );
}
export default App
