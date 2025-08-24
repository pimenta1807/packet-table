import React, { useState } from 'react';
import './AddDeviceModal.css';

interface AddDeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddDevice: (name: string, ips: string) => void;
}

const AddDeviceModal: React.FC<AddDeviceModalProps> = ({ isOpen, onClose, onAddDevice }) => {
  const [name, setName] = useState('');
  const [ips, setIps] = useState('');

  if (!isOpen) {
    return null;
  }

  const handleSubmit = () => {
    if (name && ips) {
      onAddDevice(name, ips);
      setName('');
      setIps('');
      onClose();
    } else {
      alert('Please fill in all fields.');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Add New Device</h2>
        <div className="form-group">
          <label htmlFor="deviceName">Device Name</label>
          <input
            id="deviceName"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ex: Router-1"
          />
        </div>
        <div className="form-group">
          <label htmlFor="deviceIps">IP Addresses (comma-separated)</label>
          <input
            id="deviceIps"
            type="text"
            value={ips}
            onChange={(e) => setIps(e.target.value)}
            placeholder="ex: 192.168.1.1, 10.0.0.1"
          />
        </div>
        <div className="modal-actions">
          <button onClick={handleSubmit} className="btn-primary">Add Device</button>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default AddDeviceModal;
