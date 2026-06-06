import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SeedService } from './seed.service';
import { User, UserSchema } from '../schemas/user.schema';
import { Category, CategorySchema } from '../schemas/category.schema';
import { Place, PlaceSchema } from '../schemas/place.schema';
import { PlacesModule } from '../places/places.module';

@Module({
  imports: [
    PlacesModule,
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Category.name, schema: CategorySchema },
      { name: Place.name, schema: PlaceSchema },
    ]),
  ],
  providers: [SeedService],
})
export class SeedModule {}
