import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MediaAssetCategory } from '../common/enums';
import { getDocId } from '../common/mongoose/document-id';
import {
  MediaAsset,
  MediaAssetDocument,
} from './entities/media-asset.entity';

@Injectable()
export class MediaAssetsService {
  constructor(
    @InjectModel(MediaAsset.name)
    private readonly mediaModel: Model<MediaAssetDocument>,
  ) {}

  async findAll(category?: MediaAssetCategory): Promise<MediaAsset[]> {
    const filter: Record<string, unknown> = { isActive: true };
    if (category) filter.category = category;

    const docs = await this.mediaModel
      .find(filter)
      .sort({ sortOrder: 1, createdAt: -1 })
      .exec();

    return docs.map((doc) => this.toAsset(doc));
  }

  async findHero(): Promise<MediaAsset> {
    const doc = await this.mediaModel
      .findOne({ category: MediaAssetCategory.HERO, isActive: true })
      .sort({ sortOrder: 1 })
      .exec();

    if (!doc) {
      throw new NotFoundException('No hero media asset found');
    }

    return this.toAsset(doc);
  }

  private toAsset(doc: MediaAssetDocument): MediaAsset {
    const plain = doc.toObject() as MediaAsset;
    plain.id = getDocId(doc);
    return plain;
  }
}
