import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { PlacesService } from './places.service';
import { CreatePlaceDto, NearbyQueryDto, UpdatePlaceDto } from './dto/place.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../schemas/user.schema';

const ALLOWED_IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
const ALLOWED_VIDEO_EXT = ['.mp4', '.mov', '.webm', '.mkv', '.avi'];

const storage = diskStorage({
  destination: join(process.cwd(), 'uploads'),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${extname(file.originalname).toLowerCase()}`);
  },
});

function mediaFileFilter(
  _req: Express.Request,
  file: Express.Multer.File,
  cb: (error: Error | null, acceptFile: boolean) => void,
) {
  const ext = extname(file.originalname).toLowerCase();
  const isImage =
    ALLOWED_IMAGE_EXT.includes(ext) || file.mimetype.startsWith('image/');
  const isVideo =
    ALLOWED_VIDEO_EXT.includes(ext) || file.mimetype.startsWith('video/');
  if (isImage || isVideo) {
    cb(null, true);
  } else {
    cb(new BadRequestException('Unsupported file type'), false);
  }
}

function detectMediaType(file: Express.Multer.File): 'image' | 'video' {
  const ext = extname(file.originalname).toLowerCase();
  if (ALLOWED_VIDEO_EXT.includes(ext) || file.mimetype.startsWith('video/')) {
    return 'video';
  }
  return 'image';
}

@Controller('places')
export class PlacesController {
  constructor(private placesService: PlacesService) {}

  @Get()
  findAll(@Query('category') category?: string) {
    return this.placesService.findAll(category);
  }

  @Get('top-rated')
  findTopRated(@Query('limit') limit?: string) {
    return this.placesService.findTopRated(limit ? parseInt(limit, 10) : 10);
  }

  @Get('nearby')
  findNearby(@Query() query: NearbyQueryDto) {
    return this.placesService.findNearby({
      lat: parseFloat(query.lat as unknown as string),
      lng: parseFloat(query.lng as unknown as string),
      radius: query.radius ? parseInt(query.radius as unknown as string, 10) : undefined,
      category: query.category,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.placesService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreatePlaceDto) {
    return this.placesService.create(dto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdatePlaceDto) {
    return this.placesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  delete(@Param('id') id: string) {
    return this.placesService.delete(id);
  }

  @Post(':id/media')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @UseInterceptors(
    FilesInterceptor('media', 20, {
      storage,
      fileFilter: mediaFileFilter,
      limits: { fileSize: 100 * 1024 * 1024 },
    }),
  )
  uploadMedia(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (!files?.length) {
      throw new BadRequestException('No files uploaded');
    }
    const items = files.map((f) => ({
      url: `/uploads/${f.filename}`,
      type: detectMediaType(f),
    }));
    return this.placesService.addMedia(id, items);
  }

  @Post(':id/images')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @UseInterceptors(
    FilesInterceptor('images', 10, {
      storage,
      fileFilter: mediaFileFilter,
      limits: { fileSize: 100 * 1024 * 1024 },
    }),
  )
  uploadImages(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (!files?.length) {
      throw new BadRequestException('No files uploaded');
    }
    const items = files.map((f) => ({
      url: `/uploads/${f.filename}`,
      type: detectMediaType(f),
    }));
    return this.placesService.addMedia(id, items);
  }

  @Delete(':id/images')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  removeImage(@Param('id') id: string, @Body('url') url: string) {
    return this.placesService.removeImage(id, url);
  }
}
