import { LogEntry } from '../types';

export class LogService {
  private static maxLogs = 100;

  static createLog(message: string, type: LogEntry['type'] = 'info'): LogEntry {
    return {
      timestamp: new Date().toLocaleTimeString(),
      message,
      type
    };
  }

  static addLogToArray(logs: LogEntry[], message: string, type: LogEntry['type'] = 'info'): LogEntry[] {
    const newLog = this.createLog(message, type);
    return [newLog, ...logs].slice(0, this.maxLogs);
  }

  static getLogTypeColor(type: LogEntry['type']): string {
    switch (type) {
      case 'error':
        return '#ff6b6b';
      case 'warning':
        return '#feca57';
      case 'success':
        return '#48ca7b';
      case 'info':
      default:
        return '#54a0ff';
    }
  }

  static formatLogMessage(log: LogEntry): string {
    return `[${log.timestamp}] ${log.message}`;
  }
}
