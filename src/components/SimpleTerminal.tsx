import React, { useImperativeHandle, useState } from 'react';

interface TerminalProps {
  onCommand(command: string): void;
  selectedDevice?: { 
    id: string; 
    name: string; 
    interfaces: { 
      [key: string]: {
        ips: string[];
        mac: string;
      }
    }; 
  } | null;
}

export interface TerminalHandle {
  writeOutput: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const SimpleTerminal = React.forwardRef<TerminalHandle, TerminalProps>(({ onCommand, selectedDevice }, ref) => {
  const [history, setHistory] = useState<string[]>(['PacketWire Terminal']);
  const [currentCommand, setCurrentCommand] = useState('');

  // Get the prompt string based on selected device
  const getPrompt = () => {
    if (selectedDevice && selectedDevice.interfaces) {
      const firstIp = Object.values(selectedDevice.interfaces)[0].ips[0];
      return `${firstIp}:$ `;
    }
    return '$ ';
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      const prompt = getPrompt();
      if (currentCommand.trim()) {
        setHistory(prev => [...prev, `${prompt}${currentCommand}`]);
        onCommand(currentCommand.trim());
      } else {
        setHistory(prev => [...prev, `${prompt}${currentCommand}`]);
      }
      setCurrentCommand('');
    }
  };

  const writeOutput = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const colorStyle = {
      success: { color: '#28a745' },
      error: { color: '#dc3545' },
      info: { color: '#17a2b8' },
    };
    
    setHistory(prev => [...prev, message]);
  };

  useImperativeHandle(ref, () => ({
    writeOutput,
  }));

  return (
    <div style={{ 
      backgroundColor: '#1e1e1e', 
      color: '#ffffff', 
      padding: '10px', 
      height: '200px', 
      overflowY: 'auto',
      fontFamily: 'Consolas, "Courier New", monospace',
      fontSize: '14px',
      border: '1px solid #ccc',
      borderRadius: '4px'
    }}>
      {history.map((line, index) => (
        <div key={index}>{line}</div>
      ))}
      <div style={{ display: 'flex' }}>
        <span>{getPrompt()}</span>
        <input
          type="text"
          value={currentCommand}
          onChange={(e) => setCurrentCommand(e.target.value)}
          onKeyPress={handleKeyPress}
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#ffffff',
            fontFamily: 'inherit',
            fontSize: 'inherit',
            flex: 1
          }}
          autoFocus
        />
      </div>
    </div>
  );
});

export default SimpleTerminal;
