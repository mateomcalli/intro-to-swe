import { db } from "../db/client";
import { ScanCommand } from "@aws-sdk/lib-dynamodb";


const getUser = async (username: string) => {
    const input = {
        TableName: "pilot-data",
        FilterExpression: "username = :username",
        ExpressionAttributeValues: { ":username": username }
    }

    const command = new ScanCommand(input)
    const response = await db.send(command)

    return response.Items ?? []
}

export default getUser