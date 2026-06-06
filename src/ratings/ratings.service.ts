import { Injectable, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Rate, RateDocument } from '../schemas/rate.schema';
import { CreateRateDto } from './dto/rate.dto';
import { PlacesService } from '../places/places.service';

@Injectable()
export class RatingsService {
  constructor(
    @InjectModel(Rate.name) private rateModel: Model<RateDocument>,
    private placesService: PlacesService,
  ) {}

  findByPlace(placeId: string) {
    return this.rateModel
      .find({ placeId })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
  }

  findAll() {
    return this.rateModel
      .find()
      .populate('userId', 'name email')
      .populate('placeId', 'name city')
      .sort({ createdAt: -1 });
  }

  async getUserRating(userId: string, placeId: string) {
    return this.rateModel.findOne({ userId, placeId });
  }

  async createOrUpdate(userId: string, dto: CreateRateDto) {
    try {
      const existing = await this.rateModel.findOne({
        userId,
        placeId: dto.placeId,
      });
      if (existing) {
        existing.value = dto.value;
        await existing.save();
      } else {
        await this.rateModel.create({
          userId,
          placeId: dto.placeId,
          value: dto.value,
        });
      }
      await this.placesService.updateRatingStats(dto.placeId);
      return this.rateModel.findOne({ userId, placeId: dto.placeId });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException('Rating already exists');
      }
      throw error;
    }
  }
}
