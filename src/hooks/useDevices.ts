import { useState, useCallback, useRef } from 'react';
import { Device } from '../types';

export const useDevices = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const deviceIdCounter = useRef(1);

  const addDevice = useCallback((name: string, ips: string[]) => {
    const interfaces = ips.reduce((acc, ip, index) => {
      acc[`eth${index}`] = { ips: [ip.trim()], mac: '' };
      return acc;
    }, {} as { [key: string]: { ips: string[]; mac: string } });

    const device: Device = {
      id: deviceIdCounter.current.toString(),
      name,
      interfaces,
      position: { x: Math.random() * 400, y: Math.random() * 300 }
    };
    
    deviceIdCounter.current += 1;
    setDevices(prev => [...prev, device]);
    return device;
  }, []);

  const removeDevice = useCallback((deviceId: string) => {
    setDevices(prev => prev.filter(device => device.id !== deviceId));
    setSelectedDevice(prev => prev?.id === deviceId ? null : prev);
  }, []);

  const updateDevice = useCallback((deviceId: string, updates: Partial<Device>) => {
    setDevices(prev => prev.map(device => 
      device.id === deviceId ? { ...device, ...updates } : device
    ));
    setSelectedDevice(prev => 
      prev?.id === deviceId ? { ...prev, ...updates } : prev
    );
  }, []);

  const selectDevice = useCallback((device: Device | null) => {
    setSelectedDevice(device);
  }, []);

  const getDeviceById = useCallback((deviceId: string) => {
    return devices.find(device => device.id === deviceId) || null;
  }, [devices]);

  return {
    devices,
    selectedDevice,
    addDevice,
    removeDevice,
    updateDevice,
    selectDevice,
    getDeviceById,
    setDevices
  };
};
