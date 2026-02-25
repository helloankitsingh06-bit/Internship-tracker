const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const Internship = require("../models/Internship");

// ✅ CREATE internship
router.post("/", auth, async (req, res) => {
  try {
    const { company, role, status, deadline, notes } = req.body;

    const item = await Internship.create({
      userId: req.userId,
      company,
      role,
      status: status || "Applied",
      deadline: deadline || null,
      notes: notes || "",
    });

    res.json(item);
  } catch (err) {
    console.log("CREATE INTERNSHIP ERROR =>", err);
    res.status(500).json("Server error");
  }
});

// ✅ GET all internships for logged-in user
router.get("/", auth, async (req, res) => {
  try {
    const list = await Internship.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    console.log("GET INTERNSHIP ERROR =>", err);
    res.status(500).json("Server error");
  }
});

// ✅ UPDATE internship (status/company/role/deadline/notes)
router.put("/:id", auth, async (req, res) => {
  try {
    const updated = await Internship.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    );

    if (!updated) return res.status(404).json("Not found");
    res.json(updated);
  } catch (err) {
    console.log("UPDATE INTERNSHIP ERROR =>", err);
    res.status(500).json("Server error");
  }
});

// ✅ DELETE internship
router.delete("/:id", auth, async (req, res) => {
  try {
    const deleted = await Internship.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!deleted) return res.status(404).json("Not found");
    res.json("Deleted");
  } catch (err) {
    console.log("DELETE INTERNSHIP ERROR =>", err);
    res.status(500).json("Server error");
  }
});

module.exports = router;