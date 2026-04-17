process.env.NODE_ENV = 'test';

if (process.env.DB_NAME_TEST) {
  process.env.DB_NAME = process.env.DB_NAME_TEST;
}

process.env.SWAGGER_ENABLED = 'false';
