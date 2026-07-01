import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '@user/user.module';
import { Damage } from '@damage/damage.entity';
import { DamageController } from '@damage/damage.controller';
import { DamageService } from '@damage/damage.service';

@Module({
  imports: [UserModule, TypeOrmModule.forFeature([Damage])],
  controllers: [DamageController],
  providers: [DamageService],
  exports: [DamageService],
})
export class DamageModule {}
