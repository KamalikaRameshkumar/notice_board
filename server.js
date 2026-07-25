const express = require("express");
const path = require("path");

const db = require("./models/db");

const app = express();
const PORT = 3000;

// ================= MIDDLEWARE =================

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ================= HOME + SEARCH =================

app.get("/", (req, res) => {

    const search = req.query.search || "";

    const sql = `
        SELECT *
        FROM notices
        WHERE title LIKE ?
        OR category LIKE ?
        ORDER BY id DESC
    `;

    db.query(
        sql,
        [
            `%${search}%`,
            `%${search}%`
        ],
        (err, results) => {

            if (err) {

                console.log(err);
                return res.send("Database Error");

            }

            res.render("index", {

                notices: results,
                search: search

            });

        });

});

// ================= ADD PAGE =================

app.get("/add", (req, res) => {

    res.render("add");

});

// ================= SAVE NOTICE =================

app.post("/add", (req, res) => {

    const {
        title,
        description,
        category,
        posted_date,
        expiry_date
    } = req.body;

    const sql = `
    INSERT INTO notices
    (title,description,category,posted_date,expiry_date)
    VALUES(?,?,?,?,?)
    `;

    db.query(
        sql,
        [
            title,
            description,
            category,
            posted_date,
            expiry_date
        ],
        (err) => {

            if (err) {
                console.log(err);
                return res.send("Insert Failed");
            }

            res.redirect("/");

        });

});

// ================= DETAILS =================

app.get("/details/:id", (req, res) => {

    const id = req.params.id;

    db.query(
        "SELECT * FROM notices WHERE id=?",
        [id],
        (err, results) => {

            if (err) {
                console.log(err);
                return res.send("Database Error");
            }

            if (results.length === 0) {
                return res.send("Notice not found");
            }

            res.render("details", {
                notice: results[0]
            });

        });

});

// ================= EDIT PAGE =================

app.get("/edit/:id", (req, res) => {

    const id = req.params.id;

    db.query(
        "SELECT * FROM notices WHERE id=?",
        [id],
        (err, results) => {

            if (err) {
                console.log(err);
                return res.send("Database Error");
            }

            if (results.length === 0) {
                return res.send("Notice not found");
            }

            res.render("edit", {
                notice: results[0]
            });

        });

});

// ================= UPDATE NOTICE =================

app.post("/edit/:id", (req, res) => {

    const id = req.params.id;

    const {
        title,
        description,
        category,
        posted_date,
        expiry_date
    } = req.body;

    const sql = `
    UPDATE notices
    SET
    title=?,
    description=?,
    category=?,
    posted_date=?,
    expiry_date=?
    WHERE id=?
    `;

    db.query(
        sql,
        [
            title,
            description,
            category,
            posted_date,
            expiry_date,
            id
        ],
        (err) => {

            if (err) {
                console.log(err);
                return res.send("Update Failed");
            }

            res.redirect("/");

        });

});

// ================= DELETE =================

app.get("/delete/:id", (req, res) => {

    const id = req.params.id;

    db.query(
        "DELETE FROM notices WHERE id=?",
        [id],
        (err) => {

            if (err) {
                console.log(err);
                return res.send("Delete Failed");
            }

            res.redirect("/");

        });

});
// ================= LOGIN PAGE =================

app.get("/login", (req, res) => {

    res.render("login");

});


// ================= LOGIN =================

app.post("/login", (req, res) => {

    const { username, password } = req.body;

    if (username === "admin" && password === "admin123") {

        return res.redirect("/dashboard");

    }

    res.send(`
        <h2 style="font-family:Arial;text-align:center;margin-top:50px;">
            Invalid Username or Password
            <br><br>
            <a href="/login">Try Again</a>
        </h2>
    `);

});
// ================= DASHBOARD =================

app.get("/dashboard", (req, res) => {

    const sql = `
        SELECT
            COUNT(*) AS totalNotices,
            COUNT(DISTINCT category) AS totalCategories,
            MAX(id) AS latestNotice
        FROM notices
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.log(err);
            return res.send("Dashboard Error");
        }

        res.render("dashboard", {
            totalNotices: results[0].totalNotices,
            totalCategories: results[0].totalCategories,
            latestNotice: results[0].latestNotice || 0
        });

    });

});

// ================= START SERVER =================

app.listen(PORT, () => {

    console.log(`🚀 Server running at http://localhost:${PORT}`);

});