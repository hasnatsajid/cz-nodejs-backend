--
-- PostgreSQL database dump
--

-- Dumped from database version 16.0
-- Dumped by pg_dump version 16.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: account_status_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.account_status_enum AS ENUM (
    'active',
    'suspended',
    'trial',
    'pending',
    'expired',
    'cancelled',
    'overdue'
);


ALTER TYPE public.account_status_enum OWNER TO postgres;

--
-- Name: billing_cycle; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.billing_cycle AS ENUM (
    'monthly',
    'yearly',
    'lifetime'
);


ALTER TYPE public.billing_cycle OWNER TO postgres;

--
-- Name: notification_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.notification_type AS ENUM (
    'info',
    'warning',
    'error',
    'alert'
);


ALTER TYPE public.notification_type OWNER TO postgres;

--
-- Name: plan_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.plan_type AS ENUM (
    'one_time',
    'subscription'
);


ALTER TYPE public.plan_type OWNER TO postgres;

--
-- Name: subscription_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.subscription_status AS ENUM (
    'active',
    'canceled',
    'expired'
);


ALTER TYPE public.subscription_status OWNER TO postgres;

--
-- Name: transaction_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.transaction_status AS ENUM (
    'success',
    'failed',
    'pending'
);


ALTER TYPE public.transaction_status OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id SERIAL NOT NULL PRIMARY KEY,
    user_id bigint NOT NULL,
    content text,
    is_read boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    type public.notification_type NOT NULL,
    CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: plans; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.plans (
    id SERIAL NOT NULL PRIMARY KEY,
    name character varying(50) NOT NULL,
    description text,
    type public.plan_type NOT NULL,
    price numeric(10,2) NOT NULL,
    billing_cycle public.billing_cycle,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.plans OWNER TO postgres;

--
-- Name: subscriptions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.subscriptions (
    id SERIAL NOT NULL PRIMARY KEY,
    user_id integer NOT NULL,
    plan_id integer NOT NULL,
    start_date timestamp without time zone,
    end_date timestamp without time zone,
    status public.subscription_status NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone,
    CONSTRAINT subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);


ALTER TABLE public.subscriptions OWNER TO postgres;

--
-- Name: transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.transactions (
    id SERIAL NOT NULL PRIMARY KEY,
    user_id integer NOT NULL,
    plan_id integer NOT NULL,
    amount numeric(10,2),
    transaction_date timestamp with time zone,
    status public.transaction_status,
    payment_method character varying(100),
    created_at timestamp without time zone,
    CONSTRAINT transactions_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES public.plans(id),
    CONSTRAINT transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);


ALTER TABLE public.transactions OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id SERIAL NOT NULL PRIMARY KEY,
    username VARCHAR(50) UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    refresh_token VARCHAR(255),
    full_name VARCHAR(255),
    profile_picture VARCHAR(255),
    account_status public.account_status_enum,
    ip_address inet,
    last_login timestamp with time zone,
    reset_token VARCHAR(255),
    is_2fa_enabled boolean DEFAULT false,
    is_email_verified boolean DEFAULT false,
    is_phone_verified boolean DEFAULT false,
    secret_ga text,
    phone VARCHAR(20)
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--


--
-- Name: plans plans_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--



--
-- PostgreSQL database dump complete
--

