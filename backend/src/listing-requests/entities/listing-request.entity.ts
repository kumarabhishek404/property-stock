import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { randomUUID } from 'crypto';
import {
  ListingRequestStatus,
  PropertyType,
} from '../../common/enums';
import { applyDocumentId } from '../../common/mongoose/document-id';
import { User } from '../../users/entities/user.entity';
import { Property } from '../../properties/entities/property.entity';

export type ListingRequestDocument = HydratedDocument<ListingRequest>;

@Schema({ timestamps: true, collection: 'listing_requests' })
export class ListingRequest {
  @Prop({ type: String, default: () => randomUUID() })
  _id: string;

  id: string;

  @Prop({ type: String, ref: User.name, required: true, index: true })
  requestedById: string;

  requestedBy?: User;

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

  @Prop({ required: true })
  totalValue: string;

  @Prop({ default: '10000.00' })
  minInvestment: string;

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

  @Prop({
    type: String,
    enum: ListingRequestStatus,
    default: ListingRequestStatus.PENDING,
  })
  status: ListingRequestStatus;

  @Prop()
  adminNote?: string;

  @Prop({ type: String, ref: Property.name })
  propertyId?: string;

  property?: Property;

  @Prop({ type: String, ref: User.name })
  reviewedById?: string;

  createdAt: Date;
  updatedAt: Date;
}

export const ListingRequestSchema = SchemaFactory.createForClass(ListingRequest);
applyDocumentId(ListingRequestSchema);
