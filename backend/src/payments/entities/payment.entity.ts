import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { randomUUID } from 'crypto';
import { PaymentStatus, TransactionType } from '../../common/enums';
import { applyDocumentId } from '../../common/mongoose/document-id';
import { User } from '../../users/entities/user.entity';
import { Property } from '../../properties/entities/property.entity';

export type PaymentDocument = HydratedDocument<Payment>;

@Schema({ timestamps: true, collection: 'payments' })
export class Payment {
  @Prop({ type: String, default: () => randomUUID() })
  _id: string;

  id: string;

  @Prop({ type: String, ref: User.name, required: true, index: true })
  userId: string;

  @Prop({ type: String, ref: Property.name, required: true, index: true })
  propertyId: string;

  @Prop({ type: String })
  investmentId?: string;

  @Prop({ type: String, enum: TransactionType, required: true })
  type: TransactionType;

  @Prop({ required: true })
  amount: string;

  @Prop({ type: String, enum: PaymentStatus, default: PaymentStatus.CREATED })
  status: PaymentStatus;

  @Prop({ required: true, unique: true, maxlength: 120 })
  orderId: string;

  @Prop({ maxlength: 120 })
  cashfreePaymentId?: string;

  @Prop()
  paymentSessionId?: string;

  @Prop({ type: Object })
  metadata?: Record<string, unknown>;

  user?: User;
  property?: Property;

  createdAt: Date;
  updatedAt: Date;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
applyDocumentId(PaymentSchema);
