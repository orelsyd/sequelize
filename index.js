const express = require("express");
const sequelize = require("./db/connection");
const User = require("./models/user");
const Post = require("./models/post");
const Comment = require("./models/comment");
const ur = require("./routes/users");
const pr = require("./routes/posts");
const cr = require("./routes/comments");

User.hasMany(Post, { foreignKey: "userId" });
Post.belongsTo(User, { foreignKey: "userId", as: "user" });

User.hasMany(Comment, { foreignKey: "userId" });
Comment.belongsTo(User, { foreignKey: "userId", as: "user" });

Post.hasMany(Comment, { foreignKey: "postId", as: "comments" });
Comment.belongsTo(Post, { foreignKey: "postId", as: "post" });

const app = express();

app.use(express.json());

app.use("/users", ur);
app.use("/user", ur);
app.use("/posts", pr);
app.use("/comments", cr);

async function run() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log("Database connected");
    app.listen(3000, function () {
      console.log("server is running on port 3000");
    });
  } catch (e) {
    console.log(e.message);
  }
}

run();
