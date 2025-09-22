const Joi = require('joi');
const logger = require('../utils/logger');

/**
 * Validation middleware factory
 */
const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error, value } = Joi.object(schema).validate(req.body);
    
    if (error) {
      logger.warn('Request validation failed', {
        correlationId: req.correlationId,
        path: req.path,
        method: req.method,
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message,
        })),
      });

      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message,
        })),
        correlationId: req.correlationId,
      });
    }

    // Replace req.body with validated and sanitized data
    req.body = value;
    next();
  };
};

/**
 * Common validation schemas
 */
const schemas = {
  userId: Joi.string().min(1).max(100).required(),
  mode: Joi.string().valid('duress', 'normal').required(),
  dataType: Joi.string().valid('transactions', 'balance', 'profile').required(),
  timeframe: Joi.string().valid('week', 'month', 'quarter', 'year').default('month'),
  count: Joi.number().integer().min(1).max(100).default(20),
  behaviorType: Joi.string().valid('spending', 'login', 'navigation').required(),
  duration: Joi.number().integer().min(1).max(365).default(30),
};

/**
 * Validation schema builders
 */
const buildSchema = (fields) => {
  const schema = {};
  
  Object.keys(fields).forEach(field => {
    const rules = fields[field].split('.');
    let validation = Joi;
    
    rules.forEach(rule => {
      if (rule === 'string') {
        validation = validation.string();
      } else if (rule === 'number') {
        validation = validation.number();
      } else if (rule === 'array') {
        validation = validation.array();
      } else if (rule === 'object') {
        validation = validation.object();
      } else if (rule === 'boolean') {
        validation = validation.boolean();
      } else if (rule === 'required') {
        validation = validation.required();
      } else if (rule.startsWith('min(')) {
        const value = parseInt(rule.match(/\d+/)[0]);
        validation = validation.min(value);
      } else if (rule.startsWith('max(')) {
        const value = parseInt(rule.match(/\d+/)[0]);
        validation = validation.max(value);
      } else if (rule.startsWith('valid(')) {
        const values = rule.match(/\((.+)\)/)[1].split(',');
        validation = validation.valid(...values);
      } else if (rule.startsWith('default(')) {
        const value = rule.match(/\((.+)\)/)[1];
        validation = validation.default(isNaN(value) ? value : Number(value));
      } else if (rule === 'integer') {
        validation = validation.integer();
      }
    });
    
    schema[field] = validation;
  });
  
  return schema;
};

module.exports = {
  validateRequest,
  schemas,
  buildSchema,
};
