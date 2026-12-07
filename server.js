
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

const Law = require("./models/Law");
const sampleLaws = require("./data/laws");
const lawRoutes = require("./routes/lawRoutes");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Frontend files serve karna
app.use(express.static(path.join(__dirname, "public")));

// Law search API
app.use("/api/laws", lawRoutes);

// Server start
async function startServer() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully");

        // Sample data only when database is empty
        const count = await Law.countDocuments();

        if (count === 0) {
            await Law.insertMany(sampleLaws);
            console.log("Demo law data inserted");
        }

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server startup error:", error.message);
        process.exit(1);
    }
}

startServer();
