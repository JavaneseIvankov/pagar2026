'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // Add the column and its UNIQUE index in two steps: TiDB rejects
    // `ALTER TABLE ... ADD COLUMN ... UNIQUE` ("unsupported add column
    // constraint UNIQUE KEY"). The index keeps MySQL's default name.
    await queryInterface.addColumn('user', 'email', {
      type: Sequelize.STRING,
      allowNull: false,
    });
    await queryInterface.addIndex('user', ['email'], {
      name: 'email',
      unique: true,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeIndex('user', 'email');
    await queryInterface.removeColumn('user', 'email');
  }
};
