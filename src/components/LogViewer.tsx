import React from 'react';

interface LogEntry {
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'warning';
}

interface LogViewerProps {
  logs: LogEntry[];
}

const LogViewer: React.FC<LogViewerProps> = ({ logs }) => {
  const getLogClassName = (type: LogEntry['type']) => {
    return `log-entry log-${type}`;
  };

  return (
    <div className="log-viewer">
      <div className="log-container">
        {logs.length === 0 ? (
          <div className="log-entry log-info">No logs yet...</div>
        ) : (
          logs.map((log, index) => (
            <div key={index} className={getLogClassName(log.type)}>
              <span className="log-timestamp">{log.timestamp}</span>
              <span className="log-message">{log.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LogViewer;
