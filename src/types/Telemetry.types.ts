export interface Telemetry {
  deviceId: string;
  spaceId?: string;
  occupancy?: number;
  temperature?: number;
  humidity?: number;
  battery?: number;
  status?: string;
  updatedAt?: string;
};
