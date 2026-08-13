import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { users_role } from '../../generated/prisma/enums';
import { PrismaService } from '../prisma/prisma.service';

@Controller('owner')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(users_role.STORE_OWNER)
export class OwnerController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('stores')
  async createStore(
    @Req() request: any,
    @Body()
    body: {
      name: string;
      email: string;
      address: string;
    },
  ) {
    const ownerId = request.user.sub;

    const store = await this.prisma.stores.create({
      data: {
        name: body.name,
        email: body.email,
        address: body.address,
        owner_id: ownerId,
      },
    });

    return {
      message: 'Store created successfully',
      store,
    };
  }

  @Get('stores')
  async getMyStores(@Req() request: any) {
    const ownerId = request.user.sub;

    const stores = await this.prisma.stores.findMany({
      where: {
        owner_id: ownerId,
      },
      include: {
        ratings: {
          select: {
            id: true,
            rating: true,
            user_id: true,
            created_at: true,
            users: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        id: 'asc',
      },
    });

    return stores.map((store) => {
      const totalRatings = store.ratings.length;

      const averageRating =
        totalRatings > 0
          ? store.ratings.reduce(
              (sum, item) => sum + item.rating,
              0,
            ) / totalRatings
          : 0;

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating: Number(averageRating.toFixed(1)),
        totalRatings,
        ratings: store.ratings,
      };
    });
  }
}