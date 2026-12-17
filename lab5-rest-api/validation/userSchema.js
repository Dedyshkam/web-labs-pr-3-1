'use strict';
// userSchema.js — схема валідації користувача на основі joi.
// Використовується для POST (створення) і PUT (повна заміна): обидва запити мають містити всі поля.

const Joi = require('joi');

const userSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    'string.base': 'Поле "name" має бути рядком',
    'string.empty': 'Поле "name" не може бути порожнім',
    'string.min': 'Поле "name" має містити щонайменше 2 символи',
    'string.max': 'Поле "name" має містити не більше 100 символів',
    'any.required': 'Поле "name" є обов\'язковим',
  }),
  email: Joi.string().trim().email({ tlds: { allow: false } }).required().messages({
    'string.email': 'Поле "email" має бути коректною адресою',
    'string.base': 'Поле "email" має бути рядком',
    'any.required': 'Поле "email" є обов\'язковим',
  }),
  age: Joi.number().integer().min(0).max(150).required().messages({
    'number.base': 'Поле "age" має бути числом',
    'number.integer': 'Поле "age" має бути цілим числом',
    'number.min': 'Поле "age" не може бути від\'ємним',
    'number.max': 'Поле "age" не може бути більшим за 150',
    'any.required': 'Поле "age" є обов\'язковим',
  }),
});

module.exports = { userSchema };
