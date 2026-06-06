import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RateDocument = Rate & Document;

@Schema({ timestamps: true })
export class Rate {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Place', required: true })
  placeId: Types.ObjectId;

  @Prop({ required: true, min: 1, max: 5 })
  value: number;
}

export const RateSchema = SchemaFactory.createForClass(Rate);
RateSchema.index({ userId: 1, placeId: 1 }, { unique: true });
