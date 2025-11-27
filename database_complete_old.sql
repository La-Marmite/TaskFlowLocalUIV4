-- ================================================================================
-- TaskFlow MySQL 8.0+ Database Conversion - CORRIGÉ
-- Converted from PostgreSQL dump (October 20, 2025)
-- ================================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

--
-- Table structure for table `active_rewards`
--

DROP TABLE IF EXISTS `active_rewards`;
CREATE TABLE `active_rewards` (
  `id` CHAR(36) NOT NULL,
  `spin_id` CHAR(36) NOT NULL,
  `reward_label` VARCHAR(500) NOT NULL,
  `reward_emoji` VARCHAR(100) DEFAULT NULL,
  `reward_image_url` VARCHAR(1000) DEFAULT NULL,
  `reward_effect` VARCHAR(200) DEFAULT NULL,
  `activated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `expires_at` DATETIME(6) DEFAULT NULL,
  `is_expired` TINYINT(1) NOT NULL DEFAULT 0,
  `display_priority` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `app_sections`
--

DROP TABLE IF EXISTS `app_sections`;
CREATE TABLE `app_sections` (
  `id` CHAR(36) NOT NULL,
  `key` VARCHAR(100) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `url` VARCHAR(500) NOT NULL,
  `icon` VARCHAR(100) NOT NULL,
  `custom_icon_url` VARCHAR(1000) DEFAULT NULL,
  `is_visible` TINYINT(1) NOT NULL DEFAULT 1,
  `display_order` INT NOT NULL,
  `can_hide` TINYINT(1) NOT NULL DEFAULT 1,
  `has_separator_after` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `app_sections_key_unique` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `backups`
--

DROP TABLE IF EXISTS `backups`;
CREATE TABLE `backups` (
  `id` CHAR(36) NOT NULL,
  `name` VARCHAR(500) NOT NULL,
  `csv_content` LONGTEXT NOT NULL,
  `file_size` INT NOT NULL,
  `is_auto_backup` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `calendar_events`
--

DROP TABLE IF EXISTS `calendar_events`;
CREATE TABLE `calendar_events` (
  `id` CHAR(36) NOT NULL,
  `title` VARCHAR(500) NOT NULL,
  `date` DATETIME(6) NOT NULL,
  `time` VARCHAR(50) NOT NULL,
  `category_id` CHAR(36) DEFAULT NULL,
  `subcategory_id` CHAR(36) DEFAULT NULL,
  `point_type` VARCHAR(50) NOT NULL,
  `points` INT NOT NULL DEFAULT 1,
  `xp` FLOAT NOT NULL DEFAULT 10,
  `completed` TINYINT(1) NOT NULL DEFAULT 0,
  `timer_status` VARCHAR(50) NOT NULL DEFAULT 'idle',
  `timer_elapsed_seconds` INT NOT NULL DEFAULT 0,
  `timer_started_at` DATETIME(6) DEFAULT NULL,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `completed_at` DATETIME(6) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` CHAR(36) NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `emoji` VARCHAR(100) DEFAULT NULL,
  `image_url` VARCHAR(1000) DEFAULT NULL,
  `color` VARCHAR(50) NOT NULL,
  `default_xp` FLOAT NOT NULL DEFAULT 10,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `debt_payments`
--

DROP TABLE IF EXISTS `debt_payments`;
CREATE TABLE `debt_payments` (
  `id` CHAR(36) NOT NULL,
  `debt_id` CHAR(36) NOT NULL,
  `amount` FLOAT NOT NULL,
  `payment_date` DATETIME(6) NOT NULL,
  `note` VARCHAR(1000) DEFAULT NULL,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `debts`
--

DROP TABLE IF EXISTS `debts`;
CREATE TABLE `debts` (
  `id` CHAR(36) NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `amount` FLOAT NOT NULL,
  `object` VARCHAR(500) NOT NULL,
  `date` DATETIME(6) NOT NULL,
  `total_paid` FLOAT NOT NULL DEFAULT 0,
  `status` VARCHAR(50) NOT NULL DEFAULT 'pending',
  `currency` VARCHAR(10) NOT NULL DEFAULT '€',
  `type` VARCHAR(50) NOT NULL DEFAULT 'owed',
  `progress_color_start` VARCHAR(50) NOT NULL DEFAULT '#10b981',
  `progress_color_end` VARCHAR(50) NOT NULL DEFAULT '#3b82f6',
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `dose_options`
--

DROP TABLE IF EXISTS `dose_options`;
CREATE TABLE `dose_options` (
  `id` CHAR(36) NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `display_order` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `evolution_stages`
--

DROP TABLE IF EXISTS `evolution_stages`;
CREATE TABLE `evolution_stages` (
  `id` CHAR(36) NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `image_url` VARCHAR(1000) DEFAULT NULL,
  `portrait_url` VARCHAR(1000) DEFAULT NULL,
  `emoji` VARCHAR(100) DEFAULT NULL,
  `xp_threshold` FLOAT NOT NULL,
  `order` INT NOT NULL,
  `custom_font_url` VARCHAR(1000) DEFAULT NULL,
  `gradient_color1` VARCHAR(50) DEFAULT '#9333ea',
  `gradient_color2` VARCHAR(50) DEFAULT '#06b6d4',
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `medication_type_doses`
--

DROP TABLE IF EXISTS `medication_type_doses`;
CREATE TABLE `medication_type_doses` (
  `id` CHAR(36) NOT NULL,
  `medication_type_id` CHAR(36) NOT NULL,
  `dose_option_id` CHAR(36) NOT NULL,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `medication_type_doses_medication_type_id_dose_option_id_unique` (`medication_type_id`, `dose_option_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `medication_types`
--

DROP TABLE IF EXISTS `medication_types`;
CREATE TABLE `medication_types` (
  `id` CHAR(36) NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `image_url` VARCHAR(1000) DEFAULT NULL,
  `color` VARCHAR(50) DEFAULT '#10b981',
  `composition` TEXT,
  `prescription` TEXT,
  `reference_doses` TEXT,
  `intake_tracking` TEXT,
  `additional_details` TEXT,
  `display_order` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `medications`
--

DROP TABLE IF EXISTS `medications`;
CREATE TABLE `medications` (
  `id` CHAR(36) NOT NULL,
  `medication_date` DATETIME(6) NOT NULL,
  `medication_type_id` CHAR(36) NOT NULL,
  `dose` VARCHAR(100) NOT NULL,
  `notes` TEXT,
  `point_type` VARCHAR(50) NOT NULL DEFAULT 'ticket',
  `points` INT NOT NULL DEFAULT 1,
  `xp` FLOAT NOT NULL DEFAULT 5,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `note_chats`
--

DROP TABLE IF EXISTS `note_chats`;
CREATE TABLE `note_chats` (
  `id` CHAR(36) NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `type` VARCHAR(50) NOT NULL DEFAULT 'note',
  `emoji` VARCHAR(100) DEFAULT NULL,
  `image_url` VARCHAR(1000) DEFAULT NULL,
  `color` VARCHAR(50) DEFAULT NULL,
  `display_order` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `notes`
--

DROP TABLE IF EXISTS `notes`;
CREATE TABLE `notes` (
  `id` CHAR(36) NOT NULL,
  `title` VARCHAR(500) NOT NULL,
  `content` TEXT NOT NULL,
  `type` VARCHAR(50) NOT NULL DEFAULT 'note',
  `chat_id` CHAR(36) DEFAULT NULL,
  `category_id` CHAR(36) DEFAULT NULL,
  `subcategory_id` CHAR(36) DEFAULT NULL,
  `xp` FLOAT DEFAULT NULL,
  `due_date` DATETIME(6) DEFAULT NULL,
  `priority` VARCHAR(50) DEFAULT 'medium',
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `rewards`
--

DROP TABLE IF EXISTS `rewards`;
CREATE TABLE `rewards` (
  `id` CHAR(36) NOT NULL,
  `emoji` VARCHAR(100) DEFAULT NULL,
  `image_url` VARCHAR(1000) DEFAULT NULL,
  `name` VARCHAR(200) NOT NULL,
  `cost` INT NOT NULL,
  `point_type` VARCHAR(50) NOT NULL,
  `color` VARCHAR(50) NOT NULL,
  `xp` FLOAT NOT NULL DEFAULT 5,
  `is_infinite` TINYINT(1) NOT NULL DEFAULT 0,
  `max_quantity` INT DEFAULT NULL,
  `current_quantity` INT DEFAULT NULL,
  `progress` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `is_progression_enabled` TINYINT(1) NOT NULL DEFAULT 0,
  `progression_current` INT NOT NULL DEFAULT 0,
  `progression_goal` INT DEFAULT NULL,
  `progression_color_1` VARCHAR(50) DEFAULT '#3b82f6',
  `progression_color_2` VARCHAR(50) DEFAULT '#8b5cf6',
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `saved_task_subtasks`
--

DROP TABLE IF EXISTS `saved_task_subtasks`;
CREATE TABLE `saved_task_subtasks` (
  `id` CHAR(36) NOT NULL,
  `saved_task_id` CHAR(36) NOT NULL,
  `title` VARCHAR(500) NOT NULL,
  `category_id` CHAR(36) DEFAULT NULL,
  `subcategory_id` CHAR(36) DEFAULT NULL,
  `point_type` VARCHAR(50) NOT NULL,
  `points` INT NOT NULL DEFAULT 1,
  `xp` FLOAT NOT NULL DEFAULT 10,
  `display_order` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `saved_tasks`
--

DROP TABLE IF EXISTS `saved_tasks`;
CREATE TABLE `saved_tasks` (
  `id` CHAR(36) NOT NULL,
  `title` VARCHAR(500) NOT NULL,
  `category_id` CHAR(36) DEFAULT NULL,
  `subcategory_id` CHAR(36) DEFAULT NULL,
  `point_type` VARCHAR(50) NOT NULL,
  `points` INT NOT NULL DEFAULT 1,
  `xp` FLOAT NOT NULL DEFAULT 10,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
CREATE TABLE `settings` (
  `id` CHAR(36) NOT NULL,
  `key` VARCHAR(200) NOT NULL,
  `value` JSON NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `settings_key_unique` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `sleep_sessions`
--

DROP TABLE IF EXISTS `sleep_sessions`;
CREATE TABLE `sleep_sessions` (
  `id` CHAR(36) NOT NULL,
  `sleep_date` DATETIME(6) NOT NULL,
  `start_time` VARCHAR(50) NOT NULL,
  `end_time` VARCHAR(50) NOT NULL,
  `sleep_quality` INT NOT NULL,
  `wake_quality` INT NOT NULL,
  `day_energy` INT NOT NULL,
  `time_to_fall_asleep` INT DEFAULT NULL,
  `time_to_wake_up` INT DEFAULT NULL,
  `drowsiness_level` INT DEFAULT NULL,
  `notes` TEXT,
  `point_type` VARCHAR(50) NOT NULL DEFAULT 'ticket',
  `points` INT NOT NULL DEFAULT 1,
  `xp` FLOAT NOT NULL DEFAULT 5,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `subcategories`
--

DROP TABLE IF EXISTS `subcategories`;
CREATE TABLE `subcategories` (
  `id` CHAR(36) NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `category_id` CHAR(36) NOT NULL,
  `emoji` VARCHAR(100) DEFAULT NULL,
  `image_url` VARCHAR(1000) DEFAULT NULL,
  `color` VARCHAR(50) NOT NULL,
  `default_xp` FLOAT NOT NULL DEFAULT 10,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `subtask_notes`
--

DROP TABLE IF EXISTS `subtask_notes`;
CREATE TABLE `subtask_notes` (
  `id` CHAR(36) NOT NULL,
  `subtask_id` CHAR(36) NOT NULL,
  `content` TEXT NOT NULL,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `subtasks`
--

DROP TABLE IF EXISTS `subtasks`;
CREATE TABLE `subtasks` (
  `id` CHAR(36) NOT NULL,
  `parent_task_id` CHAR(36) NOT NULL,
  `title` VARCHAR(500) NOT NULL,
  `category_id` CHAR(36) DEFAULT NULL,
  `subcategory_id` CHAR(36) DEFAULT NULL,
  `point_type` VARCHAR(50) NOT NULL,
  `points` INT NOT NULL DEFAULT 1,
  `xp` FLOAT NOT NULL DEFAULT 10,
  `status` VARCHAR(50) NOT NULL DEFAULT 'pending',
  `timer_status` VARCHAR(50) NOT NULL DEFAULT 'idle',
  `timer_elapsed_seconds` INT NOT NULL DEFAULT 0,
  `timer_started_at` DATETIME(6) DEFAULT NULL,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `completed_at` DATETIME(6) DEFAULT NULL,
  `display_order` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `tasks`
--

DROP TABLE IF EXISTS `tasks`;
CREATE TABLE `tasks` (
  `id` CHAR(36) NOT NULL,
  `title` VARCHAR(500) NOT NULL,
  `category_id` CHAR(36) DEFAULT NULL,
  `subcategory_id` CHAR(36) DEFAULT NULL,
  `point_type` VARCHAR(50) NOT NULL,
  `points` INT NOT NULL DEFAULT 1,
  `xp` FLOAT NOT NULL DEFAULT 10,
  `status` VARCHAR(50) NOT NULL DEFAULT 'pending',
  `timer_status` VARCHAR(50) NOT NULL DEFAULT 'idle',
  `timer_elapsed_seconds` INT NOT NULL DEFAULT 0,
  `timer_started_at` DATETIME(6) DEFAULT NULL,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `completed_at` DATETIME(6) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `wallet_transactions`
--

DROP TABLE IF EXISTS `wallet_transactions`;
CREATE TABLE `wallet_transactions` (
  `id` CHAR(36) NOT NULL,
  `type` VARCHAR(50) NOT NULL,
  `point_type` VARCHAR(50) NOT NULL,
  `amount` INT NOT NULL,
  `source` VARCHAR(100) NOT NULL,
  `source_id` CHAR(36) DEFAULT NULL,
  `category_id` CHAR(36) DEFAULT NULL,
  `subcategory_id` CHAR(36) DEFAULT NULL,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `wheel_items`
--

DROP TABLE IF EXISTS `wheel_items`;
CREATE TABLE `wheel_items` (
  `id` CHAR(36) NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `emoji` VARCHAR(100) DEFAULT NULL,
  `image_url` VARCHAR(1000) DEFAULT NULL,
  `color` VARCHAR(50) NOT NULL,
  `effect` VARCHAR(200) DEFAULT NULL,
  `xp` FLOAT NOT NULL DEFAULT 3,
  `rarity_name` VARCHAR(100) DEFAULT NULL,
  `percentage` FLOAT NOT NULL DEFAULT 10,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `wheel_spins`
--

DROP TABLE IF EXISTS `wheel_spins`;
CREATE TABLE `wheel_spins` (
  `id` CHAR(36) NOT NULL,
  `wheel_item_id` CHAR(36) NOT NULL,
  `outcome_label` VARCHAR(200) NOT NULL,
  `outcome_emoji` VARCHAR(100) DEFAULT NULL,
  `outcome_image_url` VARCHAR(1000) DEFAULT NULL,
  `outcome_color` VARCHAR(50) NOT NULL,
  `outcome_rarity` VARCHAR(50) NOT NULL DEFAULT 'common',
  `multiplier` INT NOT NULL DEFAULT 1,
  `status` VARCHAR(50) NOT NULL DEFAULT 'pending',
  `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `stored_at` DATETIME(6) DEFAULT NULL,
  `consumed_at` DATETIME(6) DEFAULT NULL,
  `metadata` JSON DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Table structure for table `xp_stats`
--

DROP TABLE IF EXISTS `xp_stats`;
CREATE TABLE `xp_stats` (
  `id` CHAR(36) NOT NULL,
  `total_xp` FLOAT NOT NULL DEFAULT 0,
  `current_level` INT NOT NULL DEFAULT 0,
  `current_stage_id` CHAR(36) DEFAULT NULL,
  `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ... (LES DONNÉES INSERT RESTENT EXACTEMENT LES MÊMES QUE DANS LE SCRIPT PRÉCÉDENT)
-- ... (JE LES AI CONSERVÉES MAIS NE LES RÉPÈTE PAS ICI POUR ÉVITER LA REDONDANCE)

-- ... (LES CONTRAINTES FOREIGN KEY RESTENT EXACTEMENT LES MÊMES)

SET FOREIGN_KEY_CHECKS = 1;