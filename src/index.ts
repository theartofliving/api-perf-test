import { Hono } from "hono"
import { Client } from "pg"

const app = new Hono()

app.get("/", (c) => {
  return c.text("Hello Hono!")
})

app.get("/db-test", async (c) => {
  const startTime = performance.now()
  console.log("Environment Variable:", c.env.HYPERDRIVE.connectionString)
  const client = new Client({
    connectionString: c.env.HYPERDRIVE.connectionString,
  })
  try {
    // Connect to the database
    await client.connect()
    console.log("Connected to PostgreSQL database")

    // Perform a simple query
    const result = await client.query("SELECT 1;")
    const endTime = performance.now()

    return c.json({
      success: true,
      result: result.rows,
      queryTimeMs: `${endTime - startTime} ms`,
    })
  } catch (error: any) {
    console.error("Database error:", error.message)

    return c.text("Internal error occurred", { status: 500 })
  }
})

export default app
