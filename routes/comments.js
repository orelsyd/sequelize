const express = require("express");
const seq = require("sequelize");
const Op = seq.Op;
const User = require("../models/user");
const Post = require("../models/post");
const Comment = require("../models/comment");

const r = express.Router();

r.post("/", async function (req, res) {
  try {
    await Comment.bulkCreate(req.body.comments);
    res.status(201);
    res.json({ message: "comments created" });
  } catch (e) {
    res.status(400);
    res.json({ message: e.message });
  }
});

r.patch("/:commentId", async function (req, res) {
  try {
    const uid = Number(req.body.userId);
    const c = await Comment.findByPk(req.params.commentId);

    if (c === null) {
      res.status(404);
      res.json({ message: "comment not found" });
    } else if (c.userId !== uid) {
      res.status(403);
      res.json({ message: "you are not authorized to update this comment" });
    } else {
      c.content = req.body.content;
      await c.save();
      res.json({ message: "comment updated." });
    }
  } catch (e) {
    res.status(400);
    res.json({ message: e.message });
  }
});

r.post("/find-or-create", async function (req, res) {
  try {
    const b = req.body;
    const data = await Comment.findOrCreate({
      where: {
        postId: b.postId,
        userId: b.userId,
        content: b.content,
      },
    });
    res.json({ comment: data[0], created: data[1] });
  } catch (e) {
    res.status(400);
    res.json({ message: e.message });
  }
});

r.get("/search", async function (req, res) {
  try {
    const word = req.query.word;

    if (!word) {
      res.status(400);
      res.json({ message: "word is required" });
    } else {
      const result = await Comment.findAndCountAll({
        where: {
          content: {
            [Op.like]: "%" + word + "%",
          },
        },
      });

      if (result.count === 0) {
        res.status(404);
        res.json({ message: "no comments found" });
      } else {
        res.json({ count: result.count, comments: result.rows });
      }
    }
  } catch (e) {
    res.status(400);
    res.json({ message: e.message });
  }
});

r.get("/newest/:postId", async function (req, res) {
  try {
    const data = await Comment.findAll({
      where: {
        postId: req.params.postId,
      },
      attributes: ["id", "content", "createdAt"],
      order: [
        ["createdAt", "DESC"],
        ["id", "DESC"],
      ],
      limit: 3,
    });
    res.json(data);
  } catch (e) {
    res.status(400);
    res.json({ message: e.message });
  }
});

r.get("/details/:id", async function (req, res) {
  try {
    const c = await Comment.findByPk(req.params.id, {
      attributes: ["id", "content"],
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name", "email"],
        },
        {
          model: Post,
          as: "post",
          attributes: ["id", "title", "content"],
        },
      ],
    });

    if (c === null) {
      res.status(404);
      res.json({ message: "no comment found" });
    } else {
      res.json(c);
    }
  } catch (e) {
    res.status(400);
    res.json({ message: e.message });
  }
});

module.exports = r;
