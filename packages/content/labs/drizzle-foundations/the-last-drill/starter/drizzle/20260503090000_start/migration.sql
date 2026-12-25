CREATE TABLE `tools` (
	`id` integer PRIMARY KEY,
	`name` text NOT NULL,
	`kind` text NOT NULL,
	`depositPence` integer NOT NULL,
	`working` integer DEFAULT true NOT NULL,
	`note` text,
	`addedOn` text NOT NULL
);
