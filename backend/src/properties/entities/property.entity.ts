import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { randomUUID } from 'crypto';
import { PropertyStatus, PropertyType } from '../../common/enums';
import { applyDocumentId } from '../../common/mongoose/document-id';
import { User } from '../../users/entities/user.entity';
import { Investment } from '../../investments/entities/investment.entity';

export type PropertyDocument = HydratedDocument<Property>;

@Schema({ timestamps: true, collection: 'properties' })
export class Property {
  @Prop({ type: String, default: () => randomUUID() })
  _id: string;

  id: string;

  @Prop({ required: true, maxlength: 200 })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: String, enum: PropertyType, required: true })
  type: PropertyType;

  @Prop({ required: true, maxlength: 120 })
  city: string;

  @Prop({ required: true, maxlength: 120 })
  state: string;

  @Prop({ required: true, maxlength: 255 })
  address: string;

  @Prop({ maxlength: 12 })
  pincode?: string;

  /** Total property value in INR as decimal string */
  @Prop({ required: true })
  totalValue: string;

  @Prop({ default: '10000.00' })
  minInvestment: string;

  @Prop({ required: true })
  availableValue: string;

  @Prop({ default: '0.00' })
  expectedReturnPercent: string;

  @Prop({ type: [String], default: [] })
  images?: string[];

  @Prop()
  areaSqft?: string;

  @Prop()
  bedrooms?: number;

  @Prop()
  bathrooms?: number;

  @Prop({ type: [String], default: [] })
  amenities?: string[];

  @Prop({ type: String, enum: PropertyStatus, default: PropertyStatus.DRAFT })
  status: PropertyStatus;

  /** buy | sell | rent — marketplace listing intent */
  @Prop({ default: 'buy', maxlength: 20 })
  listingType?: string;

  @Prop({ default: false })
  featured?: boolean;

  @Prop({
    type: Object,
    default: () => ({
      showPhotos: true,
      showOwnerName: false,
      showContactNumber: false,
      showExactLocation: false,
      showApproximateLocation: true,
      showPrice: true,
      showMeasurements: true,
      showVideos: true,
      showDescription: true,
      showDocuments: false,
      enableEnquiry: true,
      enableContact: true,
    }),
  })
  visibility?: Record<string, boolean>;

  @Prop({ type: String, ref: User.name })
  listedById?: string;

  listedBy?: User;
  investments?: Investment[];

  createdAt: Date;
  updatedAt: Date;
}

export const PropertySchema = SchemaFactory.createForClass(Property);
applyDocumentId(PropertySchema);
PropertySchema.index({ title: 1 });
PropertySchema.index({ status: 1, createdAt: -1 });
PropertySchema.index({ city: 1 });
