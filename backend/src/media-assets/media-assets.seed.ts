import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MediaAssetCategory } from '../common/enums';
import {
  MediaAsset,
  MediaAssetDocument,
} from './entities/media-asset.entity';

const SEED_ASSETS: Array<Partial<MediaAsset> & { title: string; url: string }> =
  [
    {
      title: 'Open green farmland under wide sky',
      url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2400&q=80',
      alt: 'Open green land and plots under wide sky',
      category: MediaAssetCategory.HERO,
      tags: ['hero', 'farmland', 'homepage'],
      sortOrder: 1,
    },
    {
      title: 'Rolling hills landscape',
      url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1600&q=80',
      alt: 'Rolling green hills at dusk',
      category: MediaAssetCategory.LANDSCAPE,
      tags: ['hills', 'scenic'],
      sortOrder: 2,
    },
    {
      title: 'Cultivated farmland rows',
      url: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=1600&q=80',
      alt: 'Green cultivated farmland rows',
      category: MediaAssetCategory.FARMLAND,
      tags: ['farmland', 'agriculture'],
      sortOrder: 3,
    },
    {
      title: 'Golden crop field',
      url: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1600&q=80',
      alt: 'Golden crop field ready for harvest',
      category: MediaAssetCategory.FARMLAND,
      tags: ['crops', 'farmland'],
      sortOrder: 4,
    },
    {
      title: 'Empty residential plot',
      url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80',
      alt: 'Open empty plot with clear horizon',
      category: MediaAssetCategory.PLOT,
      tags: ['plot', 'jameen'],
      sortOrder: 5,
    },
    {
      title: 'Rural approach road',
      url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1600&q=80',
      alt: 'Rural road through open countryside',
      category: MediaAssetCategory.PLOT,
      tags: ['road', 'access'],
      sortOrder: 6,
    },
    {
      title: 'Mountain land parcel',
      url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=80',
      alt: 'Mountain landscape suitable for hillside acreage',
      category: MediaAssetCategory.LANDSCAPE,
      tags: ['mountain', 'acreage'],
      sortOrder: 7,
    },
    {
      title: 'Lakeside land view',
      url: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80',
      alt: 'Lakeside scenic land view',
      category: MediaAssetCategory.GALLERY,
      tags: ['lake', 'gallery'],
      sortOrder: 8,
    },
  ];

@Injectable()
export class MediaAssetsSeed {
  private readonly logger = new Logger(MediaAssetsSeed.name);

  constructor(
    @InjectModel(MediaAsset.name)
    private readonly mediaModel: Model<MediaAssetDocument>,
  ) {}

  async seedIfEmpty() {
    let created = 0;
    let updated = 0;

    for (const asset of SEED_ASSETS) {
      const existing = await this.mediaModel
        .findOne({ title: asset.title })
        .exec();
      if (existing) {
        existing.url = asset.url!;
        existing.alt = asset.alt!;
        existing.category = asset.category!;
        existing.tags = asset.tags ?? [];
        existing.sortOrder = asset.sortOrder ?? 0;
        existing.isActive = true;
        await existing.save();
        updated += 1;
        continue;
      }

      await this.mediaModel.create({
        ...asset,
        isActive: true,
      });
      created += 1;
    }

    this.logger.log(
      `media_assets ready — created ${created}, refreshed ${updated}`,
    );
  }
}
