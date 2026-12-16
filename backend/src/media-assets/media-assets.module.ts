import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  MediaAsset,
  MediaAssetSchema,
} from './entities/media-asset.entity';
import { MediaAssetsController } from './media-assets.controller';
import { MediaAssetsService } from './media-assets.service';
import { MediaAssetsSeed } from './media-assets.seed';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: MediaAsset.name, schema: MediaAssetSchema },
    ]),
  ],
  controllers: [MediaAssetsController],
  providers: [MediaAssetsService, MediaAssetsSeed],
  exports: [MediaAssetsService, MediaAssetsSeed],
})
export class MediaAssetsModule {}
