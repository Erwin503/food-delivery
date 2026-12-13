import type { Knex } from 'knex';
import type { RouteTimingRow } from '../src/models/route.model';
import { routeTimingColumns } from '../src/utils/routeQueries';
import { readOneTimeRouteTimes, readRouteSchedule, weeklyScheduleFromOccurrence } from '../src/utils/routeSchedule';

export const config = { transaction: false };

interface RouteRow extends RouteTimingRow {
  id: number;
}

const selectRouteTimes = (connection: Knex) => connection<RouteRow>('routes')
  .select('id', ...routeTimingColumns(connection, 'routes'));

const hasGeneratedSchedule = (route: RouteRow): boolean => {
  if (route.schedule === null || route.departure_unix === null || route.acceptance_ends_unix === null) return false;

  const { departureAt, orderAcceptanceEndsAt } = readOneTimeRouteTimes(route);
  const original = weeklyScheduleFromOccurrence(departureAt, orderAcceptanceEndsAt);
  const current = readRouteSchedule(route.schedule);
  return current.weekdays.length === 1 && current.weekdays[0] === original.weekdays[0] &&
    current.departureTime === original.departureTime &&
    current.orderAcceptanceEndsTime === original.orderAcceptanceEndsTime &&
    (current.orderAcceptanceDaysBefore ?? 0) === (original.orderAcceptanceDaysBefore ?? 0);
};

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('routes', (table) => {
    table.json('schedule').nullable().alter();
  });

  await knex.transaction(async (trx) => {
    const migrated = await selectRouteTimes(trx)
      .where('schedule_migrated_from_legacy', true)
      .whereNotNull('schedule')
      .forUpdate();

    // On previously migrated databases, use the same BUSINESS_TIME_ZONE as the earlier migration.
    for (const route of migrated) {
      if (hasGeneratedSchedule(route)) {
        await trx('routes').where({ id: route.id }).update({ schedule: null });
      }
    }
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.transaction(async (trx) => {
    const routes = await selectRouteTimes(trx).whereNull('schedule').forUpdate();
    for (const route of routes) {
      const { departureAt, orderAcceptanceEndsAt } = readOneTimeRouteTimes(route);
      const schedule = weeklyScheduleFromOccurrence(departureAt, orderAcceptanceEndsAt);
      await trx('routes').where({ id: route.id }).update({
        schedule: JSON.stringify(schedule),
        schedule_migrated_from_legacy: true,
      });
    }
  });

  await knex.schema.alterTable('routes', (table) => {
    table.json('schedule').notNullable().alter();
  });
}
