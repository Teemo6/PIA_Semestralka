import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '@user/user.module';
import { DamageModule } from '@damage/damage.module';
import { DocumentModule } from '@document/document.module';
import { AuthModule } from '@auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { PusherModule } from '@pusher/pusher.module';
import { AppLoggerMiddleware } from './app.logger.middleware';
import typeOrmConfig from '@config/config.typeorm';
import pusherConfig from '@config/config.pusher';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      expandVariables: true,
      load: [typeOrmConfig, pusherConfig],
    }),

    // TypeORM
    TypeOrmModule.forRootAsync({
      useFactory: typeOrmConfig,
    }),

    // Backend modules
    UserModule,
    DamageModule,
    DocumentModule,

    // Auth module
    AuthModule,

    // Live chat module
    PusherModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule implements NestModule {
  // Logger middleware
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(AppLoggerMiddleware).forRoutes('*');
  }
}
