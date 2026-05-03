CREATE TABLE `decks` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`name` text NOT NULL,
	`description` text,
	`color` text DEFAULT '#4F46E5' NOT NULL,
	`lang_from` text DEFAULT 'en' NOT NULL,
	`lang_to` text DEFAULT 'vi' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	`dirty` integer DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE `feynman_attempts` (
	`id` text PRIMARY KEY NOT NULL,
	`word_id` text NOT NULL,
	`user_id` text,
	`user_explanation` text NOT NULL,
	`ai_feedback` text,
	`score` integer,
	`created_at` integer NOT NULL,
	`dirty` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`word_id`) REFERENCES `words`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `quiz_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`deck_ids_json` text,
	`started_at` integer NOT NULL,
	`ended_at` integer,
	`total` integer DEFAULT 0 NOT NULL,
	`correct` integer DEFAULT 0 NOT NULL,
	`types_json` text,
	`dirty` integer DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE `review_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`word_id` text NOT NULL,
	`user_id` text,
	`quality` integer NOT NULL,
	`ease` integer NOT NULL,
	`interval_days` integer NOT NULL,
	`repetitions` integer NOT NULL,
	`scheduled_for` integer NOT NULL,
	`reviewed_at` integer NOT NULL,
	`quiz_type` text,
	`dirty` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`word_id`) REFERENCES `words`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `stories` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`level` text,
	`body_md` text NOT NULL,
	`words_used_json` text,
	`created_at` integer NOT NULL,
	`dirty` integer DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE `sync_queue` (
	`id` text PRIMARY KEY NOT NULL,
	`table` text NOT NULL,
	`row_id` text NOT NULL,
	`op` text NOT NULL,
	`enqueued_at` integer NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`last_error` text
);
--> statement-breakpoint
CREATE TABLE `words` (
	`id` text PRIMARY KEY NOT NULL,
	`deck_id` text NOT NULL,
	`user_id` text,
	`term` text NOT NULL,
	`ipa` text,
	`part_of_speech` text,
	`definition_en` text,
	`definition_vi` text,
	`image_url` text,
	`audio_tts_url` text,
	`audio_user_url` text,
	`mnemonic` text,
	`ai_mnemonic` text,
	`user_story` text,
	`examples_json` text,
	`collocations_json` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	`dirty` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`deck_id`) REFERENCES `decks`(`id`) ON UPDATE no action ON DELETE cascade
);
