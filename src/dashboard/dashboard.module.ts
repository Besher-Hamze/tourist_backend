import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DashboardController } from './dashboard.controller';
import { User, UserSchema } from '../schemas/user.schema';
import { Place, PlaceSchema } from '../schemas/place.schema';
import { Comment, CommentSchema } from '../schemas/comment.schema';
import { Rate, RateSchema } from '../schemas/rate.schema';
import { Category, CategorySchema } from '../schemas/category.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Place.name, schema: PlaceSchema },
      { name: Comment.name, schema: CommentSchema },
      { name: Rate.name, schema: RateSchema },
      { name: Category.name, schema: CategorySchema },
    ]),
  ],
  controllers: [DashboardController],
})
export class DashboardModule {}
