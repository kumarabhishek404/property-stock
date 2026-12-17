import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { randomUUID } from 'crypto';
import { applyDocumentId } from '../../common/mongoose/document-id';

export type LeadDocument = HydratedDocument<Lead>;

export enum LeadStatus {
  NEW = 'new',
  CONTACT_PENDING = 'contact_pending',
  CONTACTED = 'contacted',
  INTERESTED = 'interested',
  SITE_VISIT = 'site_visit',
  NEGOTIATION = 'negotiation',
  CONVERTED = 'converted',
  NOT_INTERESTED = 'not_interested',
  LOST = 'lost',
  CLOSED = 'closed',
}

export enum LeadPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

@Schema({ timestamps: true, collection: 'leads' })
export class Lead {
  @Prop({ type: String, default: () => randomUUID() })
  _id: string;

  id: string;

  @Prop({ required: true, maxlength: 120 })
  name: string;

  @Prop({ required: true, maxlength: 20 })
  phone: string;

  @Prop({ maxlength: 180 })
  email?: string;

  @Prop({ required: true, maxlength: 80 })
  enquiryType: string;

  @Prop({ maxlength: 80 })
  source?: string;

  @Prop()
  propertyId?: string;

  @Prop({ maxlength: 120 })
  location?: string;

  @Prop()
  assignedToId?: string;

  @Prop({ type: String, enum: LeadPriority, default: LeadPriority.MEDIUM })
  priority: LeadPriority;

  @Prop({ type: String, enum: LeadStatus, default: LeadStatus.NEW })
  status: LeadStatus;

  @Prop()
  notes?: string;

  @Prop()
  nextFollowUpAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

export const LeadSchema = SchemaFactory.createForClass(Lead);
applyDocumentId(LeadSchema);
LeadSchema.index({ status: 1, createdAt: -1 });
LeadSchema.index({ phone: 1 });
