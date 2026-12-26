CREATE TABLE `loans` (
	`id` integer PRIMARY KEY,
	`toolId` integer NOT NULL,
	`memberId` integer NOT NULL,
	`lentOn` text NOT NULL,
	`dueOn` text NOT NULL,
	`returnedOn` text,
	CONSTRAINT `fk_loans_toolId_tools_id_fk` FOREIGN KEY (`toolId`) REFERENCES `tools`(`id`),
	CONSTRAINT `fk_loans_memberId_members_id_fk` FOREIGN KEY (`memberId`) REFERENCES `members`(`id`)
);
