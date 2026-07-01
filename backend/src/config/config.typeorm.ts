import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

// prettier-ignore
export default registerAs('typeorm', (): TypeOrmModuleOptions => ({
    type: 'mysql',
    host: process.env.DB_HOST as string,
    port: parseInt(process.env.DB_PORT as string),
    database: process.env.DB_DATABASE as string,
    username: process.env.DB_USERNAME as string,
    password: process.env.DB_PASSWORD as string,
    autoLoadEntities: true,
    legacySpatialSupport: false,
    synchronize: true,
  }),
);
