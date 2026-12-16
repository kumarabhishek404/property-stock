import { Controller, Get, Query } from '@nestjs/common';
import { MediaAssetCategory } from '../common/enums';
import { MediaAssetsService } from './media-assets.service';

@Controller('media-assets')
export class MediaAssetsController {
  constructor(private readonly mediaAssetsService: MediaAssetsService) {}

  @Get()
  findAll(@Query('category') category?: MediaAssetCategory) {
    return this.mediaAssetsService.findAll(category);
  }

  @Get('hero')
  findHero() {
    return this.mediaAssetsService.findHero();
  }
}
