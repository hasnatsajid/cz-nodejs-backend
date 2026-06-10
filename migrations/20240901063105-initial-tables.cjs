"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      CREATE TABLE users (
      id SERIAL NOT NULL PRIMARY KEY,
      username VARCHAR(100) UNIQUE,
      email VARCHAR(100) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
      updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
      refresh_token VARCHAR(255),
      full_name VARCHAR(255),
      profile_picture VARCHAR(255),
      account_status account_status_enum,
      ip_address inet,
      last_login timestamp with time zone,
      reset_token VARCHAR(255),
      is_2fa_enabled boolean DEFAULT false,
      is_email_verified boolean DEFAULT false,
      is_phone_verified boolean DEFAULT false,
      secret_ga text,
      phone VARCHAR(20)
      );
      `);

    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX idx_users_username ON users(username);
      CREATE UNIQUE INDEX idx_users_email ON users(email);
      `);

    await queryInterface.sequelize.query(`
    CREATE TABLE notifications (
    id SERIAL NOT NULL PRIMARY KEY,
    user_id bigint NOT NULL,
    content text,
    is_read boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    type notification_type NOT NULL,
    CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
    );
    `);

    await queryInterface.sequelize.query(`
    CREATE TABLE plans (
    id SERIAL NOT NULL PRIMARY KEY,
    name character varying(50) NOT NULL,
    description text,
    type plan_type NOT NULL,
    price numeric(10,2) NOT NULL,
    billing_cycle billing_cycle,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
    );
    `);

    await queryInterface.sequelize.query(`
    CREATE TABLE subscriptions (
    id SERIAL NOT NULL PRIMARY KEY,
    user_id integer NOT NULL,
    plan_id integer NOT NULL,
    start_date timestamp without time zone,
    end_date timestamp without time zone,
    status subscription_status NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone,
    CONSTRAINT subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
    );
    `);

    await queryInterface.sequelize.query(`
    CREATE TABLE transactions (
    id SERIAL NOT NULL PRIMARY KEY,
    user_id integer NOT NULL,
    plan_id integer NOT NULL,
    amount numeric(10,2),
    transaction_date timestamp with time zone,
    status transaction_status,
    payment_method character varying(100),
    created_at timestamp without time zone,
    CONSTRAINT transactions_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES plans(id),
    CONSTRAINT transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
    );
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE users OWNER TO postgres;
      `);

    await queryInterface.sequelize.query(`
    ALTER TABLE notifications OWNER TO postgres;
    `);

    await queryInterface.sequelize.query(`
    ALTER TABLE plans OWNER TO postgres;
    `);

    await queryInterface.sequelize.query(`
    ALTER TABLE subscriptions OWNER TO postgres;
    `);

    await queryInterface.sequelize.query(`
    ALTER TABLE transactions OWNER TO postgres;
    `);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      DROP TABLE IF EXISTS notifications;
      `);

    await queryInterface.sequelize.query(`
      DROP TABLE IF EXISTS transactions;
        `);

    await queryInterface.sequelize.query(`
      DROP TABLE IF EXISTS plans;
      `);

    await queryInterface.sequelize.query(`
      DROP TABLE IF EXISTS subscriptions;
      `);

    await queryInterface.sequelize.query(`
      DROP TABLE IF EXISTS users;
        `);
  },
};
