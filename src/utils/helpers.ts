export const formatTimestamp = (timestamp?: string): string => {
  if (!timestamp) {
    return new Date().toLocaleTimeString();
  }
  return timestamp;
};

export const parseIPList = (ipString: string): string[] => {
  return ipString
    .split(',')
    .map(ip => ip.trim())
    .filter(ip => ip.length > 0);
};

export const validateIP = (ip: string): boolean => {
  const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (!ipRegex.test(ip)) return false;
  
  const parts = ip.split('.');
  return parts.every(part => {
    const num = parseInt(part, 10);
    return num >= 0 && num <= 255;
  });
};

export const validateIPList = (ips: string[]): boolean => {
  return ips.length > 0 && ips.every(validateIP);
};

export const generateUniqueId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};
