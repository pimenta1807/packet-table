import React, { useState } from 'react';

interface PacketSenderProps {
  onSendPacket: (sourceIp: string, destIp: string, sourcePort: number, destPort: number, protocol: string) => void;
}

const PacketSender: React.FC<PacketSenderProps> = ({ onSendPacket }) => {
  const [sourceIp, setSourceIp] = useState('192.168.1.1');
  const [destIp, setDestIp] = useState('192.168.1.2');
  const [sourcePort, setSourcePort] = useState(80);
  const [destPort, setDestPort] = useState(80);
  const [protocol, setProtocol] = useState('TCP');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSendPacket(sourceIp, destIp, sourcePort, destPort, protocol);
  };

  return (
    <form onSubmit={handleSubmit} className="packet-sender">
      <div className="form-row">
        <div className="form-group">
          <label>Source IP:</label>
          <input
            type="text"
            value={sourceIp}
            onChange={(e) => setSourceIp(e.target.value)}
            placeholder="192.168.1.1"
          />
        </div>
        <div className="form-group">
          <label>Dest IP:</label>
          <input
            type="text"
            value={destIp}
            onChange={(e) => setDestIp(e.target.value)}
            placeholder="192.168.1.2"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Source Port:</label>
          <input
            type="number"
            value={sourcePort}
            onChange={(e) => setSourcePort(parseInt(e.target.value))}
            min="1"
            max="65535"
          />
        </div>
        <div className="form-group">
          <label>Dest Port:</label>
          <input
            type="number"
            value={destPort}
            onChange={(e) => setDestPort(parseInt(e.target.value))}
            min="1"
            max="65535"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Protocol:</label>
          <select value={protocol} onChange={(e) => setProtocol(e.target.value)}>
            <option value="TCP">TCP</option>
            <option value="UDP">UDP</option>
            <option value="ICMP">ICMP</option>
          </select>
        </div>
      </div>

      <button type="submit" className="btn-send">
        Send Packet
      </button>
    </form>
  );
};

export default PacketSender;
