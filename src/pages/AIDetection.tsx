import AICard from '../components/AICard';
import AIActivityTimeline from '../components/AIActivityTimeline';
import DetectionComparison from '../components/DetectionComparison';
import { useApp } from '../context/AppContext';
import { Brain } from 'lucide-react';

export default function AIDetection() {
  const { model } = useApp();

  return (
    <div className="page">
      <div className="grid grid--2col">
        <AICard />

        <div className="card">
          <div className="card__header">
            <Brain size={16} className="text-purple" />
            <span className="card__title">AI Model</span>
          </div>
          <div className="model-info">
            {model ? (
              <>
                <div className="model-info__row"><span className="label">Model</span><span className="value">{model.name}</span></div>
                <div className="model-info__row"><span className="label">Task</span><span className="value">{model.task}</span></div>
                <div className="model-info__row">
                  <span className="label">Classes</span>
                  <span className="value">{model.classes.join(' / ')}</span>
                </div>
                <div className="model-info__row"><span className="label">Status</span>
                  <span className={`value ${model.status === 'active' ? 'text-green' : 'text-red'}`}>
                    ● {model.status}
                  </span>
                </div>
                <div className="model-info__row"><span className="label">Last inference</span><span className="value">{model.lastInferenceMs !== undefined ? `${model.lastInferenceMs} ms` : '—'}</span></div>
                <div className="model-info__row"><span className="label">Version</span><span className="value">{model.version ?? '—'}</span></div>
              </>
            ) : (
              <div className="empty-state">AI model not available. Connect a trained model to begin AI inference.</div>
            )}
          </div>
        </div>
      </div>

      <DetectionComparison />

      <div className="card">
        <div className="card__header"><span className="card__title">Model Performance</span></div>
        {model?.accuracy !== undefined ? (
          <div className="model-perf">
            <div className="grid grid--4col">
              {[
                { label: 'Accuracy', value: model.accuracy },
                { label: 'Precision', value: model.precision },
                { label: 'Recall', value: model.recall },
                { label: 'F1 Score', value: model.f1 },
              ].map(m => (
                <div key={m.label} className="perf-stat">
                  <span className="label">{m.label}</span>
                  <span className="value text-purple">{m.value !== undefined ? `${m.value}%` : '—'}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="empty-state">Model evaluation data unavailable</div>
        )}
      </div>

      <AIActivityTimeline />
    </div>
  );
}
