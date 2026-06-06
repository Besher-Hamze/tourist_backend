import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PlaceDocument = Place & Document;

@Schema({ _id: false })
export class PlaceImage {
  @Prop({ required: true })
  url: string;

  @Prop({ default: 'image' })
  type: string;
}

@Schema({ timestamps: true })
export class Place {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true })
  city: string;

  @Prop({ required: true })
  desc: string;

  @Prop({
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number],
      required: true,
    },
  })
  location: {
    type: string;
    coordinates: number[];
  };

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Category' }] })
  categories: Types.ObjectId[];

  @Prop({ type: [PlaceImage], default: [] })
  images: PlaceImage[];

  @Prop({ default: 0 })
  avgRating: number;

  @Prop({ default: 0 })
  ratingCount: number;
}

export const PlaceSchema = SchemaFactory.createForClass(Place);
PlaceSchema.index({ location: '2dsphere' });
