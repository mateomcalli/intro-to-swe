import { db } from "../db/client";
import { ScanCommand } from "@aws-sdk/lib-dynamodb";

export class UsernameInvalidError extends Error {}
export class PasswordInvalidError extends Error {}

const bcrypt = require('bcrypt')

const loginUser = async (username: string, password: string) => {
    const input = {
        TableName: "pilot-data",
        FilterExpression: "username = :username",
        ExpressionAttributeValues: { ":username": username }
    }

    const command = new ScanCommand(input)
    const response = await db.send(command)

    const user = response.Items?.[0]
    if (!user) {
        throw new UsernameInvalidError("Username doesn't match a user in the database.")
    }

    const match = await bcrypt.compare(password, user.password)
    if (!match) {
        throw new PasswordInvalidError("Incorrect password")
    }
    
    // removes the hash from the object in dynamodb to send to frontend
    const { password: _hash, ...safeUser } = user
    return safeUser
}

export default loginUser