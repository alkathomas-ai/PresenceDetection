import DeviceHealth from '../components/DeviceHealth';
import BackendHealthCard from '../components/BackendHealthCard';
import NodeMonitoring from '../components/NodeMonitoring';
import { useApp } from '../context/AppContext';

export default function Devices() {
  const { device } = useApp();

  return (
    <div className="page">
      {/* <div className="grid grid--2col">
        <DeviceHealth />
        <BackendHealthCard />
      </div> */}

      {/* {device && (
        <div className="grid grid--2col">
          <div className="card">
            <div className="card__header"><span className="card__title">ESP32 Network</span></div>
            <div className="model-info">
              <div className="model-info__row"><span className="label">IP Address</span><span className="value">{device.ip ?? '—'}</span></div>
              <div className="model-info__row"><span className="label">RSSI</span><span className="value">{device.rssi !== undefined ? `${device.rssi} dBm` : '—'}</span></div>
              <div className="model-info__row"><span className="label">Firmware</span><span className="value">{device.firmware}</span></div>
              <div className="model-info__row"><span className="label">Packets/sec</span><span className="value">{device.packetsPerSec}</span></div>
              <div className="model-info__row"><span className="label">Last packet</span><span className="value">{device.lastPacketMs} ms ago</span></div>
            </div>
          </div>
        </div>
      )} */}

      <NodeMonitoring />
    </div>
  );
}
