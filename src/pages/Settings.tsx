import CalibrationPanel from '../components/CalibrationPanel';

export default function Settings() {
  return (
    <div className="page">
      <div className="settings-grid">
        {/* <section className="card">
          <div className="card__header"><span className="card__title">Detection</span></div>
          <div className="settings-group">
            <label className="settings-label">
              Sensitivity
              <input type="range" min={0} max={100} defaultValue={55} className="settings-range" />
            </label>
            <label className="settings-label">
              Detection window (s)
              <input type="number" defaultValue={5} min={1} max={60} className="settings-input" />
            </label>
          </div>
        </section> */}

        {/* <section className="card">
          <div className="card__header"><span className="card__title">AI</span></div>
          <div className="settings-group">
            <label className="settings-label">
              Model
              <select className="settings-select">
                <option>Random Forest</option>
                <option>XGBoost</option>
                <option>1D CNN</option>
                <option>LSTM</option>
                <option>GRU</option>
              </select>
            </label>
            <label className="settings-label">
              Confidence threshold (%)
              <input type="number" defaultValue={70} min={0} max={100} className="settings-input" />
            </label>
            <label className="settings-label">
              Inference interval (ms)
              <input type="number" defaultValue={500} min={100} className="settings-input" />
            </label>
          </div>
        </section> */}

        {/* <section className="card">
          <div className="card__header"><span className="card__title">Device</span></div>
          <div className="settings-group">
            <label className="settings-label">
              WebSocket URL
              <input type="text" defaultValue="ws://192.168.0.102:8000" className="settings-input" />
            </label>
          </div>
        </section> */}

        {/* <section className="card">
          <div className="card__header"><span className="card__title">Dashboard</span></div>
          <div className="settings-group">
            <label className="settings-label">
              Chart duration (s)
              <input type="number" defaultValue={30} min={5} max={300} className="settings-input" />
            </label>
          </div>
        </section> */}
      </div>

      <CalibrationPanel />
    </div>
  );
}
