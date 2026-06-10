"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // export const up = async (queryInterface, Sequelize) => {
    // Create the enum type
    await queryInterface.sequelize.query(`
    CREATE TYPE public.account_status_enum AS ENUM (
      'active',
      'suspended',
      'trial',
      'pending',
      'expired',
      'cancelled',
      'overdue'
    );
  `);

    await queryInterface.sequelize.query(`
    CREATE TYPE public.billing_cycle AS ENUM (
    'monthly',
    'yearly',
    'lifetime'
    );
  `);

    await queryInterface.sequelize.query(`
    CREATE TYPE public.notification_type AS ENUM (
    'info',
    'warning',
    'error',
    'alert'
    );
  `);

    await queryInterface.sequelize.query(`
    CREATE TYPE public.plan_type AS ENUM (
    'one_time',
    'subscription'
    );
  `);

    await queryInterface.sequelize.query(`
    CREATE TYPE public.subscription_status AS ENUM (
    'active',
    'canceled',
    'expired'
    );
  `);

    await queryInterface.sequelize.query(`
    CREATE TYPE public.transaction_status AS ENUM (
    'success',
    'failed',
    'pending'
    );
  `);

    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */

    // Alter the type owner (if necessary)
    await queryInterface.sequelize.query(`
      ALTER TYPE public.account_status_enum OWNER TO postgres;
    `);

    await queryInterface.sequelize.query(`
      ALTER TYPE public.billing_cycle OWNER TO postgres;
    `);

    await queryInterface.sequelize.query(`
      ALTER TYPE public.notification_type OWNER TO postgres;
    `);

    await queryInterface.sequelize.query(`
      ALTER TYPE public.plan_type OWNER TO postgres;
    `);

    await queryInterface.sequelize.query(`
      ALTER TYPE public.subscription_status OWNER TO postgres;
    `);

    await queryInterface.sequelize.query(`
      ALTER TYPE public.transaction_status OWNER TO postgres;
    `);
  },

  down: async (queryInterface, Sequelize) => {
    // export const down = async (queryInterface, Sequelize) => {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    // Drop the enum type (if necessary)
    await queryInterface.sequelize.query(`
    DROP TYPE public.account_status_enum;
  `);

    await queryInterface.sequelize.query(`
    DROP TYPE public.billing_cycle;
  `);

    await queryInterface.sequelize.query(`
    DROP TYPE public.notification_type;
  `);

    await queryInterface.sequelize.query(`
    DROP TYPE public.plan_type;
  `);

    await queryInterface.sequelize.query(`
    DROP TYPE public.subscription_status;
  `);

    await queryInterface.sequelize.query(`
    DROP TYPE public.transaction_status;
  `);
  },
};
