const express = require('express');
const router = express.Router();
const roleModel = require('../schemas/role');
const userModel = require('../schemas/users');

// CRUD Role
router.get('/', async (req, res) => {
    const roles = await roleModel.find();
    res.json(roles);
});

router.post('/', async (req, res) => {
    try {
        const newRole = new roleModel(req.body);
        await newRole.save();
        res.status(201).json(newRole);
    } catch (err) { res.status(400).json(err.message); }
});

router.get('/:id', async (req, res) => {
    const role = await roleModel.findById(req.params.id);
    res.json(role);
});

// 4. GET /roles/:id/users - Lấy tất cả user thuộc role này
router.get('/:id/users', async (req, res) => {
    try {
        const users = await userModel.find({ role: req.params.id, isDeleted: false });
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;