import { Module } from '@nestjs/common';
import { PusherService } from '@pusher/pusher.service';
import { PusherController } from '@pusher/pusher.controller';
import { UserModule } from '@user/user.module';
import { ConfigService } from '@nestjs/config';
import * as Pusher from 'pusher';

@Module({
  imports: [UserModule],
  controllers: [PusherController],
  providers: [
    PusherService,
    {
      provide: Pusher,
      inject: [ConfigService],
      useFactory: async (configService: ConfigService): Promise<Pusher> => {
        return new Pusher(configService.get('pusher') as Pusher.Options);
      },
    },
  ],
})
export class PusherModule {}
