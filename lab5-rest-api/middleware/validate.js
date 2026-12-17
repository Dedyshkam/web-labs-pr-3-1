'use strict';
// validate.js — middleware, що перевіряє req.body за схемою joi.
// Якщо дані невалідні, повертає 400 з масивом помилок. Інакше передає управління далі.

function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // зібрати всі помилки, а не лише першу
      stripUnknown: false, // зайві поля вважаються помилкою
    });

    if (error) {
      return res.status(400).json({
        error: 'Невалідні дані',
        details: error.details.map((d) => d.message),
      });
    }

    req.body = value; // у контролері вже очищені та нормалізовані дані
    next();
  };
}

module.exports = { validate };
