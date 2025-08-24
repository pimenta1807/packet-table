import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Node,
  Edge,
  Connection,
  ConnectionMode,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import SimpleTerminal, { TerminalHandle } from './components/SimpleTerminal';
import PacketSender from './components/PacketSender';
import LogViewer from './components/LogViewer';
import AddDeviceModal from './components/AddDeviceModal';
import WebSocketManager from './utils/WebSocketManager';
import './App.css';

interface Device {
  id: string;
  name: string;
  interfaces: { 
    [key: string]: {
      ips: string[];
      mac: string;
    }
  };
}

interface LogEntry {
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'warning';
}

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

let nodeId = 0;
const getId = () => `device_${nodeId++}`;

function App() {
  const terminalRef = useRef<TerminalHandle>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [devices, setDevices] = useState<Device[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('');
  const [isAddDeviceModalOpen, setIsAddDeviceModalOpen] = useState(false);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const [isReactFlowReady, setIsReactFlowReady] = useState(false);
  const wsRef = useRef<WebSocketManager | null>(null);

  useEffect(() => {
    wsRef.current = new WebSocketManager('ws://localhost:8000/ws');
    
    wsRef.current.onMessage = (data: string) => {
      const message = JSON.parse(data);
      handleWebSocketMessage(message);
    };

    wsRef.current.connect();

    return () => {
      wsRef.current?.disconnect();
    };
  }, []);

  // Separate useEffect to load state after component is fully mounted
  useEffect(() => {
    const loadInitialState = async () => {
      try {
        // Add a small delay to ensure ReactFlow is ready
        await new Promise(resolve => setTimeout(resolve, 1000));
        await loadState();
      } catch (error) {
        console.log('No initial state to load');
      }
    };
    
    loadInitialState();
  }, []);

  useEffect(() => {
    if (devices.length > 0 && !selectedDevice) {
      setSelectedDevice(devices[0].id);
    }
  }, [devices, selectedDevice]);

  // Custom handler to track node position changes
  const handleNodesChange = useCallback((changes: any) => {
    onNodesChange(changes);
    
    changes.forEach((change: any) => {
      if (change.type === 'position' && change.position) {
        setDevices(prev => prev.map(device => 
          device.id === change.id 
            ? { ...device, position: change.position }
            : device
        ));
      }
    });
  }, [onNodesChange]);

  const handleWebSocketMessage = (message: any) => {
    switch (message.type) {
      case 'device_created':
        setDevices(prev => [...prev, message.device]);
        addLog(`Device ${message.device.name} created`, 'success');
        break;
      case 'device_deleted':
        setDevices(prev => prev.filter(d => d.id !== message.device_id));
        addLog(`Device deleted`, 'info');
        break;
      case 'packet_sent':
        addLog(`Packet sent: ${message.packet.source_ip} -> ${message.packet.dest_ip}`, 'info');
        if (message.logs) {
          message.logs.forEach((log: string) => addLog(log, 'info'));
        }
        break;
      case 'iptables_result':
        if (message.result.success) {
          addLog(`Rule added: ${message.command}`, 'success');
          terminalRef.current?.writeOutput(`✓ Rule added successfully: ${message.command}`, 'success');
        } else {
          addLog(`Error: ${message.result.error}`, 'error');
          terminalRef.current?.writeOutput(`✗ Error: ${message.result.error}`, 'error');
        }
        break;
      case 'connection_created':
        addLog(`Connection created between ${message.device1} and ${message.device2}`, 'success');
        break;
    }
  };

  const addLog = (message: string, type: LogEntry['type'] = 'info') => {
    const newLog: LogEntry = {
      timestamp: new Date().toLocaleTimeString(),
      message,
      type
    };
    setLogs(prev => [newLog, ...prev].slice(0, 100));
  };

  const onConnect = useCallback(
    (params: Edge | Connection) => {
      const newEdge = addEdge(params, edges);
      setEdges(newEdge);
      
      if (wsRef.current && params.source && params.target) {
        wsRef.current.send({
          type: 'create_connection',
          device1: params.source,
          device2: params.target
        });
      }
    },
    [edges, setEdges]
  );

  const addDevice = async (name: string, ips: string) => {
    const id = getId();
    const ipList = ips.split(',').map(ip => ip.trim());
    const interfaces = ipList.reduce((acc, ip, index) => {
      acc[`eth${index}`] = {
        ips: [ip],
        mac: "" // Backend generates MAC addresses
      };
      return acc;
    }, {} as { [key: string]: { ips: string[]; mac: string } });

    const deviceData = {
      id,
      name,
      interfaces
    };

    // Add node to React Flow
    const newNode: Node = {
      id,
      type: 'default',
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: { 
        label: deviceData.name + ' (' + Object.values(deviceData.interfaces).map(iface => iface.ips.join(', ')).join(', ') + ')',
        device: deviceData
      },
      style: {
        background: '#fff',
        border: '2px solid #1a73e8',
        borderRadius: '10px',
        fontSize: '12px',
        fontWeight: 'bold',
        padding: '10px'
      }
    };

    setNodes(prev => [...prev, newNode]);

    // Create device in backend
    try {
      const response = await fetch('http://localhost:8000/devices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(deviceData),
      });

      if (!response.ok) {
        throw new Error('Failed to create device');
      }

      // Backend generates MAC addresses
      const createdDevice = await response.json();
      setDevices(prev => [...prev, createdDevice]);
      
    } catch (error) {
      console.error('Error creating device:', error);
      addLog('Failed to create device in backend', 'error');
      // Remove node if backend failed
      setNodes(prev => prev.filter(n => n.id !== id));
    }
  };

  const deleteDevice = async (deviceId: string) => {
    try {
      const response = await fetch(`http://localhost:8000/devices/${deviceId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Remove from React Flow
        setNodes(prev => prev.filter(n => n.id !== deviceId));
        setEdges(prev => prev.filter(e => e.source !== deviceId && e.target !== deviceId));
      }
    } catch (error) {
      console.error('Error deleting device:', error);
      addLog('Failed to delete device', 'error');
    }
  };

  const sendCommand = (command: string) => {
    if (!selectedDevice) {
      addLog('Please select a device first', 'warning');
      terminalRef.current?.writeOutput('Please select a device first', 'error');
      return;
    }

    if (wsRef.current) {
      wsRef.current.send({
        type: 'iptables_command',
        device_id: selectedDevice,
        command: command
      });
      
      // Show command being sent
      terminalRef.current?.writeOutput(`Sending command to ${selectedDevice}: ${command}`, 'info');
    }
  };

  const sendPacket = async (sourceIp: string, destIp: string, sourcePort: number, destPort: number, protocol: string) => {
    try {
      const response = await fetch('http://localhost:8000/packets/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          source_ip: sourceIp,
          dest_ip: destIp,
          source_port: sourcePort,
          dest_port: destPort,
          protocol: protocol
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send packet');
      }
    } catch (error) {
      console.error('Error sending packet:', error);
      addLog('Failed to send packet', 'error');
    }
  };

  const saveState = async () => {
    try {
      // Get current node positions from React Flow
      const currentNodes = reactFlowInstance?.getNodes() || nodes;
      
      // Update devices with current positions
      const devicesWithPositions = devices.map(device => {
        const node = currentNodes.find((n: Node) => n.id === device.id);
        return {
          ...device,
          position: node ? node.position : { x: 0, y: 0 }
        };
      });

      const stateData = {
        devices: devicesWithPositions,
        connections: edges.map(edge => ({
          device1: edge.source,
          device2: edge.target
        }))
      };

      console.log(stateData)
      const response = await fetch('http://localhost:8000/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(stateData),
      });

      if (!response.ok) {
        throw new Error('Failed to save state');
      }

      addLog('State saved successfully', 'success');
    } catch (error) {
      console.error('Error saving state:', error);
      addLog('Failed to save state', 'error');
    }
  };

  const loadState = async () => {
    try {
      // Load devices
      const devicesResponse = await fetch('http://localhost:8000/devices');
      if (!devicesResponse.ok) {
        if (devicesResponse.status === 404) {
          addLog('No saved devices found', 'info');
          return;
        }
        throw new Error('Failed to load devices');
      }
      const devicesData = await devicesResponse.json();

      // Load connections
      const connectionsResponse = await fetch('http://localhost:8000/connections');
      if (!connectionsResponse.ok) {
        if (connectionsResponse.status === 404) {
          addLog('No saved connections found', 'info');
          return;
        }
        throw new Error('Failed to load connections');
      }
      const connectionsData = await connectionsResponse.json();

      // Update devices state
      setDevices(devicesData);

      // Create nodes from devices
      const loadedNodes: Node[] = devicesData.map((device: any) => ({
        id: device.id,
        type: 'default',
        position: device.position || { x: Math.random() * 400, y: Math.random() * 400 },
        data: {
          label: device.name + ' (' + Object.values(device.interfaces).map((iface: any) => iface.ips.join(', ')).join(', ') + ')',
          device: device
        },
        style: {
          background: '#fff',
          border: '2px solid #1a73e8',
          borderRadius: '10px',
          fontSize: '12px',
          fontWeight: 'bold',
          padding: '10px'
        }
      }));

      // Create edges from connections
      const loadedEdges: Edge[] = connectionsData.connections.map((connection: any, index: number) => ({
        id: `edge-${index}`,
        source: connection.device1,
        target: connection.device2,
        type: 'default'
      }));

      // Update React Flow state
      setNodes(loadedNodes);
      setEdges(loadedEdges);

      // Update nodeId counter to avoid conflicts
      if (devicesData.length > 0) {
        nodeId = Math.max(0, ...devicesData.map((d: any) => {
          const match = d.id.match(/device_(\d+)/);
          return match ? parseInt(match[1]) : 0;
        })) + 1;
      }

      addLog(`Loaded ${devicesData.length} devices and ${connectionsData.connections.length} connections`, 'success');
    } catch (error) {
      console.error('Error loading state:', error);
      // Don't show error on initial load - it's normal to not have saved data
      if (error instanceof Error && !error.message.includes('Failed to load')) {
        addLog('Failed to load state', 'error');
      }
    }
  };

  return (
    <div className="app">
      <div className="header">
        <h1>PacketTable - Network Simulation</h1>
        <div className="controls">
          <button onClick={() => setIsAddDeviceModalOpen(true)} className="btn-primary">
            Add Device
          </button>
          <button onClick={saveState} className="btn-secondary">
            Save State
          </button>
          <button onClick={loadState} className="btn-secondary">
            Load State
          </button>
          <select 
            value={selectedDevice} 
            onChange={(e) => setSelectedDevice(e.target.value)}
            className="device-selector"
          >
            <option value="">Select Device</option>
            {devices.map(device => (
              <option key={device.id} value={device.id}>
                {device.name} ({Object.values(device.interfaces)[0]?.ips[0] || 'No IP'})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="main-content">
        <div className="network-view">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={handleNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            connectionMode={ConnectionMode.Loose}
          >
            <Controls />
            <MiniMap />
            <Background variant={"dots" as any} gap={12} size={1} />
          </ReactFlow>
        </div>

        <div className="side-panel">
          <div className="terminal-section">
            <h3>Terminal</h3>
            <SimpleTerminal 
              ref={terminalRef} 
              onCommand={sendCommand}
              selectedDevice={devices.find(device => device.id === selectedDevice)}
            />
          </div>

          <div className="packet-section">
            <h3>Send Packet</h3>
            <PacketSender onSendPacket={sendPacket} />
          </div>

          <div className="logs-section">
            <h3>Logs</h3>
            <LogViewer logs={logs} />
          </div>
        </div>
      </div>
      <AddDeviceModal
        isOpen={isAddDeviceModalOpen}
        onClose={() => setIsAddDeviceModalOpen(false)}
        onAddDevice={addDevice}
      />
    </div>
  );
}

export default App;
