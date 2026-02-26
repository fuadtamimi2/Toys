const express = require("express");
const { ToyModel, validateToy } = require("../models/ToyModel");
const { auth } = require("../middlewares/auth");

const router = express.Router();


router.get("/", async (req, res) => {
  try {
    const limit = 10;
    const skip = Math.max(Number(req.query.skip) || 0, 0);

    const sortAllowed = ["_id", "price", "name", "category"];
    const sort = sortAllowed.includes(req.query.sort) ? req.query.sort : "_id";
    const reverse = req.query.reverse === "yes" ? 1 : -1;

    const searchQ = req.query.s;
    const cat = req.query.cat;
    const user_id = req.query.user_id;

    const findmongo = {};

    if (cat) {
      findmongo.category = new RegExp(`^${cat}$`, "i");
    }

    if (user_id) {
      findmongo.user_id = user_id;
    }

    if (searchQ) {
      const searchExp = new RegExp(searchQ, "i");
      findmongo.$or = [{ name: searchExp }, { info: searchExp }];
    }

    const data = await ToyModel.find(findmongo)
      .limit(limit)
      .skip(skip)
      .sort({ [sort]: reverse });

    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err });
  }
});


router.get("/search", async (req, res) => {
  try {
    const limit = 10;
    const skip = Math.max(Number(req.query.skip) || 0, 0);

    const searchQ = req.query.s;
    if (!searchQ) {
      return res.status(400).json({ msg: "Missing search query: s" });
    }

    const searchExp = new RegExp(searchQ, "i");
    const findmongo = { $or: [{ name: searchExp }, { info: searchExp }] };

    const data = await ToyModel.find(findmongo).limit(limit).skip(skip);
    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err });
  }
});


router.get("/category/:catname", async (req, res) => {
  try {
    const limit = 10;
    const skip = Math.max(Number(req.query.skip) || 0, 0);

    const catname = req.params.catname;

    // Check if category exists
    const categories = await ToyModel.distinct("category");
    if (!categories.includes(catname)) {
      return res.status(400).json({ msg: "Category not found" });
    }

    // Simple direct filter
    const data = await ToyModel.find({ category: catname })
      .limit(limit)
      .skip(skip);

    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err });
  }
});


router.get("/prices", async (req, res) => {
  try {
    const limit = 10;
    const skip = Math.max(Number(req.query.skip) || 0, 0);

    const min = req.query.min !== undefined ? Number(req.query.min) : 0;
    const max = req.query.max !== undefined ? Number(req.query.max) : Infinity;

    if (Number.isNaN(min) || Number.isNaN(max)) {
      return res.status(400).json({ msg: "min/max must be numbers" });
    }

    const findmongo = { price: { $gte: min, $lte: max } };

    const data = await ToyModel.find(findmongo).limit(limit).skip(skip);
    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err });
  }
});


router.get("/single/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const data = await ToyModel.findOne({ _id: id });
    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err });
  }
});


router.get("/count", async (req, res) => {
  try {
    const count = await ToyModel.countDocuments({});
    res.json({ count });
  } catch (err) {
    console.log(err);
    res.status(502).json({ err });
  }
});


router.post("/", auth, async (req, res) => {
  const validBody = validateToy(req.body);
  if (validBody.error) {
    return res.status(400).json(validBody.error.details);
  }

  try {
    const toy = new ToyModel(req.body);
    toy.user_id = req.tokenData._id;

    await toy.save();
    res.status(201).json(toy);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err });
  }
});


router.put("/:id", auth, async (req, res) => {
  const validBody = validateToy(req.body);
  if (validBody.error) {
    return res.status(400).json(validBody.error.details);
  }

  try {
    const id = req.params.id;

    const data = await ToyModel.updateOne(
      { _id: id, user_id: req.tokenData._id },
      req.body
    );

    if (data.matchedCount === 0) {
      return res.status(403).json({ msg: "Not allowed or toy not found" });
    }

    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const id = req.params.id;

    const data = await ToyModel.deleteOne({
      _id: id,
      user_id: req.tokenData._id,
    });

    if (data.deletedCount === 0) {
      return res.status(403).json({ msg: "Not allowed or toy not found" });
    }

    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err });
  }
});

module.exports = router;
