--
-- PostgreSQL database dump
--

\restrict lzbs28ATUDr24enOHv5bPU2R4TXv9JFC59Dq8367vryr12Uc619cOegtzMq5CGc

-- Dumped from database version 16.9 (415ebe8)
-- Dumped by pg_dump version 16.10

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
-- Name: active_rewards; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.active_rewards (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    spin_id character varying NOT NULL,
    reward_label text NOT NULL,
    reward_emoji text,
    reward_image_url text,
    reward_effect text,
    activated_at timestamp without time zone DEFAULT now() NOT NULL,
    expires_at timestamp without time zone,
    is_expired boolean DEFAULT false NOT NULL,
    display_priority integer DEFAULT 0 NOT NULL
);


--
-- Name: app_sections; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.app_sections (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    key text NOT NULL,
    title text NOT NULL,
    url text NOT NULL,
    icon text NOT NULL,
    custom_icon_url text,
    is_visible boolean DEFAULT true NOT NULL,
    display_order integer NOT NULL,
    can_hide boolean DEFAULT true NOT NULL,
    has_separator_after boolean DEFAULT false NOT NULL
);


--
-- Name: backups; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.backups (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    csv_content text NOT NULL,
    file_size integer NOT NULL,
    is_auto_backup boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: calendar_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.calendar_events (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    date timestamp without time zone NOT NULL,
    "time" text NOT NULL,
    category_id character varying,
    subcategory_id character varying,
    point_type text NOT NULL,
    points integer DEFAULT 1 NOT NULL,
    xp real DEFAULT 10 NOT NULL,
    completed boolean DEFAULT false NOT NULL,
    timer_status text DEFAULT 'idle'::text NOT NULL,
    timer_elapsed_seconds integer DEFAULT 0 NOT NULL,
    timer_started_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    completed_at timestamp without time zone
);


--
-- Name: categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categories (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    emoji text,
    image_url text,
    color text NOT NULL,
    default_xp real DEFAULT 10 NOT NULL
);


--
-- Name: chart_configs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chart_configs (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    key text NOT NULL,
    name text NOT NULL,
    description text,
    chart_type text NOT NULL,
    layout jsonb NOT NULL,
    is_visible boolean DEFAULT true NOT NULL,
    display_order integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: chart_data_sources; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chart_data_sources (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    chart_id character varying NOT NULL,
    source_key text NOT NULL,
    source_type text NOT NULL,
    query_params jsonb,
    transform_pipeline jsonb,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: chart_field_mappings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chart_field_mappings (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    chart_id character varying NOT NULL,
    series_id character varying,
    data_source_id character varying,
    parameter text NOT NULL,
    binding_expression text NOT NULL,
    aggregation text DEFAULT 'none'::text,
    formatter text,
    filter_condition jsonb,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: chart_series; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chart_series (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    chart_id character varying NOT NULL,
    data_source_id character varying,
    series_key text NOT NULL,
    label text NOT NULL,
    renderer_options jsonb,
    display_order integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: dashboard_charts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.dashboard_charts (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    key text NOT NULL,
    title text NOT NULL,
    is_visible boolean DEFAULT true NOT NULL,
    display_order integer NOT NULL,
    can_hide boolean DEFAULT true NOT NULL
);


--
-- Name: debt_payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.debt_payments (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    debt_id character varying NOT NULL,
    amount real NOT NULL,
    payment_date timestamp without time zone NOT NULL,
    note text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: debts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.debts (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    amount real NOT NULL,
    object text NOT NULL,
    date timestamp without time zone NOT NULL,
    total_paid real DEFAULT 0 NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    currency text DEFAULT '€'::text NOT NULL,
    type text DEFAULT 'owed'::text NOT NULL,
    progress_color_start text DEFAULT '#10b981'::text NOT NULL,
    progress_color_end text DEFAULT '#3b82f6'::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: dose_options; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.dose_options (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    display_order integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: evolution_stages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.evolution_stages (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    image_url text,
    portrait_url text,
    emoji text,
    xp_threshold real NOT NULL,
    "order" integer NOT NULL,
    custom_font_url text,
    gradient_color1 text DEFAULT '#9333ea'::text,
    gradient_color2 text DEFAULT '#06b6d4'::text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: medication_type_doses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medication_type_doses (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    medication_type_id character varying NOT NULL,
    dose_option_id character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: medication_types; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medication_types (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    image_url text,
    color text DEFAULT '#10b981'::text,
    composition text,
    prescription text,
    reference_doses text,
    intake_tracking text,
    additional_details text,
    display_order integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: medications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medications (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    medication_date timestamp without time zone NOT NULL,
    medication_type_id character varying NOT NULL,
    dose text NOT NULL,
    notes text,
    point_type text DEFAULT 'ticket'::text NOT NULL,
    points integer DEFAULT 1 NOT NULL,
    xp real DEFAULT 5 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: notes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notes (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    content text NOT NULL,
    category_id character varying,
    subcategory_id character varying,
    is_favorite boolean DEFAULT false NOT NULL,
    time_spent integer DEFAULT 0 NOT NULL,
    archived_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: rewards; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rewards (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    emoji text,
    image_url text,
    name text NOT NULL,
    cost integer NOT NULL,
    point_type text NOT NULL,
    color text NOT NULL,
    xp real DEFAULT 5 NOT NULL,
    is_infinite boolean DEFAULT false NOT NULL,
    max_quantity integer,
    current_quantity integer,
    progress integer DEFAULT 0 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    is_progression_enabled boolean DEFAULT false NOT NULL,
    progression_current integer DEFAULT 0 NOT NULL,
    progression_goal integer,
    progression_color_1 text DEFAULT '#3b82f6'::text,
    progression_color_2 text DEFAULT '#8b5cf6'::text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: saved_task_subtasks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.saved_task_subtasks (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    saved_task_id character varying NOT NULL,
    title text NOT NULL,
    category_id character varying,
    subcategory_id character varying,
    point_type text NOT NULL,
    points integer DEFAULT 1 NOT NULL,
    xp real DEFAULT 10 NOT NULL,
    display_order integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: saved_tasks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.saved_tasks (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    category_id character varying,
    subcategory_id character varying,
    point_type text NOT NULL,
    points integer DEFAULT 1 NOT NULL,
    xp real DEFAULT 10 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.settings (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    key text NOT NULL,
    value jsonb NOT NULL
);


--
-- Name: sleep_sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sleep_sessions (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    sleep_date timestamp without time zone NOT NULL,
    start_time text NOT NULL,
    end_time text NOT NULL,
    sleep_quality integer NOT NULL,
    wake_quality integer NOT NULL,
    day_energy integer NOT NULL,
    time_to_fall_asleep integer,
    time_to_wake_up integer,
    drowsiness_level integer,
    notes text,
    point_type text DEFAULT 'ticket'::text NOT NULL,
    points integer DEFAULT 1 NOT NULL,
    xp real DEFAULT 5 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: subcategories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.subcategories (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    category_id character varying NOT NULL,
    emoji text,
    image_url text,
    color text NOT NULL,
    default_xp real DEFAULT 10 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: subtask_notes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.subtask_notes (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    subtask_id character varying NOT NULL,
    content text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: subtasks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.subtasks (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    parent_task_id character varying NOT NULL,
    title text NOT NULL,
    category_id character varying,
    subcategory_id character varying,
    point_type text NOT NULL,
    points integer DEFAULT 1 NOT NULL,
    xp real DEFAULT 10 NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    timer_status text DEFAULT 'idle'::text NOT NULL,
    timer_elapsed_seconds integer DEFAULT 0 NOT NULL,
    timer_started_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    completed_at timestamp without time zone,
    display_order integer DEFAULT 0 NOT NULL
);


--
-- Name: tasks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tasks (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    category_id character varying,
    subcategory_id character varying,
    point_type text NOT NULL,
    points integer DEFAULT 1 NOT NULL,
    xp real DEFAULT 10 NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    timer_status text DEFAULT 'idle'::text NOT NULL,
    timer_elapsed_seconds integer DEFAULT 0 NOT NULL,
    timer_started_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    completed_at timestamp without time zone
);


--
-- Name: wallet_transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wallet_transactions (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    type text NOT NULL,
    point_type text NOT NULL,
    amount integer NOT NULL,
    source text NOT NULL,
    source_id character varying,
    category_id character varying,
    subcategory_id character varying,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: wheel_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wheel_items (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    emoji text,
    image_url text,
    color text NOT NULL,
    effect text,
    xp real DEFAULT 3 NOT NULL,
    rarity_name text,
    percentage real DEFAULT 10 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: wheel_spins; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wheel_spins (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    wheel_item_id character varying NOT NULL,
    outcome_label text NOT NULL,
    outcome_emoji text,
    outcome_image_url text,
    outcome_color text NOT NULL,
    outcome_rarity text DEFAULT 'common'::text NOT NULL,
    multiplier integer DEFAULT 1 NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    stored_at timestamp without time zone,
    consumed_at timestamp without time zone,
    metadata jsonb
);


--
-- Name: xp_stats; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.xp_stats (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    total_xp real DEFAULT 0 NOT NULL,
    current_level integer DEFAULT 0 NOT NULL,
    current_stage_id character varying,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Data for Name: active_rewards; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.active_rewards (id, spin_id, reward_label, reward_emoji, reward_image_url, reward_effect, activated_at, expires_at, is_expired, display_priority) FROM stdin;
\.


--
-- Data for Name: app_sections; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.app_sections (id, key, title, url, icon, custom_icon_url, is_visible, display_order, can_hide, has_separator_after) FROM stdin;
119a3527-f62d-47f8-8d63-7d91c335e77a	todo	To-Do List	/	CheckSquare	\N	t	0	t	f
859952e3-bcb0-434d-8e3f-f4086df40166	calendar	Calendar	/calendar	Calendar	\N	t	1	t	f
c7b47f7e-7351-4d4e-b07b-45c78906dd6d	saved-tasks	Save Tasks	/saved-tasks	Save	\N	t	2	t	f
ad91711e-0991-40b3-a6f9-8da9dc823d33	tasks-over	Tasks Over	/tasks-over	Skull	\N	t	3	t	f
47e27e3f-3abd-4623-818d-4454daabd92d	wallet	Dashboard	/wallet	TrendingUp	\N	t	4	t	f
54a6314e-5017-49c9-a828-8e9c11e27a0b	rewards	Rewards	/rewards	Trophy	\N	t	5	t	f
11c5eed3-d818-4068-9670-16674c9776a3	rewards-won	Win Prize	/rewards-won	PartyPopper	\N	t	6	t	f
9d46171f-b0fb-4f86-be4f-db684e9c6f7f	notes	Notes	/notes	MessageSquare	\N	t	7	t	f
6613b845-5ee8-4a9b-ae96-f071fa96f1b4	debts	Dettes	/debts	DollarSign	\N	t	8	t	f
7d32bba5-b40a-4959-b50a-1a274e7722cc	pils	Santé	/pils	Cross	\N	t	9	t	f
719f178d-dace-4830-a421-1af926682ab8	settings	Settings	/settings	Settings	\N	t	10	f	f
\.


--
-- Data for Name: backups; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.backups (id, name, csv_content, file_size, is_auto_backup, created_at) FROM stdin;
\.


--
-- Data for Name: calendar_events; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.calendar_events (id, title, date, "time", category_id, subcategory_id, point_type, points, xp, completed, timer_status, timer_elapsed_seconds, timer_started_at, created_at, completed_at) FROM stdin;
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.categories (id, name, emoji, image_url, color, default_xp) FROM stdin;
\.


--
-- Data for Name: chart_configs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chart_configs (id, key, name, description, chart_type, layout, is_visible, display_order, created_at, updated_at) FROM stdin;
da58fc54-2557-40ee-a0fe-1c30b53e4be5	sommeil-tracking	Sommeil Tracking	Qualité relative du sommeil en fonction des taches effectués par jour	treemap	{"width": "100%", "showGrid": true, "showLegend": true}	t	0	2025-11-27 15:42:31.13201	2025-11-27 15:42:31.13201
\.


--
-- Data for Name: chart_data_sources; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chart_data_sources (id, chart_id, source_key, source_type, query_params, transform_pipeline, created_at) FROM stdin;
a1137902-69e7-4162-9690-056303c2a67f	da58fc54-2557-40ee-a0fe-1c30b53e4be5	ds-1	sleep_sessions	{}	[{"by": ["sleepQuality"], "op": "groupBy", "aggregations": {"value": "avg:sleepQuality"}}]	2025-11-27 15:42:31.176709
\.


--
-- Data for Name: chart_field_mappings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chart_field_mappings (id, chart_id, series_id, data_source_id, parameter, binding_expression, aggregation, formatter, filter_condition, created_at) FROM stdin;
76934405-d285-461c-8150-ecacdac23a70	da58fc54-2557-40ee-a0fe-1c30b53e4be5	\N	a1137902-69e7-4162-9690-056303c2a67f	nameField	sleepQuality	none	\N	\N	2025-11-27 15:42:31.219504
326c3704-29e0-4bf1-8d20-f9861bff431c	da58fc54-2557-40ee-a0fe-1c30b53e4be5	\N	a1137902-69e7-4162-9690-056303c2a67f	valueField	value	none	\N	\N	2025-11-27 15:42:31.219504
\.


--
-- Data for Name: chart_series; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chart_series (id, chart_id, data_source_id, series_key, label, renderer_options, display_order, created_at) FROM stdin;
\.


--
-- Data for Name: dashboard_charts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.dashboard_charts (id, key, title, is_visible, display_order, can_hide) FROM stdin;
\.


--
-- Data for Name: debt_payments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.debt_payments (id, debt_id, amount, payment_date, note, created_at) FROM stdin;
\.


--
-- Data for Name: debts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.debts (id, name, amount, object, date, total_paid, status, currency, type, progress_color_start, progress_color_end, created_at) FROM stdin;
\.


--
-- Data for Name: dose_options; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.dose_options (id, name, display_order, created_at) FROM stdin;
\.


--
-- Data for Name: evolution_stages; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.evolution_stages (id, name, image_url, portrait_url, emoji, xp_threshold, "order", custom_font_url, gradient_color1, gradient_color2, created_at) FROM stdin;
\.


--
-- Data for Name: medication_type_doses; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.medication_type_doses (id, medication_type_id, dose_option_id, created_at) FROM stdin;
\.


--
-- Data for Name: medication_types; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.medication_types (id, name, image_url, color, composition, prescription, reference_doses, intake_tracking, additional_details, display_order, created_at) FROM stdin;
\.


--
-- Data for Name: medications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.medications (id, medication_date, medication_type_id, dose, notes, point_type, points, xp, created_at) FROM stdin;
\.


--
-- Data for Name: notes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notes (id, title, content, category_id, subcategory_id, is_favorite, time_spent, archived_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: rewards; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.rewards (id, emoji, image_url, name, cost, point_type, color, xp, is_infinite, max_quantity, current_quantity, progress, is_active, is_progression_enabled, progression_current, progression_goal, progression_color_1, progression_color_2, created_at) FROM stdin;
\.


--
-- Data for Name: saved_task_subtasks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.saved_task_subtasks (id, saved_task_id, title, category_id, subcategory_id, point_type, points, xp, display_order, created_at) FROM stdin;
\.


--
-- Data for Name: saved_tasks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.saved_tasks (id, title, category_id, subcategory_id, point_type, points, xp, created_at) FROM stdin;
\.


--
-- Data for Name: settings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.settings (id, key, value) FROM stdin;
\.


--
-- Data for Name: sleep_sessions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sleep_sessions (id, sleep_date, start_time, end_time, sleep_quality, wake_quality, day_energy, time_to_fall_asleep, time_to_wake_up, drowsiness_level, notes, point_type, points, xp, created_at) FROM stdin;
\.


--
-- Data for Name: subcategories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.subcategories (id, name, category_id, emoji, image_url, color, default_xp, created_at) FROM stdin;
\.


--
-- Data for Name: subtask_notes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.subtask_notes (id, subtask_id, content, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: subtasks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.subtasks (id, parent_task_id, title, category_id, subcategory_id, point_type, points, xp, status, timer_status, timer_elapsed_seconds, timer_started_at, created_at, completed_at, display_order) FROM stdin;
\.


--
-- Data for Name: tasks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tasks (id, title, category_id, subcategory_id, point_type, points, xp, status, timer_status, timer_elapsed_seconds, timer_started_at, created_at, completed_at) FROM stdin;
\.


--
-- Data for Name: wallet_transactions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wallet_transactions (id, type, point_type, amount, source, source_id, category_id, subcategory_id, created_at) FROM stdin;
\.


--
-- Data for Name: wheel_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wheel_items (id, name, emoji, image_url, color, effect, xp, rarity_name, percentage, is_active, created_at) FROM stdin;
\.


--
-- Data for Name: wheel_spins; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wheel_spins (id, wheel_item_id, outcome_label, outcome_emoji, outcome_image_url, outcome_color, outcome_rarity, multiplier, status, created_at, stored_at, consumed_at, metadata) FROM stdin;
\.


--
-- Data for Name: xp_stats; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.xp_stats (id, total_xp, current_level, current_stage_id, updated_at) FROM stdin;
cb2fbd91-ce57-4e6b-a397-5e99bba9aed4	0	0	\N	2025-11-27 14:40:39.471399
\.


--
-- Name: active_rewards active_rewards_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.active_rewards
    ADD CONSTRAINT active_rewards_pkey PRIMARY KEY (id);


--
-- Name: app_sections app_sections_key_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.app_sections
    ADD CONSTRAINT app_sections_key_unique UNIQUE (key);


--
-- Name: app_sections app_sections_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.app_sections
    ADD CONSTRAINT app_sections_pkey PRIMARY KEY (id);


--
-- Name: backups backups_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.backups
    ADD CONSTRAINT backups_pkey PRIMARY KEY (id);


--
-- Name: calendar_events calendar_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calendar_events
    ADD CONSTRAINT calendar_events_pkey PRIMARY KEY (id);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: chart_configs chart_configs_key_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_configs
    ADD CONSTRAINT chart_configs_key_unique UNIQUE (key);


--
-- Name: chart_configs chart_configs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_configs
    ADD CONSTRAINT chart_configs_pkey PRIMARY KEY (id);


--
-- Name: chart_data_sources chart_data_sources_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_data_sources
    ADD CONSTRAINT chart_data_sources_pkey PRIMARY KEY (id);


--
-- Name: chart_field_mappings chart_field_mappings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_field_mappings
    ADD CONSTRAINT chart_field_mappings_pkey PRIMARY KEY (id);


--
-- Name: chart_series chart_series_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_series
    ADD CONSTRAINT chart_series_pkey PRIMARY KEY (id);


--
-- Name: dashboard_charts dashboard_charts_key_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dashboard_charts
    ADD CONSTRAINT dashboard_charts_key_unique UNIQUE (key);


--
-- Name: dashboard_charts dashboard_charts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dashboard_charts
    ADD CONSTRAINT dashboard_charts_pkey PRIMARY KEY (id);


--
-- Name: debt_payments debt_payments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.debt_payments
    ADD CONSTRAINT debt_payments_pkey PRIMARY KEY (id);


--
-- Name: debts debts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.debts
    ADD CONSTRAINT debts_pkey PRIMARY KEY (id);


--
-- Name: dose_options dose_options_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dose_options
    ADD CONSTRAINT dose_options_pkey PRIMARY KEY (id);


--
-- Name: evolution_stages evolution_stages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.evolution_stages
    ADD CONSTRAINT evolution_stages_pkey PRIMARY KEY (id);


--
-- Name: medication_type_doses medication_type_doses_medication_type_id_dose_option_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medication_type_doses
    ADD CONSTRAINT medication_type_doses_medication_type_id_dose_option_id_unique UNIQUE (medication_type_id, dose_option_id);


--
-- Name: medication_type_doses medication_type_doses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medication_type_doses
    ADD CONSTRAINT medication_type_doses_pkey PRIMARY KEY (id);


--
-- Name: medication_types medication_types_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medication_types
    ADD CONSTRAINT medication_types_pkey PRIMARY KEY (id);


--
-- Name: medications medications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medications
    ADD CONSTRAINT medications_pkey PRIMARY KEY (id);


--
-- Name: notes notes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notes
    ADD CONSTRAINT notes_pkey PRIMARY KEY (id);


--
-- Name: rewards rewards_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rewards
    ADD CONSTRAINT rewards_pkey PRIMARY KEY (id);


--
-- Name: saved_task_subtasks saved_task_subtasks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_task_subtasks
    ADD CONSTRAINT saved_task_subtasks_pkey PRIMARY KEY (id);


--
-- Name: saved_tasks saved_tasks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_tasks
    ADD CONSTRAINT saved_tasks_pkey PRIMARY KEY (id);


--
-- Name: settings settings_key_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.settings
    ADD CONSTRAINT settings_key_unique UNIQUE (key);


--
-- Name: settings settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.settings
    ADD CONSTRAINT settings_pkey PRIMARY KEY (id);


--
-- Name: sleep_sessions sleep_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sleep_sessions
    ADD CONSTRAINT sleep_sessions_pkey PRIMARY KEY (id);


--
-- Name: subcategories subcategories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subcategories
    ADD CONSTRAINT subcategories_pkey PRIMARY KEY (id);


--
-- Name: subtask_notes subtask_notes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subtask_notes
    ADD CONSTRAINT subtask_notes_pkey PRIMARY KEY (id);


--
-- Name: subtasks subtasks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subtasks
    ADD CONSTRAINT subtasks_pkey PRIMARY KEY (id);


--
-- Name: tasks tasks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_pkey PRIMARY KEY (id);


--
-- Name: wallet_transactions wallet_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_pkey PRIMARY KEY (id);


--
-- Name: wheel_items wheel_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wheel_items
    ADD CONSTRAINT wheel_items_pkey PRIMARY KEY (id);


--
-- Name: wheel_spins wheel_spins_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wheel_spins
    ADD CONSTRAINT wheel_spins_pkey PRIMARY KEY (id);


--
-- Name: xp_stats xp_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.xp_stats
    ADD CONSTRAINT xp_stats_pkey PRIMARY KEY (id);


--
-- Name: active_rewards active_rewards_spin_id_wheel_spins_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.active_rewards
    ADD CONSTRAINT active_rewards_spin_id_wheel_spins_id_fk FOREIGN KEY (spin_id) REFERENCES public.wheel_spins(id) ON DELETE CASCADE;


--
-- Name: calendar_events calendar_events_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calendar_events
    ADD CONSTRAINT calendar_events_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: calendar_events calendar_events_subcategory_id_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calendar_events
    ADD CONSTRAINT calendar_events_subcategory_id_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;


--
-- Name: chart_data_sources chart_data_sources_chart_id_chart_configs_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_data_sources
    ADD CONSTRAINT chart_data_sources_chart_id_chart_configs_id_fk FOREIGN KEY (chart_id) REFERENCES public.chart_configs(id) ON DELETE CASCADE;


--
-- Name: chart_field_mappings chart_field_mappings_chart_id_chart_configs_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_field_mappings
    ADD CONSTRAINT chart_field_mappings_chart_id_chart_configs_id_fk FOREIGN KEY (chart_id) REFERENCES public.chart_configs(id) ON DELETE CASCADE;


--
-- Name: chart_field_mappings chart_field_mappings_data_source_id_chart_data_sources_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_field_mappings
    ADD CONSTRAINT chart_field_mappings_data_source_id_chart_data_sources_id_fk FOREIGN KEY (data_source_id) REFERENCES public.chart_data_sources(id) ON DELETE CASCADE;


--
-- Name: chart_field_mappings chart_field_mappings_series_id_chart_series_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_field_mappings
    ADD CONSTRAINT chart_field_mappings_series_id_chart_series_id_fk FOREIGN KEY (series_id) REFERENCES public.chart_series(id) ON DELETE CASCADE;


--
-- Name: chart_series chart_series_chart_id_chart_configs_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_series
    ADD CONSTRAINT chart_series_chart_id_chart_configs_id_fk FOREIGN KEY (chart_id) REFERENCES public.chart_configs(id) ON DELETE CASCADE;


--
-- Name: chart_series chart_series_data_source_id_chart_data_sources_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_series
    ADD CONSTRAINT chart_series_data_source_id_chart_data_sources_id_fk FOREIGN KEY (data_source_id) REFERENCES public.chart_data_sources(id) ON DELETE CASCADE;


--
-- Name: debt_payments debt_payments_debt_id_debts_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.debt_payments
    ADD CONSTRAINT debt_payments_debt_id_debts_id_fk FOREIGN KEY (debt_id) REFERENCES public.debts(id) ON DELETE CASCADE;


--
-- Name: medication_type_doses medication_type_doses_dose_option_id_dose_options_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medication_type_doses
    ADD CONSTRAINT medication_type_doses_dose_option_id_dose_options_id_fk FOREIGN KEY (dose_option_id) REFERENCES public.dose_options(id) ON DELETE CASCADE;


--
-- Name: medication_type_doses medication_type_doses_medication_type_id_medication_types_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medication_type_doses
    ADD CONSTRAINT medication_type_doses_medication_type_id_medication_types_id_fk FOREIGN KEY (medication_type_id) REFERENCES public.medication_types(id) ON DELETE CASCADE;


--
-- Name: notes notes_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notes
    ADD CONSTRAINT notes_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: notes notes_subcategory_id_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notes
    ADD CONSTRAINT notes_subcategory_id_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;


--
-- Name: saved_task_subtasks saved_task_subtasks_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_task_subtasks
    ADD CONSTRAINT saved_task_subtasks_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: saved_task_subtasks saved_task_subtasks_saved_task_id_saved_tasks_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_task_subtasks
    ADD CONSTRAINT saved_task_subtasks_saved_task_id_saved_tasks_id_fk FOREIGN KEY (saved_task_id) REFERENCES public.saved_tasks(id) ON DELETE CASCADE;


--
-- Name: saved_task_subtasks saved_task_subtasks_subcategory_id_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_task_subtasks
    ADD CONSTRAINT saved_task_subtasks_subcategory_id_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;


--
-- Name: saved_tasks saved_tasks_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_tasks
    ADD CONSTRAINT saved_tasks_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: saved_tasks saved_tasks_subcategory_id_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_tasks
    ADD CONSTRAINT saved_tasks_subcategory_id_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;


--
-- Name: subcategories subcategories_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subcategories
    ADD CONSTRAINT subcategories_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: subtask_notes subtask_notes_subtask_id_subtasks_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subtask_notes
    ADD CONSTRAINT subtask_notes_subtask_id_subtasks_id_fk FOREIGN KEY (subtask_id) REFERENCES public.subtasks(id) ON DELETE CASCADE;


--
-- Name: subtasks subtasks_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subtasks
    ADD CONSTRAINT subtasks_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: subtasks subtasks_subcategory_id_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subtasks
    ADD CONSTRAINT subtasks_subcategory_id_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;


--
-- Name: tasks tasks_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: tasks tasks_subcategory_id_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_subcategory_id_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;


--
-- Name: wallet_transactions wallet_transactions_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: wallet_transactions wallet_transactions_subcategory_id_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_subcategory_id_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;


--
-- Name: wheel_spins wheel_spins_wheel_item_id_wheel_items_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wheel_spins
    ADD CONSTRAINT wheel_spins_wheel_item_id_wheel_items_id_fk FOREIGN KEY (wheel_item_id) REFERENCES public.wheel_items(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict lzbs28ATUDr24enOHv5bPU2R4TXv9JFC59Dq8367vryr12Uc619cOegtzMq5CGc

