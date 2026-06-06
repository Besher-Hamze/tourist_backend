import { Controller, Get, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../schemas/user.schema';
import { Place, PlaceDocument } from '../schemas/place.schema';
import { Comment, CommentDocument } from '../schemas/comment.schema';
import { Rate, RateDocument } from '../schemas/rate.schema';
import { Category, CategoryDocument } from '../schemas/category.schema';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../schemas/user.schema';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class DashboardController {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Place.name) private placeModel: Model<PlaceDocument>,
    @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
    @InjectModel(Rate.name) private rateModel: Model<RateDocument>,
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  @Get('stats')
  async getStats() {
    const [users, places, comments, ratings, categories] = await Promise.all([
      this.userModel.countDocuments({ role: UserRole.USER }),
      this.placeModel.countDocuments(),
      this.commentModel.countDocuments(),
      this.rateModel.countDocuments(),
      this.categoryModel.countDocuments(),
    ]);
    return { users, places, comments, ratings, categories };
  }
}
