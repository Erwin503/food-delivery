import type { WeeklyRouteSchedule } from '../models/route.model';

export interface RouteDto {
  id: number;
  name: string;
  departureAt: string;
  orderAcceptanceEndsAt: string;
  schedule?: WeeklyRouteSchedule & { timeZone: string };
  description: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  companies?: Array<{
    id: number;
    name: string;
  }>;
}

export interface CreateRouteDto {
  name: string;
  schedule: WeeklyRouteSchedule;
  description?: string | null;
  companyIds?: number[];
}

interface UpdateRouteFields {
  name?: string;
  description?: string | null;
  companyIds?: number[];
}

export type UpdateRouteDto = UpdateRouteFields & (
  | { schedule?: WeeklyRouteSchedule; departureAt?: never; orderAcceptanceEndsAt?: never }
  | { schedule?: never; departureAt?: string; orderAcceptanceEndsAt?: string }
);

export interface AssignRouteCompanyDto {
  companyId: number;
}
