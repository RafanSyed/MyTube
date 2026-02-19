"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("packs", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4
      },
      type: {
        type: Sequelize.ENUM("CHANNEL_PACK", "TOPIC_PACK"),
        allowNull: false
      },
      name: {
        type: Sequelize.STRING(120),
        allowNull: false
      },
      data: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: {}
      },
      createdAt: { allowNull: false, type: Sequelize.DATE },
      updatedAt: { allowNull: false, type: Sequelize.DATE }
    });

    await queryInterface.addIndex("packs", ["type", "name"], {
      unique: true,
      name: "packs_type_name_unique"
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("packs");
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_packs_type";');
  }
};
