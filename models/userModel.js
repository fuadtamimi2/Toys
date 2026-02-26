const mongoose = require("mongoose");
const Joi = require("joi");
const jwt = require("jsonwebtoken");

const schema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
});

exports.UserModel = mongoose.model("users", schema);

exports.createToken = (_user_id) => {
  return jwt.sign({ _id: _user_id }, process.env.TOKEN_SECRET, {
    expiresIn: "600mins",
  });
};

exports.validUser = (_reqBody) => {
  const joiSchema = Joi.object({
    name: Joi.string().min(2).max(99).required(),
    email: Joi.string().min(2).max(99).email().required(),
    password: Joi.string().min(3).max(99).required(),
  });
  return joiSchema.validate(_reqBody);
};

exports.validLogin = (_reqBody) => {
  const joiSchema = Joi.object({
    email: Joi.string().min(2).max(99).email().required(),
    password: Joi.string().min(3).max(99).required(),
  });
  return joiSchema.validate(_reqBody);
};