import Joi from 'joi';

/**
 * Validate code analysis request
 */
export const analyzeCodeSchema = Joi.object({
  code: Joi.string().required().min(1).max(50000),
  language: Joi.string().required().valid(
    'javascript', 'typescript', 'python', 'java', 'cpp', 'c', 'csharp', 
    'go', 'rust', 'ruby', 'php', 'swift', 'kotlin', 'scala', 'other'
  ),
  task: Joi.string().required().valid('explain', 'find_bugs', 'optimize'),
  constraints: Joi.string().optional().allow('').max(1000),
});

/**
 * Validate request against schema
 * @param {Object} data - Data to validate
 * @param {Object} schema - Joi schema
 * @returns {Object} - Validation result
 */
export function validate(data, schema) {
  return schema.validate(data, { abortEarly: false });
}

