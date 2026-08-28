import RoomPresenceCard from '../components/RoomPresenceCard';
import PresenceCard from '../components/PresenceCard';
import KpiCards from '../components/KpiCards';
import SignalChart from '../components/SignalChart';
import AICard from '../components/AICard';
import MovementMeter from '../components/MovementMeter';
import DetectionComparison from '../components/DetectionComparison';
import RecentEvents from '../components/RecentEvents';
import PresenceTimeline from '../components/PresenceTimeline';
import ConnectionStatus from '../components/ConnectionStatus';

export default function Dashboard() {
  return (
    <div className="page">
      <ConnectionStatus />
      <RoomPresenceCard />
      {/* <PresenceCard /> */}
      <KpiCards />

      {/* <div className="grid grid--2col"> */}
      <div className="grid">
        <SignalChart />
        {/* <AICard /> */}
      </div>

      {/* <div className="grid grid--2col"> */}
      <div className="grid">
        <MovementMeter />
        {/* <DetectionComparison /> */}
      </div>

      {/* <div className="grid grid--2col"> */}
      <div className="grid">
        <PresenceTimeline />
        {/* <RecentEvents /> */}
      </div>
    </div>
  );
}
