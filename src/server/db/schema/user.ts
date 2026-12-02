import "server-only";

export interface User {
    userId: string;
    username: string;
    password: string;
    gamesPlayed: number;
    gamesWon: number;
    adminStatus: boolean;
}
