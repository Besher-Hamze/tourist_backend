import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Place, PlaceDocument } from '../schemas/place.schema';
import { Rate, RateDocument } from '../schemas/rate.schema';
import { CreatePlaceDto, NearbyQueryDto, UpdatePlaceDto } from './dto/place.dto';

@Injectable()
export class PlacesService {
  constructor(
    @InjectModel(Place.name) private placeModel: Model<PlaceDocument>,
    @InjectModel(Rate.name) private rateModel: Model<RateDocument>,
  ) {}

  private toGeoLocation(lat: number, lng: number) {
    return { type: 'Point', coordinates: [lng, lat] };
  }

  async findAll(categoryId?: string) {
    const filter = categoryId ? { categories: categoryId } : {};
    return this.placeModel
      .find(filter)
      .populate('categories', 'name icon color')
      .sort({ createdAt: -1 });
  }

  async findTopRated(limit = 10) {
    return this.placeModel
      .find({ ratingCount: { $gt: 0 } })
      .populate('categories', 'name icon color')
      .sort({ avgRating: -1, ratingCount: -1 })
      .limit(limit);
  }

  async findNearby(query: NearbyQueryDto) {
    const radius = query.radius || 50000;
    const filter: Record<string, unknown> = {
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [query.lng, query.lat],
          },
          $maxDistance: radius,
        },
      },
    };
    if (query.category) {
      filter.categories = new Types.ObjectId(query.category);
    }
    return this.placeModel
      .find(filter)
      .populate('categories', 'name icon color')
      .limit(50);
  }

  async findOne(id: string) {
    const place = await this.placeModel
      .findById(id)
      .populate('categories', 'name icon color');
    if (!place) throw new NotFoundException('Place not found');
    return place;
  }

  create(dto: CreatePlaceDto) {
    const { lat, lng, categories, ...rest } = dto;
    return this.placeModel.create({
      ...rest,
      categories: categories || [],
      location: this.toGeoLocation(lat, lng),
    });
  }

  async update(id: string, dto: UpdatePlaceDto) {
    const update: Record<string, unknown> = { ...dto };
    if (dto.lat !== undefined && dto.lng !== undefined) {
      update.location = this.toGeoLocation(dto.lat, dto.lng);
      delete update.lat;
      delete update.lng;
    }
    const place = await this.placeModel
      .findByIdAndUpdate(id, update, { returnDocument: 'after' })
      .populate('categories', 'name icon color');
    if (!place) throw new NotFoundException('Place not found');
    return place;
  }

  async delete(id: string) {
    const place = await this.placeModel.findByIdAndDelete(id);
    if (!place) throw new NotFoundException('Place not found');
    return { message: 'Place deleted' };
  }

  async addMedia(
    id: string,
    items: { url: string; type: 'image' | 'video' }[],
  ) {
    const place = await this.placeModel
      .findByIdAndUpdate(id, { $push: { images: { $each: items } } }, { returnDocument: 'after' })
      .populate('categories', 'name icon color');
    if (!place) throw new NotFoundException('Place not found');
    return place;
  }

  async addImages(id: string, urls: string[]) {
    return this.addMedia(
      id,
      urls.map((url) => ({ url, type: 'image' as const })),
    );
  }

  async removeImage(placeId: string, imageUrl: string) {
    const place = await this.placeModel
      .findByIdAndUpdate(
        placeId,
        { $pull: { images: { url: imageUrl } } },
        { returnDocument: 'after' },
      )
      .populate('categories', 'name icon color');
    if (!place) throw new NotFoundException('Place not found');
    return place;
  }

  async updateRatingStats(placeId: string) {
    const ratings = await this.rateModel.find({ placeId }).select('value').lean();
    const ratingCount = ratings.length;
    const sum = ratings.reduce((acc, r) => acc + r.value, 0);
    const avgRating = ratingCount > 0 ? sum / ratingCount : 0;
    await this.placeModel.findByIdAndUpdate(placeId, {
      avgRating: Math.round(avgRating * 10) / 10,
      ratingCount,
    });
  }

  async syncAllRatingStats() {
    const places = await this.placeModel.find().select('_id');
    for (const place of places) {
      await this.updateRatingStats(place._id.toString());
    }
  }
}
