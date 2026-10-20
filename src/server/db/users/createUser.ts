import { db } from "../client";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { User } from "../schema/user";

const bcrypt = require('bcrypt')

/*
export interface User {
    userId: number;
    username: string;
    password: string;
    gamesPlayed: number;
    gamesWon: number;
    adminStatus: boolean;
}
*/

const createUser = async (userData: User) => {
    const hashedPassword = await bcrypt.hash(userData.password, 10)

    const input = {
        TableName: "pilot-data",
        Item: {
            userId: userData.userId,
            username: userData.username,
            password: hashedPassword,
            gamesPlayed: userData.gamesPlayed,
            gamesWon: userData.gamesWon,
            adminStatus: userData.adminStatus
        }
    }

    const command = new PutCommand(input)
    const response = await db.send(command)

    return response
}

export default createUser