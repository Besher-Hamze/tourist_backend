import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { CreateRateDto } from './dto/rate.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../schemas/user.schema';

@Controller('ratings')
export class RatingsController {
  constructor(private ratingsService: RatingsService) {}

  @Get()
  findAll(@Query('placeId') placeId?: string) {
    if (placeId) return this.ratingsService.findByPlace(placeId);
    return this.ratingsService.findAll();
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  getMyRating(
    @CurrentUser() user: { userId: string },
    @Query('placeId') placeId: string,
  ) {
    return this.ratingsService.getUserRating(user.userId, placeId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  rate(
    @CurrentUser() user: { userId: string },
    @Body() dto: CreateRateDto,
  ) {
    return this.ratingsService.createOrUpdate(user.userId, dto);
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  adminFindAll() {
    return this.ratingsService.findAll();
  }
}
