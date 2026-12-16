import { SoftDeleteColumns } from './common.model';

export interface WeeklyRouteSchedule {
  weekdays: number[];
  departureTime: string;
  orderAcceptanceEndsTime: string;
  orderAcceptanceDaysBefore?: number;
}

export interface RouteTimingRow {
  schedule: WeeklyRouteSchedule | string | null;
  departure_unix: number | string | null;
  acceptance_ends_unix: number | string | null;
}

export interface RouteModel extends SoftDeleteColumns, RouteTimingRow {
  id: number;
  name: string;
  description: string | null;
}
