// import { useApp } from '../context/AppContext';
// import { CheckCircle, AlertTriangle } from 'lucide-react';

export default function DetectionComparison() {
//   const { detection } = useApp();

//   const espPresence = detection?.presence;
//   const aiPresence = detection?.ai_presence;
//   const aiConfidence = detection?.ai_confidence;
//   const agree = espPresence && aiPresence && espPresence === aiPresence;

//   return (
//     <div className="card">
//       <div className="card__header">
//         <span className="card__title">Detection Comparison</span>
//       </div>

//       <div className="comparison__grid">
//         <div className="comparison__col">
//           <div className="comparison__source">ESPectre</div>
//           <div className="comparison__rule-label">Rule-based</div>
//           <div className={`comparison__result ${espPresence === 'PRESENT' ? 'text-green' : 'text-muted'}`}>
//             {espPresence ?? '—'}
//           </div>
//         </div>

//         <div className="comparison__divider" />

//         <div className="comparison__col">
//           <div className="comparison__source">AI Model</div>
//           <div className="comparison__rule-label">ML inference</div>
//           <div className={`comparison__result ${aiPresence === 'PRESENT' ? 'text-green' : 'text-muted'}`}>
//             {aiPresence ?? '—'}
//           </div>
//           {aiConfidence !== undefined && (
//             <div className="comparison__confidence">{aiConfidence}% conf.</div>
//           )}
//         </div>
//       </div>

//       {espPresence && aiPresence ? (
//         <div className={`comparison__verdict ${agree ? 'comparison__verdict--agree' : 'comparison__verdict--disagree'}`}>
//           {agree ? (
//             <><CheckCircle size={14} /> Detection agreement</>
//           ) : (
//             <><AlertTriangle size={14} /> Detection mismatch</>
//           )}
//         </div>
//       ) : (
//         <div className="comparison__verdict text-muted">Awaiting data…</div>
//       )}
//     </div>
//   );
}
