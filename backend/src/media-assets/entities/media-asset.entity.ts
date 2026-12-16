import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { randomUUID } from 'crypto';
import { MediaAssetCategory } from '../../common/enums';
import { applyDocumentId } from '../../common/mongoose/document-id';

export type MediaAssetDocument = HydratedDocument<MediaAsset>;

@Schema({ timestamps: true, collection: 'media_assets' })
export class MediaAsset {
  @Prop({ type: String, default: () => randomUUID() })
  _id: string;

  id: string;

  @Prop({ required: true, maxlength: 160 })
  title: string;

  @Prop({ required: true })
  url: string;

  @Prop({ required: true, maxlength: 200 })
  alt: string;

  @Prop({
    type: String,
    enum: MediaAssetCategory,
    required: true,
    index: true,
  })
  category: MediaAssetCategory;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ default: 0 })
  sortOrder: number;

  @Prop({ default: true })
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export const MediaAssetSchema = SchemaFactory.createForClass(MediaAsset);
applyDocumentId(MediaAssetSchema);
MediaAssetSchema.index({ category: 1, sortOrder: 1, isActive: 1 });
