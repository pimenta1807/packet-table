import { useState, useEffect, useCallback, useRef } from 'react';
import { WebSocketMessage, SaveStateData, ConnectionsResponse } from '../types';
import WebSocketManager from '../utils/WebSocketManager';

export const useWebSocket = (
  onDevicesUpdate: (devicesData: any[]) => void,
  onLog: (message: string, type?: 'info' | 'success' | 'error' | 'warning') => void
) => {
  const [isConnected, setIsConnected] = useState(false);
  const wsManagerRef = useRef<WebSocketManager | null>(null);

  useEffect(() => {
    const wsManager = new WebSocketManager('ws://localhost:8000/ws');
    wsManagerRef.current = wsManager;

    wsManager.onOpen = () => {
      setIsConnected(true);
      onLog('Connected to server', 'success');
    };

    wsManager.onClose = () => {
      setIsConnected(false);
      onLog('Desconnected from the server', 'warning');
    };

    wsManager.onError = () => {
      onLog('Error WebSocket', 'error');
    };

    wsManager.onMessage = (data: string) => {
      const message: WebSocketMessage = JSON.parse(data);
      switch (message.type) {
        case 'command_result':
          onLog(`${message.device}: ${message.data}`, 'info');
          break;
        case 'packet_data':
          onLog(`Packet: ${JSON.stringify(message.data)}`, 'info');
          break;
        case 'load_state':
          const loadData = message.data as SaveStateData;
          if (loadData.devices) {
            onDevicesUpdate(loadData.devices);
            onLog('Successfully loaded state', 'success');
          }
          break;
        case 'connections':
          const connectionsData = message.data as ConnectionsResponse;
          if (connectionsData.devices) {
            onDevicesUpdate(connectionsData.devices);
            onLog('Devices updated', 'info');
          }
          break;
        default:
          onLog(`Message received: ${JSON.stringify(message)}`, 'info');
      }
    };

    wsManager.connect();

    return () => {
      wsManager.disconnect();
    };
  }, [onDevicesUpdate, onLog]);

  const sendCommand = useCallback((deviceId: string, command: string) => {
    if (wsManagerRef.current) {
      wsManagerRef.current.send({
        type: 'command',
        device: deviceId,
        data: command
      });
    }
  }, []);

  const saveState = useCallback((devicesData: any[]) => {
    if (wsManagerRef.current) {
      wsManagerRef.current.send({
        type: 'save_state',
        data: { devices: devicesData }
      });
      onLog('State saved', 'success');
    }
  }, [onLog]);

  const loadState = useCallback(() => {
    if (wsManagerRef.current) {
      wsManagerRef.current.send({
        type: 'load_state'
      });
    }
  }, []);

  const getConnections = useCallback(() => {
    if (wsManagerRef.current) {
      wsManagerRef.current.send({
        type: 'get_connections'
      });
    }
  }, []);

  return {
    isConnected,
    sendCommand,
    saveState,
    loadState,
    getConnections
  };
};
