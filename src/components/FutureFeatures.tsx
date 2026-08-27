import { Users, Wind, Heart, ShieldAlert } from 'lucide-react';

function ComingSoon({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="card future-card">
      <div className="card__header">
        <Icon size={16} className="text-muted" />
        <span className="card__title">{title}</span>
        <span className="badge badge--gray">Coming Soon</span>
      </div>
      <div className="future-card__body text-muted">Not available</div>
    </div>
  );
}

export default function FutureFeatures() {
  return (
    <>
      <ComingSoon icon={Users} title="Person Count" />
      <ComingSoon icon={Wind} title="Breathing Detection" />
      <ComingSoon icon={Heart} title="Heart Rate" />
      <ComingSoon icon={ShieldAlert} title="Fall Detection" />
    </>
  );
}
