const Joi = require('joi');

module.exports.requirementJoiSchema= Joi.object({
  requirement: Joi.object({
    title: Joi.string()
      .trim()
      .min(3)
      .max(200)
      .required(),

    category: Joi.string()
      .valid(
        'books',
        'furniture',
        'laboratory_equipment',
        'sports_equipment',
        'technology',
        'teaching_support',
        'other'
      )
      .required(),

    quantity: Joi.number()
      .integer()
      .min(1)
      .required(),

    status: Joi.string()
      .valid('pending', 'immediate', 'low', 'medium')
      .default('pending')
      .required(),

    description: Joi.string()
      .trim()
      .min(5)
      .allow('', null),

    expectedDate: Joi.date()
      .greater('now')
      .optional()
  }).required()
});

module.exports.commentJoiSchema = Joi.object({
  comment: Joi.object({
    comment: Joi.string().trim().min(1).required()
  }).required()
});


