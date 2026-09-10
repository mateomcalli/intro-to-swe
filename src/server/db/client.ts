import "server-only";

/**
 * DB connection client instance adapter.
 */
class DatabaseClient {
  private connected: boolean = true;

  public isConnected(): boolean {
    return this.connected;
  }
}

export const db = new DatabaseClient();
