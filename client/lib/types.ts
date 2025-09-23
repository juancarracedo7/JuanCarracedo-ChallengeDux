export type Estado = "ACTIVO" | "INACTIVO";

export interface User {
  id: string;
  username: string;
  estado: Estado;
  sector: number;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiUser {
  id: string | number;
  estado: string;
  sector: string | number;
  usuario?: string;
  username?: string;
  nombre?: string;
  name?: string;
}
