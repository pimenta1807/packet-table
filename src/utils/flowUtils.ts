import { Device } from '../types';

export const convertDeviceForFlow = (device: Device) => ({
  id: device.id,
  data: { 
    label: device.name,
    device 
  },
  position: device.position || { x: 0, y: 0 },
  type: 'default'
});

export const convertDevicesForFlow = (devices: Device[]) => {
  return devices.map(convertDeviceForFlow);
};

export const getNodeColor = (deviceType: string = 'default'): string => {
  switch (deviceType) {
    case 'router':
      return '#ff6b6b';
    case 'switch':
      return '#4ecdc4';
    case 'desktop':
      return '#45b7d1';
    case 'server':
      return '#96ceb4';
    default:
      return '#ffeaa7';
  }
};

export const generateNodeStyle = (device: Device) => ({
  background: getNodeColor('default'),
  color: 'white',
  border: '1px solid #222138',
  borderRadius: '3px',
  padding: '10px',
  fontWeight: 'bold'
});
