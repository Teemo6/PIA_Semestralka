import { Module } from '@nestjs/common';
import { UserService } from '@user/user.service';
import { UserController } from '@user/user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '@user/user.entity';
import { Damage } from '@damage/damage.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Damage])],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
