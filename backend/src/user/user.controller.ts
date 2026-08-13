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

@Controller('user')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(users_role.USER)
export class UserController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('stores')
  async getStores(@Req() request: any) {
    const userId = request.user.sub;

    const stores = await this.prisma.stores.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        address: true,

        ratings: {
          select: {
            rating: true,
            user_id: true,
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

      const myRating =
        store.ratings.find(
          (rating) => rating.user_id === userId,
        )?.rating ?? null;

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating: Number(averageRating.toFixed(1)),
        totalRatings,
        myRating,
      };
    });
  }

  @Post('ratings')
  async submitRating(
    @Req() request: any,
    @Body()
    body: {
      store_id: number;
      rating: number;
    },
  ) {
    const userId = request.user.sub;

    if (
      !Number.isInteger(body.rating) ||
      body.rating < 1 ||
      body.rating > 5
    ) {
      return {
        message: 'Rating must be an integer between 1 and 5',
      };
    }

    const store = await this.prisma.stores.findUnique({
      where: {
        id: body.store_id,
      },
    });

    if (!store) {
      return {
        message: 'Store not found',
      };
    }

    const existingRating = await this.prisma.ratings.findUnique({
      where: {
        user_id_store_id: {
          user_id: userId,
          store_id: body.store_id,
        },
      },
    });

    if (existingRating) {
      const updatedRating = await this.prisma.ratings.update({
        where: {
          id: existingRating.id,
        },
        data: {
          rating: body.rating,
          updated_at: new Date(),
        },
      });

      return {
        message: 'Rating updated successfully',
        rating: updatedRating,
      };
    }

    const newRating = await this.prisma.ratings.create({
      data: {
        user_id: userId,
        store_id: body.store_id,
        rating: body.rating,
      },
    });

    return {
      message: 'Rating submitted successfully',
      rating: newRating,
    };
  }
}