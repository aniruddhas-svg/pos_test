const express = require("express");
const cors = require("cors");
const pool=require("./config/db.js");

const app = express();
app.use(cors());
app.use(express.json());

const authRoutes = require("./routes/auth.routes");
const customerRoutes = require("./routes/customer.routes");
const catalogueRoutes = require("./routes/catalogue.routes");
const quoteRoutes = require("./routes/quote.routes");

app.use("/api/auth", authRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/catalogue", catalogueRoutes);
app.use("/api/quote", quoteRoutes);

pool.getConnection().then((connection) =>{
  console.log("MySql connected succesfuly");
  connection.release();
})
.catch((err) => {
  console.log("MySql connection failed", err.message);
})

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`server running at http://localhost:${PORT}`);
});


