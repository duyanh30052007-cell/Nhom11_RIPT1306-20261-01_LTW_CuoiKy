const Room = require('../models/Room');
const Showtime = require('../models/Showtime');

// GET /api/rooms
const getRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find().sort({ name: 1 });
    res.status(200).json({
      success: true,
      data: rooms,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/rooms (Admin)
const createRoom = async (req, res, next) => {
  try {
    const { name, rows, cols, vipRows, basePrice, vipPrice } = req.body;
    const normalizedVipRows = Array.isArray(vipRows)
      ? vipRows.map((r) => String(r).trim().toUpperCase()).filter(Boolean)
      : [];

    const room = await Room.create({
      name,
      rows: Number(rows),
      cols: Number(cols),
      vipRows: normalizedVipRows,
      basePrice: Number(basePrice),
      vipPrice: Number(vipPrice),
    });

    res.status(201).json({
      success: true,
      message: 'Tạo phòng chiếu mới thành công!',
      data: room,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/rooms/:id (Admin)
const updateRoom = async (req, res, next) => {
  try {
    const { name, rows, cols, vipRows, basePrice, vipPrice } = req.body;
    const normalizedVipRows = Array.isArray(vipRows)
      ? vipRows.map((r) => String(r).trim().toUpperCase()).filter(Boolean)
      : undefined;

    const updatePayload = {
      ...(name !== undefined && { name }),
      ...(rows !== undefined && { rows: Number(rows) }),
      ...(cols !== undefined && { cols: Number(cols) }),
      ...(normalizedVipRows !== undefined && { vipRows: normalizedVipRows }),
      ...(basePrice !== undefined && { basePrice: Number(basePrice) }),
      ...(vipPrice !== undefined && { vipPrice: Number(vipPrice) }),
    };

    const room = await Room.findByIdAndUpdate(req.params.id, updatePayload, {
      new: true,
      runValidators: true,
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phòng chiếu.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Cập nhật phòng chiếu thành công!',
      data: room,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/rooms/:id (Admin)
const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phòng chiếu.',
      });
    }

    const hasShowtimes = await Showtime.exists({ room: room._id });
    if (hasShowtimes) {
      return res.status(400).json({
        success: false,
        message: 'Không thể xóa phòng đang có lịch chiếu.',
      });
    }

    await room.deleteOne();
    res.status(200).json({
      success: true,
      message: 'Đã xóa phòng chiếu thành công!',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRooms, createRoom, updateRoom, deleteRoom };
