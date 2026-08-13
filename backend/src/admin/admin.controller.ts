import {
  Controller,
  Get,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { users_role } from '../../generated/prisma/enums';
import { PrismaService } from '../prisma/prisma.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(users_role.ADMIN)
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('users')
  async getUsers() {
    return this.prisma.users.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        created_at: true,
      },
      orderBy: {
        id: 'asc',
      },
    });
  }

  @Get('stores')
  async getStores() {
    return this.prisma.stores.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        owner_id: true,
        created_at: true,
        updated_at: true,
        users: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            ratings: true,
          },
        },
      },
      orderBy: {
        id: 'asc',
      },
    });
  }

  @Get('ratings')
  async getRatings() {
    return this.prisma.ratings.findMany({
      select: {
        id: true,
        rating: true,
        created_at: true,
        updated_at: true,

        users: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },

        stores: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },

      orderBy: {
        id: 'desc',
      },
    });
  }

  @Get('test')
  testAdminAccess() {
    return {
      message: 'Admin route accessed successfully',
    };
  }
}