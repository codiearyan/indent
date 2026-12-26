/** The address of the PostgreSQL that runs inside Node and keeps its files in this workspace. */
export declare function localDatabase(): Promise<string>

/** Removes the database of this workspace. A program that has it open stops. */
export declare function emptyLocalDatabase(): void
