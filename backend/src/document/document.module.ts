import { Module } from '@nestjs/common';
import { DocumentController } from '@document/document.controller';
import { DocumentService } from '@document/document.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Document } from '@document/document.entity';
import { DamageModule } from '@damage/damage.module';
import { UserModule } from '@user/user.module';

@Module({
  imports: [DamageModule, UserModule, TypeOrmModule.forFeature([Document])],
  controllers: [DocumentController],
  providers: [DocumentService],
  exports: [DocumentService],
})
export class DocumentModule {}
