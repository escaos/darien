export interface Space {
  id: string;
  name: string;
  description?: string;
  capacity?: number;
  location?: string;
  amenities?: string[];
  available?: boolean;
  status?: string;
};
