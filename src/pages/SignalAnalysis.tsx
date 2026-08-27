import SignalChart from '../components/SignalChart';
import SignalStatistics from '../components/SignalStatistics';
import CSIMonitoring from '../components/CSIMonitoring';
import { useApp } from '../context/AppContext';
import { AreaChart, LineChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TooltipFormatter = (v: any) => [string, string];

export default function SignalAnalysis() {
  const { signalHistory, detectionHistory } = useApp();

  const amplitudeData = signalHistory.slice(-60).map(p => ({
    time: p.time,
    amplitude: Math.abs(p.value - 0.5) * 2,
  }));

  return (
    <div className="page">
      <SignalChart />

      <div className="grid grid--2col">
        <div className="card">
          <div className="card__header">
            <span className="card__title">Amplitude Envelope</span>
          </div>
          <div className="signal-chart__chart">
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={amplitudeData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="ampGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--purple)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--purple)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="time" hide />
                <YAxis domain={[0, 1]} tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6 }}
                  formatter={((v: unknown) => [typeof v === 'number' ? v.toFixed(3) : String(v), 'Amplitude']) as TooltipFormatter}
                />
                <Area type="monotone" dataKey="amplitude" stroke="var(--purple)" fill="url(#ampGrad)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <SignalStatistics />
      </div>

      <div className="card">
        <div className="card__header"><span className="card__title">Movement History</span></div>
        <div className="signal-chart__chart">
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={detectionHistory.slice().reverse()} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="timestamp" hide />
              <YAxis domain={[0, 1]} tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6 }}
                formatter={((v: unknown) => [typeof v === 'number' ? v.toFixed(3) : String(v), 'Movement']) as TooltipFormatter}
              />
              <Line type="monotone" dataKey="movement" stroke="var(--yellow)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <CSIMonitoring />
    </div>
  );
}
