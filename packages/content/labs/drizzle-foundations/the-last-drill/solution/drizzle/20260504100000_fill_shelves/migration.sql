-- Tools that somebody already put on a shelf stay where they are.
UPDATE tools SET shelf = 'G' WHERE kind = 'garden' AND shelf = 'unsorted';
--> statement-breakpoint
UPDATE tools SET shelf = 'P' WHERE kind = 'power' AND shelf = 'unsorted';
