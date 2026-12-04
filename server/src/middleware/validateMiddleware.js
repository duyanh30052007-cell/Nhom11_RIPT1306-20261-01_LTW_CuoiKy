const validateRequiredFields = (fields) => (req, res, next) => {
  const missingFields = fields.filter((field) => {
    const val = req.body[field];
    return val === undefined || val === null || (typeof val === 'string' && val.trim() === '');
  });

  if (missingFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Thiếu thông tin bắt buộc: ${missingFields.join(', ')}`,
    });
  }

  next();
};

module.exports = { validateRequiredFields };
