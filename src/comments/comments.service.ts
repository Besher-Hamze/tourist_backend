import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Comment, CommentDocument } from '../schemas/comment.schema';
import { CreateCommentDto } from './dto/comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
  ) {}

  findByPlace(placeId: string) {
    return this.commentModel
      .find({ placeId })
      .populate('userId', 'name email avatar')
      .sort({ createdAt: -1 });
  }

  findAll() {
    return this.commentModel
      .find()
      .populate('userId', 'name email')
      .populate('placeId', 'name city')
      .sort({ createdAt: -1 });
  }

  create(userId: string, dto: CreateCommentDto) {
    return this.commentModel.create({
      userId,
      placeId: dto.placeId,
      text: dto.text,
    });
  }

  async delete(id: string) {
    const comment = await this.commentModel.findByIdAndDelete(id);
    if (!comment) throw new NotFoundException('Comment not found');
    return { message: 'Comment deleted' };
  }
}
