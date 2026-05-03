const validate = (schema) => (req, res, next) => {
  try {
    const { error } = schema.validate(req.body || {}, {
      abortEarly: false,
      allowUnknown: true,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    next();
  } catch (err) {
    next(err); // now safe because global handler hai
  }
};

export default validate;
