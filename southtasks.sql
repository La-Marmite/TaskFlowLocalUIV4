--
-- PostgreSQL database dump
--

-- Dumped from database version 16.9
-- Dumped by pg_dump version 16.9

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
-- Name: active_rewards; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.active_rewards OWNER TO postgres;

--
-- Name: app_sections; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.app_sections OWNER TO postgres;

--
-- Name: backups; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.backups (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    csv_content text NOT NULL,
    file_size integer NOT NULL,
    is_auto_backup boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.backups OWNER TO postgres;

--
-- Name: calendar_events; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.calendar_events OWNER TO postgres;

--
-- Name: categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categories (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    emoji text,
    image_url text,
    color text NOT NULL,
    default_xp real DEFAULT 10 NOT NULL
);


ALTER TABLE public.categories OWNER TO postgres;

--
-- Name: debt_payments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.debt_payments (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    debt_id character varying NOT NULL,
    amount real NOT NULL,
    payment_date timestamp without time zone NOT NULL,
    note text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.debt_payments OWNER TO postgres;

--
-- Name: debts; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.debts OWNER TO postgres;

--
-- Name: dose_options; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dose_options (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    display_order integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.dose_options OWNER TO postgres;

--
-- Name: evolution_stages; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.evolution_stages OWNER TO postgres;

--
-- Name: medication_type_doses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.medication_type_doses (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    medication_type_id character varying NOT NULL,
    dose_option_id character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.medication_type_doses OWNER TO postgres;

--
-- Name: medication_types; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.medication_types OWNER TO postgres;

--
-- Name: medications; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.medications OWNER TO postgres;

--
-- Name: note_chats; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.note_chats (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    type text DEFAULT 'note'::text NOT NULL,
    emoji text,
    image_url text,
    color text,
    display_order integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.note_chats OWNER TO postgres;

--
-- Name: notes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notes (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    content text NOT NULL,
    type text DEFAULT 'note'::text NOT NULL,
    chat_id character varying,
    category_id character varying,
    subcategory_id character varying,
    xp real,
    due_date timestamp without time zone,
    priority text DEFAULT 'medium'::text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.notes OWNER TO postgres;

--
-- Name: rewards; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.rewards OWNER TO postgres;

--
-- Name: saved_task_subtasks; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.saved_task_subtasks OWNER TO postgres;

--
-- Name: saved_tasks; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.saved_tasks OWNER TO postgres;

--
-- Name: settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.settings (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    key text NOT NULL,
    value jsonb NOT NULL
);


ALTER TABLE public.settings OWNER TO postgres;

--
-- Name: sleep_sessions; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.sleep_sessions OWNER TO postgres;

--
-- Name: subcategories; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.subcategories OWNER TO postgres;

--
-- Name: subtask_notes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.subtask_notes (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    subtask_id character varying NOT NULL,
    content text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.subtask_notes OWNER TO postgres;

--
-- Name: subtasks; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.subtasks OWNER TO postgres;

--
-- Name: tasks; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.tasks OWNER TO postgres;

--
-- Name: wallet_transactions; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.wallet_transactions OWNER TO postgres;

--
-- Name: wheel_items; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.wheel_items OWNER TO postgres;

--
-- Name: wheel_spins; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.wheel_spins OWNER TO postgres;

--
-- Name: xp_stats; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.xp_stats (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    total_xp real DEFAULT 0 NOT NULL,
    current_level integer DEFAULT 0 NOT NULL,
    current_stage_id character varying,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.xp_stats OWNER TO postgres;

--
-- Data for Name: active_rewards; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.active_rewards (id, spin_id, reward_label, reward_emoji, reward_image_url, reward_effect, activated_at, expires_at, is_expired, display_priority) FROM stdin;
\.


--
-- Data for Name: app_sections; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.app_sections (id, key, title, url, icon, custom_icon_url, is_visible, display_order, can_hide, has_separator_after) FROM stdin;
d84a248d-898a-47da-a73f-d960a4008cbd	todo	To-Do List	/	CheckSquare	\N	t	0	t	f
19ebfe85-9c2b-4b28-b71e-832f58b86865	calendar	Calendar	/calendar	Calendar	\N	t	1	t	f
697cf31e-ec11-412a-8a90-c356cf89d1bd	saved-tasks	Save Tasks	/saved-tasks	Save	\N	t	2	t	f
a0242871-d977-432d-ad17-5f1bcb6e767c	wallet	Dashboard	/wallet	TrendingUp	\N	t	4	t	f
b286aba9-646f-43e6-8779-46fd007769ce	notes	Notes	/notes	MessageSquare	\N	t	7	t	f
507eab26-737a-42d6-a11a-e016e8978595	debts	Dettes	/debts	DollarSign	\N	t	8	t	f
984e4392-e096-4de1-b9f5-4eb451506e1a	rewards	Rewards	/rewards	Trophy	\N	t	5	t	f
a04b08c2-07bd-43b6-91f6-06f0ae268501	pils	Santé	/pils	Cross	\N	t	9	t	f
217a53d6-7111-4335-b63b-f3ed728b962e	settings	Settings	/settings	Settings	\N	t	10	f	f
1947218f-b187-493e-b685-771e6675d8c6	tasks-over	Tasks Over	/tasks-over	Skull	\N	t	3	t	f
ce60df31-672e-4f88-a893-29bc400d442d	rewards-won	Win Prize	/rewards-won	PartyPopper	\N	f	6	t	f
\.


--
-- Data for Name: backups; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.backups (id, name, csv_content, file_size, is_auto_backup, created_at) FROM stdin;
\.


--
-- Data for Name: calendar_events; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.calendar_events (id, title, date, "time", category_id, subcategory_id, point_type, points, xp, completed, timer_status, timer_elapsed_seconds, timer_started_at, created_at, completed_at) FROM stdin;
29617abc-b01b-4e60-abaf-7d8726b8daac	jgchghcj	2025-10-23 00:00:00	12:07	\N	\N	coin	1	10	f	idle	0	\N	2025-10-23 10:07:24.488649	\N
2eb1a842-c4f5-4601-a109-b81922784096	tyrtty	2025-10-23 00:00:00	12:11	\N	\N	coin	1	10	f	idle	0	\N	2025-10-23 10:11:31.833077	\N
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categories (id, name, emoji, image_url, color, default_xp) FROM stdin;
2f373073-5915-4350-a4cd-ab6aaec326cc	Boulot	\N	/attached_assets/wheel_1760957770262_865103997.png	#151515	1
\.


--
-- Data for Name: debt_payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.debt_payments (id, debt_id, amount, payment_date, note, created_at) FROM stdin;
\.


--
-- Data for Name: debts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.debts (id, name, amount, object, date, total_paid, status, currency, type, progress_color_start, progress_color_end, created_at) FROM stdin;
fb74d13a-6268-46df-ba16-932a27597218	ter	300	ster	2025-10-20 00:00:00	0	pending	€	owed	#10b981	#3b82f6	2025-10-20 11:43:19.673274
\.


--
-- Data for Name: dose_options; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dose_options (id, name, display_order, created_at) FROM stdin;
aaf2ec7d-580a-44a1-afa5-0d2abf0a435b	200mg	0	2025-10-20 11:45:34.707248
79fc324a-1e4f-4cff-8280-26d497cb2438	500mg	1	2025-10-20 11:45:39.998978
\.


--
-- Data for Name: evolution_stages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.evolution_stages (id, name, image_url, portrait_url, emoji, xp_threshold, "order", custom_font_url, gradient_color1, gradient_color2, created_at) FROM stdin;
e146f92b-5cbc-4785-b320-c5e3a0452d4b	Glandu	/attached_assets/wheel_1760958469147_709344981.png	/attached_assets/wheel_1760958474744_946978191.png	\N	200	0	/attached_assets/font_1760958507220_972088724.ttf	#ffffff	#545454	2025-10-20 11:08:38.282769
\.


--
-- Data for Name: medication_type_doses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.medication_type_doses (id, medication_type_id, dose_option_id, created_at) FROM stdin;
\.


--
-- Data for Name: medication_types; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.medication_types (id, name, image_url, color, composition, prescription, reference_doses, intake_tracking, additional_details, display_order, created_at) FROM stdin;
c49fca10-94c8-49a8-94b4-28251c9f0137	Magnesium	\N	#1159ba						0	2025-10-20 11:45:28.903705
\.


--
-- Data for Name: medications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.medications (id, medication_date, medication_type_id, dose, notes, point_type, points, xp, created_at) FROM stdin;
c5f76bf4-a1d0-42d6-b7be-afe8f6f30ce4	2025-10-20 11:45:00	c49fca10-94c8-49a8-94b4-28251c9f0137	200mg		ticket	1	0.25	2025-10-20 11:46:19.26191
14a53cb1-4b94-4414-a6b4-dd0c95e2ab16	2025-10-21 11:46:00	c49fca10-94c8-49a8-94b4-28251c9f0137	200mg		ticket	1	0.25	2025-10-20 11:46:47.899435
b32fe21e-33c2-4476-bc28-78622f0992df	2025-10-22 11:46:00	c49fca10-94c8-49a8-94b4-28251c9f0137	200mg		ticket	1	0.25	2025-10-20 11:47:14.925132
\.


--
-- Data for Name: note_chats; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.note_chats (id, name, type, emoji, image_url, color, display_order, created_at) FROM stdin;
2db3a14c-bca6-4a4c-9217-0a8225f630c2	Sante	note	\N	/attached_assets/wheel_1760958969694_967670235.jpg	#5ff778	0	2025-10-20 11:16:13.177327
\.


--
-- Data for Name: notes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notes (id, title, content, type, chat_id, category_id, subcategory_id, xp, due_date, priority, created_at, updated_at) FROM stdin;
91c00123-a753-45c4-a13f-78d1237d287e	fnkbdfgngbsgr	fnkbdfgngbsgr	note	2db3a14c-bca6-4a4c-9217-0a8225f630c2	\N	\N	\N	\N	medium	2025-10-20 11:38:59.696237	2025-10-20 11:38:59.696237
\.


--
-- Data for Name: rewards; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.rewards (id, emoji, image_url, name, cost, point_type, color, xp, is_infinite, max_quantity, current_quantity, progress, is_active, is_progression_enabled, progression_current, progression_goal, progression_color_1, progression_color_2, created_at) FROM stdin;
541c062a-ebba-4c61-8aa9-9b55ff0950d0	\N	/attached_assets/wheel_1760959111914_343210503.png	Sortir	10	coin	#737373	5	t	\N	\N	0	t	f	0	\N	#3b82f6	#8b5cf6	2025-10-20 11:18:42.225513
7dc88f74-6c45-4d0d-9ded-d2a3e394869e	\N	/attached_assets/wheel_1760959139242_579112414.png	Parc des Prince	10	coin	#9C27B0	5	t	\N	\N	0	t	t	20	100	#3b82f6	#ff1a1a	2025-10-20 11:19:10.186687
\.


--
-- Data for Name: saved_task_subtasks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.saved_task_subtasks (id, saved_task_id, title, category_id, subcategory_id, point_type, points, xp, display_order, created_at) FROM stdin;
\.


--
-- Data for Name: saved_tasks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.saved_tasks (id, title, category_id, subcategory_id, point_type, points, xp, created_at) FROM stdin;
6982b6ca-acfe-41a0-86a7-ca209cc268fe	Douche 	\N	\N	ticket	1	0.25	2025-10-20 10:59:38.228202
\.


--
-- Data for Name: settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.settings (id, key, value) FROM stdin;
1b9dcf63-49aa-4295-b54a-da8a28b018cf	sections_migration_v2_complete	true
98aa49d6-4579-45e8-ae13-a668c5c153a6	sections_migration_v3_icons_complete	true
44ffdaf4-989b-402e-8a7f-3009ddeac5b7	ticket_logo	"{\\"emoji\\":\\"\\",\\"imageUrl\\":\\"/attached_assets/wheel_1760957697604_176670815.jpg\\"}"
951477bc-d4fd-4a26-a56d-228b7abdc19e	coin_logo	"{\\"emoji\\":\\"\\",\\"imageUrl\\":\\"/attached_assets/wheel_1760957702504_795632519.png\\"}"
e6da8b97-5fa9-4cf6-9178-3cb238d3f9ee	rewards_logo	"{\\"emoji\\":\\"\\",\\"imageUrl\\":\\"/attached_assets/wheel_1760957712914_447387526.png\\"}"
16d90106-3b52-4d4b-9c1b-33f32bca498c	tasks_logo	"{\\"emoji\\":\\"\\",\\"imageUrl\\":\\"/attached_assets/wheel_1760957737049_681216012.png\\"}"
1951306a-7828-446d-8d7b-0a86b4752df3	time_logo	"{\\"emoji\\":\\"\\",\\"imageUrl\\":\\"/attached_assets/wheel_1760957742814_965242526.png\\"}"
f225313b-17a0-40f1-b2fd-b7ab00128826	xp_logo	"{\\"emoji\\":\\"\\",\\"imageUrl\\":\\"/attached_assets/wheel_1760957751294_398156790.png\\"}"
e42b1f81-09a2-43c8-aa41-349ded3c5115	death_age	"63"
93edc282-8856-4499-ad62-89ba6256a0b2	birth_date	"2000-08-09"
e10001d7-392b-43da-a5e8-a8bcc60b8e5c	casino_font_url	"/attached_assets/font_1760958998864_851503591.otf"
3d08ea5f-d147-479f-8158-eb01c6bbe93a	casino_font	"'CasinoCustomFont', sans-serif"
\.


--
-- Data for Name: sleep_sessions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sleep_sessions (id, sleep_date, start_time, end_time, sleep_quality, wake_quality, day_energy, time_to_fall_asleep, time_to_wake_up, drowsiness_level, notes, point_type, points, xp, created_at) FROM stdin;
232ad985-67ad-43d6-94ca-11b4c39e78b3	2025-10-20 00:00:00	22:00	01:25	1	1	7	15	10	5		ticket	1	0.25	2025-10-20 11:52:59.385763
107b85f5-3eb2-404a-b171-220725a64f44	2025-10-19 00:00:00	01:37	07:09	6	6	4	15	10	5		ticket	1	0.25	2025-10-20 11:53:49.429942
8fa718c2-8375-46ad-b9a2-458db1d5077c	2025-10-18 00:00:00	22:00	07:00	7	7	7	15	10	5		ticket	1	0.25	2025-10-20 11:53:57.925327
b38aec4c-bbe7-4c27-b301-84118460221a	2025-10-15 00:00:00	22:00	07:00	9	2	4	15	10	5		ticket	1	0.25	2025-10-20 11:54:05.608854
\.


--
-- Data for Name: subcategories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.subcategories (id, name, category_id, emoji, image_url, color, default_xp, created_at) FROM stdin;
52363d6a-98cd-4221-8803-ca77140c7950	Crypto	2f373073-5915-4350-a4cd-ab6aaec326cc	\N	/attached_assets/wheel_1760957811207_577167889.png	#06c802	10	2025-10-20 10:56:52.779007
\.


--
-- Data for Name: subtask_notes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.subtask_notes (id, subtask_id, content, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: subtasks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.subtasks (id, parent_task_id, title, category_id, subcategory_id, point_type, points, xp, status, timer_status, timer_elapsed_seconds, timer_started_at, created_at, completed_at, display_order) FROM stdin;
53b952f7-5a9d-437c-bd37-e8bd0d4186d5	3f8d1c3c-8419-4ecc-b42d-dce3b30300d5	dgr	\N	\N	ticket	1	10	completed	paused	2	\N	2025-10-20 11:04:16.303244	2025-10-20 11:05:29.337	0
\.


--
-- Data for Name: tasks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tasks (id, title, category_id, subcategory_id, point_type, points, xp, status, timer_status, timer_elapsed_seconds, timer_started_at, created_at, completed_at) FROM stdin;
3f8d1c3c-8419-4ecc-b42d-dce3b30300d5	sgs	2f373073-5915-4350-a4cd-ab6aaec326cc	\N	coin	1	1	completed	idle	0	\N	2025-10-20 11:00:23.569352	2025-10-20 11:04:26.556
bfb54675-fa6f-41e6-98b4-83add9cb4a26	grdg	2f373073-5915-4350-a4cd-ab6aaec326cc	52363d6a-98cd-4221-8803-ca77140c7950	coin	1	1	completed	idle	0	\N	2025-10-20 11:13:29.760229	2025-10-20 11:13:31.486
bcd77884-7968-4b35-8bbf-a5319894bfcc	yukyuk	\N	\N	coin	1	10	pending	idle	0	\N	2025-10-22 18:58:17.197402	\N
acc04220-dc6e-4a21-b351-b6d4d80c1485	uuyi	\N	\N	coin	1	10	pending	idle	0	\N	2025-10-22 18:58:17.256469	\N
f6d2608d-418c-4503-9d4a-02895fdc9c44	dgsd	2f373073-5915-4350-a4cd-ab6aaec326cc	52363d6a-98cd-4221-8803-ca77140c7950	coin	1	10	pending	idle	0	\N	2025-10-22 18:58:17.264341	\N
4d275d31-a374-4a6e-9499-fe95de88df60	Douche 	\N	\N	ticket	1	0.25	completed	idle	0	\N	2025-10-22 18:58:17.278035	2025-10-22 18:58:20.933
\.


--
-- Data for Name: wallet_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.wallet_transactions (id, type, point_type, amount, source, source_id, category_id, subcategory_id, created_at) FROM stdin;
c7babff2-7a0a-4b03-9032-ea4f7a601bc9	earn	coin	1	task	3f8d1c3c-8419-4ecc-b42d-dce3b30300d5	2f373073-5915-4350-a4cd-ab6aaec326cc	\N	2025-10-20 11:00:23.569
964c7813-023e-49b6-971e-d3b9661edd2c	earn	ticket	1	task	53b952f7-5a9d-437c-bd37-e8bd0d4186d5	\N	\N	2025-10-20 11:04:16.303
82171a96-9e47-460d-9b0f-d61f1dd860e9	earn	coin	1	task	bfb54675-fa6f-41e6-98b4-83add9cb4a26	2f373073-5915-4350-a4cd-ab6aaec326cc	52363d6a-98cd-4221-8803-ca77140c7950	2025-10-20 11:13:29.76
9bd86d06-077e-47e6-a832-70a486864f9d	earn	coin	1	task	12bd90a7-5c2c-4566-bdcd-807af62c53e5	2f373073-5915-4350-a4cd-ab6aaec326cc	52363d6a-98cd-4221-8803-ca77140c7950	2025-10-20 11:14:23.702
503060dc-9287-4754-8e16-b879e921f2ab	earn	coin	46	task	51ecb0db-a7dd-432b-b77d-2a3129035a3b	\N	\N	2025-10-20 11:21:34.969
7d63662d-11b7-4c34-8aea-70e34ad12069	earn	coin	5	task	02370cc6-50c8-455b-abf6-adf03bd45241	\N	\N	2025-10-20 11:21:23.852
ec51060a-5314-4b40-b688-920aa1831f92	earn	coin	34	task	1ff31c0a-3f58-413d-9847-dffaa91bcf66	\N	\N	2025-10-20 11:21:17.343
5a35994b-8a62-4b32-b37c-0730734fc9fe	earn	ticket	40	task	6bfbaac1-2d4e-4bb3-966a-1775b99dd701	\N	\N	2025-10-20 11:21:07.422
b874e9d2-2eed-46e4-b65c-7bed9bd92341	spend	coin	10	reward	541c062a-ebba-4c61-8aa9-9b55ff0950d0	\N	\N	2025-10-20 11:22:49.832895
3555bd03-d8c7-40a2-8f3d-445c8b62ab72	spend	coin	20	reward	7dc88f74-6c45-4d0d-9ded-d2a3e394869e	\N	\N	2025-10-20 11:23:08.636444
5db89f42-a4e1-4be5-8b48-3bc38853aa84	spend	ticket	1	tutti_fruity	\N	\N	\N	2025-10-20 11:25:52.30664
db69cb7d-9093-401a-aa69-df834b9c51cb	spend	ticket	3	tutti_fruity	\N	\N	\N	2025-10-20 11:27:09.869858
bc8a85c4-6813-4681-ae84-742ed5173913	earn	ticket	1	medication	c5f76bf4-a1d0-42d6-b7be-afe8f6f30ce4	\N	\N	2025-10-20 11:46:19.261
fbeb6550-4874-4548-b436-244e92ddb588	earn	ticket	1	medication	14a53cb1-4b94-4414-a6b4-dd0c95e2ab16	\N	\N	2025-10-20 11:46:47.899
9fd0c12c-88a5-439c-9451-2b92322443c0	earn	ticket	1	medication	b32fe21e-33c2-4476-bc28-78622f0992df	\N	\N	2025-10-20 11:47:14.925
bd18d78d-303e-4fff-b503-b2ed88a50482	earn	ticket	1	sleep_session	c36b0064-05c7-40e4-8425-58c7cb94f500	\N	\N	2025-10-20 11:51:33.559
2641680a-3005-4cff-bf3f-d20836c6f347	earn	ticket	1	sleep_session	232ad985-67ad-43d6-94ca-11b4c39e78b3	\N	\N	2025-10-20 11:52:59.385
99b1c2e0-90e6-4de9-b68f-90c6b2940b68	earn	ticket	1	sleep_session	107b85f5-3eb2-404a-b171-220725a64f44	\N	\N	2025-10-20 11:53:49.429
3fe00044-ff4f-400c-964b-61cc88bc29fb	earn	ticket	1	sleep_session	8fa718c2-8375-46ad-b9a2-458db1d5077c	\N	\N	2025-10-20 11:53:57.925
32e45940-f27b-4078-b3fc-9a456ec6c094	earn	ticket	1	sleep_session	b38aec4c-bbe7-4c27-b301-84118460221a	\N	\N	2025-10-20 11:54:05.608
2c6a9ee5-8171-47ab-88e2-47fd6d8f0eb7	earn	coin	1	task	8429068c-8cc5-4dee-8cdf-0ac8cf44723b	2f373073-5915-4350-a4cd-ab6aaec326cc	\N	2025-10-21 14:33:37.286
d89ef788-8bfb-44bf-a780-f53da81d00a6	spend	ticket	1	tutti_fruity	\N	\N	\N	2025-10-21 16:36:12.962706
e166c9f9-1769-403c-8cc2-29be7cafbdc4	earn	ticket	1	task	4d275d31-a374-4a6e-9499-fe95de88df60	\N	\N	2025-10-22 18:58:17.278
\.


--
-- Data for Name: wheel_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.wheel_items (id, name, emoji, image_url, color, effect, xp, rarity_name, percentage, is_active, created_at) FROM stdin;
a96f172e-40c4-4236-aa89-8deef93be193	gdr	\N	/attached_assets/wheel_1760959021183_850524779.jpg	#ffea00	\N	3	\N	10	t	2025-10-20 11:17:12.428509
afce1737-ad45-4914-9525-acd66c2450ff	fhd	\N	/attached_assets/wheel_1760959040525_901715744.jpg	#FF6B6B	\N	3	\N	10	t	2025-10-20 11:17:22.107205
b1085bc5-2a26-4622-9705-d28222a5c191	grd	\N	/attached_assets/wheel_1760959053143_33572700.jpg	#ff00ea	\N	3	\N	10	t	2025-10-20 11:17:40.413954
ee80b2a9-62ee-4153-9120-b121a7bd9d02	sgr	\N	/attached_assets/wheel_1760959072198_949527397.jpg	#d4ff00	\N	3	\N	10	t	2025-10-20 11:17:58.731877
a5bad7f4-9a3c-403a-be56-deb452390804	gdrg	\N	/attached_assets/wheel_1760959090663_768615514.jpg	#000000	\N	3	\N	1	t	2025-10-20 11:18:16.339845
\.


--
-- Data for Name: wheel_spins; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.wheel_spins (id, wheel_item_id, outcome_label, outcome_emoji, outcome_image_url, outcome_color, outcome_rarity, multiplier, status, created_at, stored_at, consumed_at, metadata) FROM stdin;
4bb20f4e-66b2-49b5-9e16-a354ed7fc07f	b1085bc5-2a26-4622-9705-d28222a5c191	grd	\N	/attached_assets/wheel_1760959053143_33572700.jpg	#ff00ea	common	1	stored	2025-10-20 11:25:52.334785	2025-10-20 11:27:00.111	\N	\N
91d87dfd-4a9b-42f3-bce5-e0a4eb9e5d50	b1085bc5-2a26-4622-9705-d28222a5c191	grd	\N	/attached_assets/wheel_1760959053143_33572700.jpg	#ff00ea	common	3	stored	2025-10-20 11:27:09.877229	2025-10-20 11:27:16.376	\N	\N
6becb96e-e6e6-4cba-928a-c7715be68036	a96f172e-40c4-4236-aa89-8deef93be193	gdr	\N	/attached_assets/wheel_1760959021183_850524779.jpg	#ffea00	common	1	stored	2025-10-21 16:36:12.996686	2025-10-21 16:36:22.865	\N	\N
\.


--
-- Data for Name: xp_stats; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.xp_stats (id, total_xp, current_level, current_stage_id, updated_at) FROM stdin;
a6bd7800-9a84-48ca-98fc-f8bed53a6b13	70.25	0	\N	2025-10-22 18:58:20.95
\.


--
-- Name: active_rewards active_rewards_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.active_rewards
    ADD CONSTRAINT active_rewards_pkey PRIMARY KEY (id);


--
-- Name: app_sections app_sections_key_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.app_sections
    ADD CONSTRAINT app_sections_key_unique UNIQUE (key);


--
-- Name: app_sections app_sections_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.app_sections
    ADD CONSTRAINT app_sections_pkey PRIMARY KEY (id);


--
-- Name: backups backups_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.backups
    ADD CONSTRAINT backups_pkey PRIMARY KEY (id);


--
-- Name: calendar_events calendar_events_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.calendar_events
    ADD CONSTRAINT calendar_events_pkey PRIMARY KEY (id);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: debt_payments debt_payments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.debt_payments
    ADD CONSTRAINT debt_payments_pkey PRIMARY KEY (id);


--
-- Name: debts debts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.debts
    ADD CONSTRAINT debts_pkey PRIMARY KEY (id);


--
-- Name: dose_options dose_options_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dose_options
    ADD CONSTRAINT dose_options_pkey PRIMARY KEY (id);


--
-- Name: evolution_stages evolution_stages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.evolution_stages
    ADD CONSTRAINT evolution_stages_pkey PRIMARY KEY (id);


--
-- Name: medication_type_doses medication_type_doses_medication_type_id_dose_option_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medication_type_doses
    ADD CONSTRAINT medication_type_doses_medication_type_id_dose_option_id_unique UNIQUE (medication_type_id, dose_option_id);


--
-- Name: medication_type_doses medication_type_doses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medication_type_doses
    ADD CONSTRAINT medication_type_doses_pkey PRIMARY KEY (id);


--
-- Name: medication_types medication_types_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medication_types
    ADD CONSTRAINT medication_types_pkey PRIMARY KEY (id);


--
-- Name: medications medications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medications
    ADD CONSTRAINT medications_pkey PRIMARY KEY (id);


--
-- Name: note_chats note_chats_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.note_chats
    ADD CONSTRAINT note_chats_pkey PRIMARY KEY (id);


--
-- Name: notes notes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notes
    ADD CONSTRAINT notes_pkey PRIMARY KEY (id);


--
-- Name: rewards rewards_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.rewards
    ADD CONSTRAINT rewards_pkey PRIMARY KEY (id);


--
-- Name: saved_task_subtasks saved_task_subtasks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_task_subtasks
    ADD CONSTRAINT saved_task_subtasks_pkey PRIMARY KEY (id);


--
-- Name: saved_tasks saved_tasks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_tasks
    ADD CONSTRAINT saved_tasks_pkey PRIMARY KEY (id);


--
-- Name: settings settings_key_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.settings
    ADD CONSTRAINT settings_key_unique UNIQUE (key);


--
-- Name: settings settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.settings
    ADD CONSTRAINT settings_pkey PRIMARY KEY (id);


--
-- Name: sleep_sessions sleep_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sleep_sessions
    ADD CONSTRAINT sleep_sessions_pkey PRIMARY KEY (id);


--
-- Name: subcategories subcategories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subcategories
    ADD CONSTRAINT subcategories_pkey PRIMARY KEY (id);


--
-- Name: subtask_notes subtask_notes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subtask_notes
    ADD CONSTRAINT subtask_notes_pkey PRIMARY KEY (id);


--
-- Name: subtasks subtasks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subtasks
    ADD CONSTRAINT subtasks_pkey PRIMARY KEY (id);


--
-- Name: tasks tasks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_pkey PRIMARY KEY (id);


--
-- Name: wallet_transactions wallet_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_pkey PRIMARY KEY (id);


--
-- Name: wheel_items wheel_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wheel_items
    ADD CONSTRAINT wheel_items_pkey PRIMARY KEY (id);


--
-- Name: wheel_spins wheel_spins_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wheel_spins
    ADD CONSTRAINT wheel_spins_pkey PRIMARY KEY (id);


--
-- Name: xp_stats xp_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.xp_stats
    ADD CONSTRAINT xp_stats_pkey PRIMARY KEY (id);


--
-- Name: active_rewards active_rewards_spin_id_wheel_spins_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.active_rewards
    ADD CONSTRAINT active_rewards_spin_id_wheel_spins_id_fk FOREIGN KEY (spin_id) REFERENCES public.wheel_spins(id) ON DELETE CASCADE;


--
-- Name: calendar_events calendar_events_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.calendar_events
    ADD CONSTRAINT calendar_events_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: calendar_events calendar_events_subcategory_id_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.calendar_events
    ADD CONSTRAINT calendar_events_subcategory_id_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;


--
-- Name: debt_payments debt_payments_debt_id_debts_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.debt_payments
    ADD CONSTRAINT debt_payments_debt_id_debts_id_fk FOREIGN KEY (debt_id) REFERENCES public.debts(id) ON DELETE CASCADE;


--
-- Name: medication_type_doses medication_type_doses_dose_option_id_dose_options_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medication_type_doses
    ADD CONSTRAINT medication_type_doses_dose_option_id_dose_options_id_fk FOREIGN KEY (dose_option_id) REFERENCES public.dose_options(id) ON DELETE CASCADE;


--
-- Name: medication_type_doses medication_type_doses_medication_type_id_medication_types_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medication_type_doses
    ADD CONSTRAINT medication_type_doses_medication_type_id_medication_types_id_fk FOREIGN KEY (medication_type_id) REFERENCES public.medication_types(id) ON DELETE CASCADE;


--
-- Name: notes notes_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notes
    ADD CONSTRAINT notes_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: notes notes_chat_id_note_chats_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notes
    ADD CONSTRAINT notes_chat_id_note_chats_id_fk FOREIGN KEY (chat_id) REFERENCES public.note_chats(id) ON DELETE SET NULL;


--
-- Name: notes notes_subcategory_id_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notes
    ADD CONSTRAINT notes_subcategory_id_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;


--
-- Name: saved_task_subtasks saved_task_subtasks_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_task_subtasks
    ADD CONSTRAINT saved_task_subtasks_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: saved_task_subtasks saved_task_subtasks_saved_task_id_saved_tasks_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_task_subtasks
    ADD CONSTRAINT saved_task_subtasks_saved_task_id_saved_tasks_id_fk FOREIGN KEY (saved_task_id) REFERENCES public.saved_tasks(id) ON DELETE CASCADE;


--
-- Name: saved_task_subtasks saved_task_subtasks_subcategory_id_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_task_subtasks
    ADD CONSTRAINT saved_task_subtasks_subcategory_id_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;


--
-- Name: saved_tasks saved_tasks_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_tasks
    ADD CONSTRAINT saved_tasks_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: saved_tasks saved_tasks_subcategory_id_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_tasks
    ADD CONSTRAINT saved_tasks_subcategory_id_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;


--
-- Name: subcategories subcategories_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subcategories
    ADD CONSTRAINT subcategories_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: subtask_notes subtask_notes_subtask_id_subtasks_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subtask_notes
    ADD CONSTRAINT subtask_notes_subtask_id_subtasks_id_fk FOREIGN KEY (subtask_id) REFERENCES public.subtasks(id) ON DELETE CASCADE;


--
-- Name: subtasks subtasks_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subtasks
    ADD CONSTRAINT subtasks_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: subtasks subtasks_subcategory_id_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subtasks
    ADD CONSTRAINT subtasks_subcategory_id_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;


--
-- Name: tasks tasks_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: tasks tasks_subcategory_id_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_subcategory_id_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;


--
-- Name: wallet_transactions wallet_transactions_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: wallet_transactions wallet_transactions_subcategory_id_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_subcategory_id_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.subcategories(id) ON DELETE SET NULL;


--
-- Name: wheel_spins wheel_spins_wheel_item_id_wheel_items_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wheel_spins
    ADD CONSTRAINT wheel_spins_wheel_item_id_wheel_items_id_fk FOREIGN KEY (wheel_item_id) REFERENCES public.wheel_items(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

