/**
 * Create quiz_templates table — saved quiz configurations.
 */

export function up(knex) {
  return knex.schema.createTable('quiz_templates', (table) => {
    table.increments('id').primary();
    table.integer('teacher_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    table.string('name').notNullable();
    table.text('question_types').notNullable(); // JSON array, e.g. [1,1,2,3,5]
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
}

export function down(knex) {
  return knex.schema.dropTableIfExists('quiz_templates');
}
