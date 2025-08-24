import React, { useEffect, useRef, useState, useImperativeHandle } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
interface TerminalProps {
  onCommand(command: string): void;
  selectedDevice?: { id: string; name: string; interfaces: { [key: string]: string } };
}

export interface TerminalHandle {
  writeOutput: (message: string, type?: 'success' | 'error' | 'info') => void;
}


const Terminal = React.forwardRef<TerminalHandle, TerminalProps>(({ onCommand, selectedDevice }, ref) => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const [currentLine, setCurrentLine] = useState('');

  // Get the prompt string based on selected device
  const getPrompt = () => {
    if (selectedDevice && selectedDevice.interfaces) {
      const firstIp = Object.values(selectedDevice.interfaces)[0];
      return `${firstIp}$ `;
    }
    return '$ ';
  };

  useEffect(() => {
    if (terminalRef.current && !xtermRef.current) {
      const terminal = new XTerm({
        theme: {
          background: '#1e1e1e',
          foreground: '#ffffff',
          cursor: '#ffffff',
        },
        fontSize: 14,
        fontFamily: 'Consolas, "Courier New", monospace',
        cursorBlink: true,
      });

      const fitAddon = new FitAddon();
      terminal.loadAddon(fitAddon);
      
      terminal.open(terminalRef.current);
      fitAddon.fit();

      terminal.write('PacketWire Terminal\r\n');
      terminal.write(getPrompt());

      let currentCommand = '';

      terminal.onData((data) => {
        switch (data) {
          case '\u0003': // Ctrl+C
            terminal.write(`^C\r\n${getPrompt()}`);
            currentCommand = '';
            break;
          case '\r': // Enter
          case '\n':
            terminal.write('\r\n');
            if (currentCommand.trim()) {
              onCommand(currentCommand.trim());
            }
            currentCommand = '';
            terminal.write(getPrompt());
            break;
          case '\u007F': // Backspace
            if (currentCommand.length > 0) {
              currentCommand = currentCommand.slice(0, -1);
              terminal.write('\b \b');
            }
            break;
          default:
            if (data >= ' ' || data === '\t') {
              currentCommand += data;
              terminal.write(data);
            }
            break;
        }
      });

      xtermRef.current = terminal;
      fitAddonRef.current = fitAddon;

      const handleResize = () => {
        fitAddon.fit();
      };

      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        terminal.dispose();
      };
    }
  }, [onCommand, selectedDevice]);

  // Update prompt when selected device changes
  useEffect(() => {
    if (xtermRef.current && selectedDevice) {
      try {
        // Clear current line and write new prompt
        xtermRef.current.write(`\r\x1b[K${getPrompt()}`);
      } catch (error) {
        console.log('Terminal update error:', error);
      }
    }
  }, [selectedDevice, getPrompt]);

  const writeOutput = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    if (xtermRef.current) {
      const colors = {
        success: '\x1b[32m', // Green
        error: '\x1b[31m',   // Red
        info: '\x1b[36m',    // Cyan
      };
      const reset = '\x1b[0m';
      
      xtermRef.current.write(`${colors[type]}${message}${reset}\r\n${getPrompt()}`);
    }
  };

  // Expose writeOutput method to parent via ref
  useImperativeHandle(ref, () => ({
    writeOutput,
  }));

  return (
    <div 
      ref={terminalRef} 
      style={{ 
        height: '200px', 
        width: '100%',
        border: '1px solid #ccc',
        borderRadius: '4px'
      }} 
    />
  );
});

export default Terminal;
