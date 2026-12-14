import morgan from 'morgan';

export function createRequestLogger(nodeEnv = 'development') {
  if (nodeEnv === 'test') {
    return (_req, _res, next) => next();
  }

  const format = nodeEnv === 'production' ? 'combined' : 'dev';
  return morgan(format);
}
