const seq = require("sequelize");
const DataTypes = seq.DataTypes;
const sequelize = require("../db/connection");

const User = sequelize.define("User", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  },
  password: {
    type: DataTypes.STRING,
    validate: {
      checkPasswordLength: function (v) {
        if (typeof v !== "string") {
          throw new Error("password must be a string");
        } else if (v.length <= 6) {
          throw new Error("password must be more than 6 characters");
        }
      },
    },
  },
  role: {
    type: DataTypes.ENUM("user", "admin"),
    defaultValue: "user",
  },
});

function checkNameLength(user) {
  if (user.name.length <= 2) {
    throw new Error("name must be more than 2 characters");
  }
}

User.beforeCreate(checkNameLength);

module.exports = User;
