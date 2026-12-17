import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { randomUUID } from 'crypto';
import { applyDocumentId } from '../../common/mongoose/document-id';

export type ContactDocument = HydratedDocument<ContactRequest>;

export enum ContactStatus {
  NEW = 'new',
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  WAITING = 'waiting',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
}

@Schema({ timestamps: true, collection: 'contact_requests' })
export class ContactRequest {
  @Prop({ type: String, default: () => randomUUID() })
  _id: string;

  id: string;

  @Prop({ required: true, maxlength: 120 })
  name: string;

  @Prop({ required: true, maxlength: 20 })
  mobile: string;

  @Prop({ maxlength: 180 })
  email?: string;

  @Prop({ maxlength: 200 })
  subject?: string;

  @Prop({ required: true })
  message: string;

  @Prop({ default: 'general', maxlength: 60 })
  category: string;

  @Prop({ type: String, enum: ContactStatus, default: ContactStatus.NEW })
  status: ContactStatus;

  @Prop()
  assignedToId?: string;

  @Prop()
  internalNotes?: string;

  @Prop()
  leadId?: string;

  createdAt: Date;
  updatedAt: Date;
}

export const ContactRequestSchema = SchemaFactory.createForClass(ContactRequest);
applyDocumentId(ContactRequestSchema);
ContactRequestSchema.index({ status: 1, createdAt: -1 });
ContactRequestSchema.index({ mobile: 1 });
