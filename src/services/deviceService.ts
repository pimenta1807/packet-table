import { Device, SaveStateData } from '../types';

export class DeviceService {
  static createDevice(
    id: string,
    name: string,
    ips: string[]
  ): Device {
    const interfaces = ips.reduce((acc, ip, index) => {
      acc[`eth${index}`] = { ips: [ip.trim()], mac: '' };
      return acc;
    }, {} as { [key: string]: { ips: string[]; mac: string } });

    return {
      id,
      name,
      interfaces,
      position: { x: Math.random() * 400, y: Math.random() * 300 }
    };
  }

  static validateDevice(device: Partial<Device>): boolean {
    return !!(
      device.id &&
      device.name &&
      device.interfaces &&
      Object.keys(device.interfaces).length > 0
    );
  }

  static serializeDevices(devices: Device[]): SaveStateData {
    return {
      devices: devices.map(device => ({
        id: device.id,
        name: device.name,
        interfaces: device.interfaces,
        position: device.position
      })),
      connections: []
    };
  }

  static getDeviceIP(device: Device): string {
    const firstInterface = Object.values(device.interfaces)[0];
    return firstInterface?.ips?.[0] || 'unknown';
  }

  static getDevicePrompt(device: Device): string {
    const ip = this.getDeviceIP(device);
    return `root@${ip}:~$`;
  }
}
