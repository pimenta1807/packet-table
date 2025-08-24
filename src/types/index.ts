export interface Device {
  id: string;
  name: string;
  interfaces: { 
    [key: string]: {
      ips: string[];
      mac: string;
    }
  };
  position?: { x: number; y: number };
}

export interface LogEntry {
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'warning';
}

export interface WebSocketMessage {
  type: string;
  device?: Device;
  device_id?: string;
  data?: any;
  packet?: {
    source_ip: string;
    dest_ip: string;
  };
  logs?: string[];
  result?: {
    success: boolean;
    error?: string;
  };
  command?: string;
  device1?: string;
  device2?: string;
}

export interface PacketData {
  source_ip: string;
  dest_ip: string;
  source_port: number;
  dest_port: number;
  protocol: string;
}

export interface SaveStateData {
  devices: Device[];
  connections: {
    device1: string;
    device2: string;
  }[];
}

export interface ConnectionsResponse {
  devices?: Device[];
  connections: {
    device1: string;
    device2: string;
  }[];
}
