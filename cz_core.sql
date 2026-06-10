--
-- PostgreSQL database dump
--

-- Dumped from database version 16.0
-- Dumped by pg_dump version 16.0

-- Started on 2024-08-04 15:21:41 PKT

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

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 216 (class 1259 OID 71296)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying(50),
    email character varying(100) NOT NULL,
    password character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    refresh_token character varying(255),
    full_name character varying(255)
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 215 (class 1259 OID 71295)
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- TOC entry 3602 (class 0 OID 0)
-- Dependencies: 215
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- TOC entry 3443 (class 2604 OID 71299)
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- TOC entry 3596 (class 0 OID 71296)
-- Dependencies: 216
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, username, email, password, created_at, updated_at, refresh_token, full_name) FROM stdin;
5	testdoe	test@doe.com	$2b$10$HJZdOG9BQAILojGOoZJNH..5Kb076hPAiGzilH9GVGkRet6hSeHFS	2024-08-02 19:55:15.73493	2024-08-02 19:55:15.73493	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InRlc3RAZG9lLmNvbSIsImlhdCI6MTcyMjY3NTMxMywiZXhwIjoxNzIzMjgwMTEzfQ.MvRgptDIA8YK15g-bfYpW0ZXjiQolkX9FQAQBO-0-X0	\N
11	\N	hello@world.com	$2b$10$t8tI6TIxE2j46OZZLM.WEuzKf8RxXKuJTcgjcGdF1md7B02.ti7Vm	2024-08-03 21:55:17.574755	2024-08-03 21:55:17.574755	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImhlbGxvQHdvcmxkLmNvbSIsImlhdCI6MTcyMjcwNDExNywiZXhwIjoxNzIzMzA4OTE3fQ.lD25zoPI4-oR9f5oD896mV6v4ZN-4Kfd6uQBy1Y4Mjg	hell ya
12	\N	hello@bro.com	$2b$10$LoEVonIeU3TeWKouZxATQOHm1Y5vZ9MPGhG1DyVMEfAmd5kptGWn6	2024-08-04 01:12:40.522791	2024-08-04 01:12:40.522791	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImhlbGxvQGJyby5jb20iLCJpYXQiOjE3MjI3MTU5NjAsImV4cCI6MTcyMzMyMDc2MH0.givmBINGhdXqqdD7IH_DAeIDNQfZN6RX4hWaZy4bL1c	hello bro
\.


--
-- TOC entry 3603 (class 0 OID 0)
-- Dependencies: 215
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 12, true);


--
-- TOC entry 3447 (class 2606 OID 71307)
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- TOC entry 3449 (class 2606 OID 71303)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- TOC entry 3451 (class 2606 OID 71305)
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


-- Completed on 2024-08-04 15:21:41 PKT

--
-- PostgreSQL database dump complete
--

