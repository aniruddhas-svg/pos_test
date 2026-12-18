const express = require("express");
const router = express.Router();

// const  userLogin= require("../static-data/userLogin.json");
// const userLogout = require("../static-data/userLogout.json");

const {login, logout}= require("../controllers/auth.controller");

router.post("/login", login);

router.post("/logout", logout);

module.exports = router;
