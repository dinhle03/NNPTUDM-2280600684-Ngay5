const express = require("express");
const router = express.Router();
const userModel = require("../schemas/users");

// 1. Get All User (có query theo username includes)
router.get("/", async (req, res) => {
  try {
    const { username } = req.query;
    let query = { isDeleted: false };
    if (username) {
      query.username = { $regex: username, $options: "i" }; // 'i' là không phân biệt hoa thường
    }
    const users = await userModel.find(query).populate("role");
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 1. Get User theo ID
router.get("/:id", async (req, res) => {
  try {
    const user = await userModel
      .findOne({ _id: req.params.id, isDeleted: false })
      .populate("role");
    if (!user) return res.status(404).json({ message: "Không tìm thấy user" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 1. Create User
router.post("/", async (req, res) => {
  try {
    const newUser = new userModel(req.body);
    const savedUser = await newUser.save();
    res.status(201).json(savedUser);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 1. Update User
router.put("/:id", async (req, res) => {
  try {
    const updatedUser = await userModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 1. Xóa mềm (Soft Delete)
router.delete("/:id", async (req, res) => {
  try {
    await userModel.findByIdAndUpdate(req.params.id, { isDeleted: true });
    res.json({ message: "Xóa thành công (soft delete)" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. POST /restore/:id
router.post("/restore/:id", async (req, res) => {
  try {
    const user = await userModel.findByIdAndUpdate(
      req.params.id,
      { isDeleted: false },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy ID người dùng" });
    }

    res.json({
      message: "Khôi phục người dùng thành công!",
      user: user,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Lỗi server hoặc ID không đúng định dạng" });
  }
});
// 3. POST /enable
router.post("/enable", async (req, res) => {
  try {
    const { email, username } = req.body;
    const user = await userModel.findOneAndUpdate(
      { email, username, isDeleted: false },
      { status: true },
      { new: true }
    );
    if (!user)
      return res.status(404).json({ message: "Thông tin không chính xác" });
    res.json({ message: "Đã kích hoạt trạng thái true", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 4. POST /disable
router.post("/disable", async (req, res) => {
  try {
    const { email, username } = req.body;
    const user = await userModel.findOneAndUpdate(
      { email, username, isDeleted: false },
      { status: false },
      { new: true }
    );
    if (!user)
      return res.status(404).json({ message: "Thông tin không chính xác" });
    res.json({ message: "Đã tắt trạng thái false", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
