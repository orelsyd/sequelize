const express = require("express");
const User = require("../models/user");

const r = express.Router();

r.post("/signup", async function (req, res) {
  try {
    const b = req.body;

    if (!b.email) {
      res.status(400);
      res.json({ message: "email is required" });
    } else if (!b.password) {
      res.status(400);
      res.json({ message: "password is required" });
    } else {
      const data = await User.findOne({
        where: {
          email: b.email,
        },
      });

      if (data === null) {
        const u = User.build({
          name: b.name,
          email: b.email,
          password: b.password,
          role: b.role,
        });
        await u.save();
        res.status(201);
        res.json({ message: "user added successfully" });
      } else {
        res.status(409);
        res.json({ message: "email already exists" });
      }
    }
  } catch (e) {
    res.status(400);
    res.json({ message: e.message });
  }
});

r.put("/:id", async function (req, res) {
  try {
    const b = req.body;
    const id = Number(req.params.id);
    let user = null;

    if (b.email) {
      user = await User.findOne({
        where: {
          email: b.email,
        },
      });
    }

    if (user !== null && user.id !== id) {
      res.status(409);
      res.json({ message: "email already exists" });
    } else {
      await User.upsert(
        {
          id: req.params.id,
          name: b.name,
          email: b.email,
          password: b.password,
          role: b.role,
        },
        {
          validate: false,
        }
      );
      res.json({ message: "user created or updated successfully" });
    }
  } catch (e) {
    res.status(400);
    res.json({ message: e.message });
  }
});

r.get("/by-email", async function (req, res) {
  try {
    const u = await User.findOne({
      where: {
        email: req.query.email,
      },
      attributes: {
        exclude: ["password"],
      },
    });

    if (u === null) {
      res.status(404);
      res.json({ message: "no user found" });
    } else {
      res.json({ user: u });
    }
  } catch (e) {
    res.status(400);
    res.json({ message: e.message });
  }
});

r.get("/:id", async function (req, res) {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: {
        exclude: ["role", "password"],
      },
    });

    if (user === null) {
      res.status(404);
      res.json({ message: "no user found" });
    } else {
      res.json(user);
    }
  } catch (e) {
    res.status(400);
    res.json({ message: e.message });
  }
});

module.exports = r;
