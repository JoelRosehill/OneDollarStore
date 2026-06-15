ALTER TABLE `products` ADD `categories` text DEFAULT '[]' NOT NULL;
--> statement-breakpoint
UPDATE `products` SET `categories` = json_array(`category`) WHERE `categories` = '[]';