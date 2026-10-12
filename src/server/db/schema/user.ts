import "server-only";

// Database entities and schema definitions
export interface User {
    userId: number;
    username: string;
    password: string;
    gamesPlayed: number;
    gamesWon: number;
    adminStatus: boolean;
}
