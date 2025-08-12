import Joi from 'joi';

const PARAMS = {
  REDIS_HOST: Joi.string().required(),
  REDIS_PORT: Joi.number().default(6379),
  VIDEO_INPUT_DIR: Joi.string().required(),
  VIDEO_OUTPUT_DIR: Joi.string().required(),
};

export const configSchema = Joi.object<typeof PARAMS>(PARAMS);
