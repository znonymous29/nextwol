export interface Device {
  id?: string;
  name: string;
  mac: string;
  description?: string;
  ip: string;
  isOnline?: boolean;
}
