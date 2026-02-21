/**
 * Create session_answers table — per-question answer log.
 */

export function up(knex) {
  return knex.schema.createTable('session_answers', (table) => {
    table.increments('id').primary();
    table.integer('session_id').unsigned().notNullable()
      .references('id').inTable('quiz_sessions').onDelete('CASCADE');
    table.integer('question_index').notNullable(); // position in quiz (0-based)
    table.integer('type_id').notNullable();        // question type 1-13
    table.boolean('correct').notNullable();
    table.float('time_seconds').nullable();
  });
}

export function down(knex) {
  return knex.schema.dropTableIfExists('session_answers');
}
