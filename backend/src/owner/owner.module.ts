import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { OwnerController } from './owner.controller';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: {
        expiresIn: '1d',
      },
    }),
  ],
  controllers: [OwnerController],
  providers: [PrismaService, JwtAuthGuard, RolesGuard],
})
export class OwnerModule {}