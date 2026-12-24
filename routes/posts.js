const express = require("express");
const User = require("../models/user");
const Post = require("../models/post");
const Comment = require("../models/comment");

const r = express.Router();

r.post("/", async function (req, res) {
  try {
    const b = req.body;
    const p = new Post({
      title: b.title,
      content: b.content,
      userId: b.userId,
    });
    await p.save();
    res.status(201);
    res.json({ message: "Post Created Successfully" });
  } catch (e) {
    res.status(400);
    res.json({ message: e.message });
  }
});

r.delete("/:postId", async function (req, res) {
  try {
    const uid = Number(req.body.userId);
    const p = await Post.findByPk(req.params.postId);

    if (p === null) {
      res.status(404);
      res.json({ message: "post not found" });
    } else if (p.userId !== uid) {
      res.status(403);
      res.json({ message: "you are not authorized to delete this post" });
    } else {
      await p.destroy();
      res.json({ message: "post deleted" });
    }
  } catch (e) {
    res.status(400);
    res.json({ message: e.message });
  }
});

r.get("/details", async function (req, res) {
  try {
    const posts = await Post.findAll({
      attributes: ["id", "title"],
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name"],
        },
        {
          model: Comment,
          as: "comments",
          attributes: ["id", "content"],
        },
      ],
    });
    res.json(posts);
  } catch (e) {
    res.status(400);
    res.json({ message: e.message });
  }
});

r.get("/comment-count", async function (req, res) {
  try {
    const posts = await Post.findAll({
      attributes: ["id", "title"],
      include: [
        {
          model: Comment,
          as: "comments",
          attributes: ["id"],
        },
      ],
    });

    const data = [];
    for (let i = 0; i < posts.length; i++) {
      const p = posts[i];
      const c = p.comments;
      data.push({
        id: p.id,
        title: p.title,
        commentCount: c.length,
      });
    }
    res.json(data);
  } catch (e) {
    res.status(400);
    res.json({ message: e.message });
  }
});

module.exports = r;
