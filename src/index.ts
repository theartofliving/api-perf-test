import { Hono } from "hono"
import { Client } from "pg"

const app = new Hono()

app.get("/", (c) => {
  return c.text("Hello Hono!")
})

app.get("/db-test", async (c) => {
  const startTime = performance.now()
  const connectionString = c.env.HYPERDRIVE.connectionString
  console.log("Environment Variable:", connectionString)
  const client = new Client({
    connectionString,
  })
  try {
    // Connect to the database
    await client.connect()
    console.log("Connected to PostgreSQL database")
    
    const datacenter = c.req.raw.cf?.colo || "unknown"
    console.log("Request served from datacenter:", datacenter)

    // Perform a simple query
    const result = await client.query("SELECT 1;")
    const endTime = performance.now()

    return c.json({
      success: true,
      result: result.rows,
      queryTimeMs: `${endTime - startTime} ms`,
      datacenter: c.req.raw.cf?.colo || "unknown",
    })
  } catch (error: any) {
    console.error("Database error:", error.message)

    return c.text("Internal error occurred", { status: 500 })
  }
})

export default app
