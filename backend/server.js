const express = require("express")
const cors = require("cors")
const { Pool } = require("pg")

const app = express()

app.use(cors())
app.use(express.json())

const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "quizapp",
    password: "958181630",
    port: 5432,
})

// API Route
app.get("/questions/:technology", async (req, res) => {

    const technology = req.params.technology

    try {

        const result = await pool.query(
            "SELECT * FROM questions WHERE technology = $1",
            [technology]
        )

        res.json(result.rows)

    } catch (error) {

        console.log(error)

        res.status(500).json({
            error: "Server Error"
        })
    }
})

app.listen(5000, () => {
    console.log("Server running on port 5000")
})