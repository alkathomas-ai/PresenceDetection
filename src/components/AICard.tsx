import { useApp } from '../context/AppContext';
import { Brain, AlertTriangle } from 'lucide-react';

export default function AICard() {
  const { detection, model } = useApp();

  const confidence = detection?.ai_confidence;
  const prediction = detection?.ai_presence;
  const modelName = detection?.ai_model ?? model?.name;
  const isActive = model?.status === 'active';

  const circumference = 2 * Math.PI * 36;
  const offset = confidence !== undefined
    ? circumference - (confidence / 100) * circumference
    : circumference;

  return (
    <div className="card">
      <div className="card__header">
        <Brain size={16} className="text-purple" />
        <span className="card__title">AI Detection</span>
        <span className={`badge ${isActive ? 'badge--green' : 'badge--gray'}`}>
          {isActive ? 'Active' : 'Inactive'}
        </span>
      </div>

      <div className="ai-card__body">
        <div className="ai-card__ring-wrap">
          <svg width="88" height="88" viewBox="0 0 88 88" aria-label={`AI confidence ${confidence ?? 'unavailable'}%`}>
            <circle cx="44" cy="44" r="36" fill="none" stroke="var(--border)" strokeWidth="6" />
            {confidence !== undefined && (
              <circle
                cx="44" cy="44" r="36"
                fill="none"
                stroke="var(--purple)"
                strokeWidth="6"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                transform="rotate(-90 44 44)"
                style={{ transition: 'stroke-dashoffset 0.6s ease' }}
              />
            )}
          </svg>
          <div className="ai-card__ring-label">
            {confidence !== undefined ? `${confidence}%` : '—'}
          </div>
        </div>

        <div className="ai-card__info">
          <div className="ai-card__row">
            <span className="label">MODEL</span>
            <span className="value">{modelName ?? '—'}</span>
          </div>
          <div className="ai-card__row">
            <span className="label">PREDICTION</span>
            <span className={`value ${prediction === 'PRESENT' ? 'text-green' : 'text-muted'}`}>
              {prediction ?? '—'}
            </span>
          </div>
          <div className="ai-card__row">
            <span className="label">INFERENCE</span>
            <span className="value">{model?.lastInferenceMs !== undefined ? `${model.lastInferenceMs} ms` : '—'}</span>
          </div>
          <div className="ai-card__row">
            <span className="label">VERSION</span>
            <span className="value">{model?.version ?? '—'}</span>
          </div>
        </div>
      </div>

      {confidence === undefined && (
        <div className="ai-card__unavailable">
          <AlertTriangle size={14} className="text-yellow" />
          <span>AI data unavailable</span>
        </div>
      )}
    </div>
  );
}
