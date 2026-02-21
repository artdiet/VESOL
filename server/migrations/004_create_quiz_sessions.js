/**
 * Create quiz_sessions table — completed quiz results.
 */

export function up(knex) {
  return knex.schema.createTable('quiz_sessions', (table) => {
    table.increments('id').primary();
    table.integer('teacher_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    table.integer('student_id').unsigned().nullable()
      .references('id').inTable('students').onDelete('SET NULL');
    table.integer('template_id').unsigned().nullable()
      .references('id').inTable('quiz_templates').onDelete('SET NULL');
    table.text('question_types').notNullable(); // JSON: actual sequence used
    table.integer('correct_count').notNullable();
    table.integer('total_count').notNullable();
    table.float('average_time').nullable(); // seconds
    table.timestamp('completed_at').defaultTo(knex.fn.now());
  });
}

export function down(knex) {
  return knex.schema.dropTableIfExists('quiz_sessions');
}
