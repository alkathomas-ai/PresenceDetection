import { useApp } from '../context/AppContext';
import { Clock } from 'lucide-react';
import { formatTime } from '../services/utils';

export default function AIActivityTimeline() {
  // const { detectionHistory } = useApp();

  // return (
  //   <div className="card">
  //     <div className="card__header">
  //       <Clock size={16} className="text-purple" />
  //       <span className="card__title">AI Detection Timeline</span>
  //     </div>

  //     <div className="timeline">
  //       {detectionHistory.length === 0 ? (
  //         <div className="empty-state">No detection history yet</div>
  //       ) : (
  //         detectionHistory.slice(0, 12).map((d, i) => (
  //           <div key={i} className="timeline__row">
  //             <span className="timeline__time">{formatTime(d.timestamp)}</span>
  //             <span className={`timeline__state ${d.ai_presence === 'PRESENT' ? 'text-green' : 'text-muted'}`}>
  //               {d.ai_presence ?? d.presence}
  //             </span>
  //             <span className="timeline__confidence">
  //               {d.ai_confidence !== undefined ? `${d.ai_confidence}%` : '—'}
  //             </span>
  //             <span className="timeline__movement">{d.movement.toFixed(2)}</span>
  //           </div>
  //         ))
  //       )}
  //     </div>
  //   </div>
  // );
}
