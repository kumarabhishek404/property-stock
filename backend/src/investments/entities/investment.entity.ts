import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { randomUUID } from 'crypto';
import { InvestmentStatus } from '../../common/enums';
import { applyDocumentId } from '../../common/mongoose/document-id';
import { User } from '../../users/entities/user.entity';
import { Property } from '../../properties/entities/property.entity';

export type InvestmentDocument = HydratedDocument<Investment>;

@Schema({ timestamps: true, collection: 'investments' })
export class Investment {
  @Prop({ type: String, default: () => randomUUID() })
  _id: string;

  id: string;

  @Prop({ type: String, ref: User.name, required: true, index: true })
  userId: string;

  @Prop({ type: String, ref: Property.name, required: true, index: true })
  propertyId: string;

  @Prop({ required: true })
  amount: string;

  @Prop({ required: true })
  ownershipPercent: string;

  @Prop({
    type: String,
    enum: InvestmentStatus,
    default: InvestmentStatus.PENDING,
  })
  status: InvestmentStatus;

  @Prop({ type: String })
  paymentId?: string;

  user?: User;
  property?: Property;

  createdAt: Date;
  updatedAt: Date;
}

export const InvestmentSchema = SchemaFactory.createForClass(Investment);
applyDocumentId(InvestmentSchema);
