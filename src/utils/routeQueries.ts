import type { Knex } from 'knex';

export const routeTimingColumns = (connection: Knex, table: string) => [
  `${table}.schedule`,
  connection.raw('UNIX_TIMESTAMP(??) as departure_unix', [`${table}.departure_at`]),
  connection.raw('UNIX_TIMESTAMP(??) as acceptance_ends_unix', [`${table}.order_acceptance_ends_at`]),
];
