/**
 * Create students table — names linked to teacher accounts.
 * Students are minors; store display name only, no PII.
 */

export function up(knex) {
  return knex.schema.createTable('students', (table) => {
    table.increments('id').primary();
    table.integer('teacher_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    table.string('name').notNullable();
    table.integer('grade').defaultTo(3);
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
}

export function down(knex) {
  return knex.schema.dropTableIfExists('students');
}
