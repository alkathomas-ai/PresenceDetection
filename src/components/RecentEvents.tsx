import { useApp } from '../context/AppContext';
import { formatTime } from '../services/utils';
import { Radio } from 'lucide-react';

const EVENT_LABELS: Record<string, { label: string; color: string }> = {
  presence_detected: { label: 'Person detected', color: 'var(--green)' },
  presence_left: { label: 'Person left', color: 'var(--text-secondary)' },
  signal_spike: { label: 'Signal spike detected', color: 'var(--yellow)' },
  device_connected: { label: 'Device connected', color: 'var(--cyan)' },
  device_disconnected: { label: 'Device disconnected', color: 'var(--red)' },
};

export default function RecentEvents() {
  // const { events } = useApp();

  // return (
  //   <div className="card">
  //     <div className="card__header">
  //       <Radio size={16} className="text-cyan" />
  //       <span className="card__title">Recent Events</span>
  //     </div>

  //     <div className="events-list">
  //       {events.length === 0 ? (
  //         <div className="empty-state">No events yet. Data will appear once the ESP32 begins streaming.</div>
  //       ) : (
  //         events.slice(0, 10).map(evt => {
  //           const meta = EVENT_LABELS[evt.type] ?? { label: evt.type, color: 'var(--text-secondary)' };
  //           return (
  //             <div key={evt.id} className="event-row">
  //               <span className="event-dot" style={{ background: meta.color }} />
  //               <span className="event-time">{formatTime(evt.timestamp)}</span>
  //               <span className="event-label" style={{ color: meta.color }}>{meta.label}</span>
  //               {evt.confidence !== undefined && (
  //                 <span className="event-conf">{evt.confidence}%</span>
  //               )}
  //             </div>
  //           );
  //         })
  //       )}
  //     </div>
  //   </div>
  // );
}
