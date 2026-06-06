import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { User, UserDocument, UserRole } from '../schemas/user.schema';
import { Category, CategoryDocument } from '../schemas/category.schema';
import { Place, PlaceDocument } from '../schemas/place.schema';
import { PlacesService } from '../places/places.service';

const DEFAULT_CATEGORIES = [
  { name: 'تاريخي', icon: 'castle', color: '#8B5CF6' },
  { name: 'طبيعي', icon: 'park', color: '#10B981' },
  { name: 'ثقافي', icon: 'museum', color: '#F59E0B' },
  { name: 'ترفيهي', icon: 'attractions', color: '#EF4444' },
  { name: 'ديني', icon: 'mosque', color: '#3B82F6' },
  { name: 'فنادق', icon: 'hotel', color: '#1A4A6E' },
  { name: 'مطاعم', icon: 'restaurant', color: '#C9A227' },
  { name: 'مقاهي', icon: 'local_cafe', color: '#8B2942' },
  { name: 'تسوق', icon: 'shopping_bag', color: '#6366F1' },
  { name: 'خدمات', icon: 'room_service', color: '#2D6A4F' },
];

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    @InjectModel(Place.name) private placeModel: Model<PlaceDocument>,
    private placesService: PlacesService,
  ) {}

  async onModuleInit() {
    await this.seed();
  }

  async seed() {
    const adminExists = await this.userModel.findOne({ role: UserRole.ADMIN });
    if (!adminExists) {
      await this.userModel.create({
        name: 'Admin',
        email: 'admin@tourist.com',
        password: await bcrypt.hash('admin123', 10),
        role: UserRole.ADMIN,
      });
    }

    await this.seedCategories();

    const placeCount = await this.placeModel.countDocuments();
    if (placeCount === 0) {
      const categories = await this.categoryModel.find().sort({ name: 1 });
      const byName = Object.fromEntries(categories.map((c) => [c.name, c]));

      const places = [
        {
          name: 'قلعة حلب',
          city: 'حلب',
          desc: 'واحدة من أقدم وأكبر القلاع في العالم، تعود للعصر المملوكي وتُعد رمزاً تاريخياً لمدينة حلب.',
          location: { type: 'Point', coordinates: [37.1608, 36.1992] },
          categories: [byName['تاريخي']._id],
          images: [
            { url: 'https://images.unsplash.com/photo-1569949381669-ecf647ae8833?w=800', type: 'image' },
          ],
          avgRating: 4.8,
          ratingCount: 120,
        },
        {
          name: 'تدمر',
          city: 'ريف دمشق',
          desc: 'مدينة أثرية رومانية قديمة في قلب الصحراء السورية، تضم معابد وآثاراً فريدة.',
          location: { type: 'Point', coordinates: [38.2682, 34.5564] },
          categories: [byName['تاريخي']._id, byName['ثقافي']._id],
          images: [
            { url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800', type: 'image' },
          ],
          avgRating: 4.9,
          ratingCount: 95,
        },
        {
          name: 'جبل قاسيون',
          city: 'دمشق',
          desc: 'جبل يطل على العاصمة دمشق ويوفر إطلالة بانورامية رائعة خاصة عند الغروب.',
          location: { type: 'Point', coordinates: [36.2913, 33.5371] },
          categories: [byName['طبيعي']._id],
          images: [
            { url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', type: 'image' },
          ],
          avgRating: 4.5,
          ratingCount: 200,
        },
        {
          name: 'المسجد الأموي',
          city: 'دمشق',
          desc: 'من أقدم وأجمل المساجد في العالم الإسلامي، يقع في قلب المدينة القديمة.',
          location: { type: 'Point', coordinates: [36.3065, 33.5117] },
          categories: [byName['ديني']._id, byName['تاريخي']._id],
          images: [
            { url: 'https://images.unsplash.com/photo-1564760055775-d63b17a55c44?w=800', type: 'image' },
          ],
          avgRating: 4.7,
          ratingCount: 350,
        },
        {
          name: 'شاطئ اللاذقية',
          city: 'اللاذقية',
          desc: 'شواطئ البحر المتوسط الساحرة مع مطاعم ومقاهٍ على البحر.',
          location: { type: 'Point', coordinates: [35.7828, 35.5138] },
          categories: [byName['طبيعي']._id, byName['ترفيهي']._id],
          images: [
            { url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800', type: 'image' },
          ],
          avgRating: 4.3,
          ratingCount: 180,
        },
        {
          name: 'قلعة الحصن',
          city: 'طرطوس',
          desc: 'قلعة صليبية محفوظة بشكل ممتاز، تُعرف باسم Krak des Chevaliers.',
          location: { type: 'Point', coordinates: [36.2944, 34.7569] },
          categories: [byName['تاريخي']._id],
          images: [
            { url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800', type: 'image' },
          ],
          avgRating: 4.6,
          ratingCount: 88,
        },
      ];

      await this.placeModel.insertMany(places);
    }

    await this.placesService.syncAllRatingStats();
  }

  private async seedCategories() {
    for (const cat of DEFAULT_CATEGORIES) {
      await this.categoryModel.updateOne(
        { name: cat.name },
        { $setOnInsert: cat },
        { upsert: true },
      );
    }
  }
}
