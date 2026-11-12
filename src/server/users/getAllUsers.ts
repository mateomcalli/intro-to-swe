import { db } from "../db/client";
import { ScanCommand } from "@aws-sdk/lib-dynamodb";

const input = {
    TableName: "pilot-data"
}

const getAllUsers = async () => {
    const command = new ScanCommand(input)
    const response = await db.send(command)

    return response.Items ?? []
}

export default getAllUsers