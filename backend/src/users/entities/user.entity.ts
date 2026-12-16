import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { randomUUID } from 'crypto';
import { UserRole } from '../../common/enums';
import { applyDocumentId } from '../../common/mongoose/document-id';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ type: String, default: () => randomUUID() })
  _id: string;

  id: string;

  @Prop({ required: true, maxlength: 120 })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, maxlength: 180 })
  email: string;

  @Prop({ maxlength: 20 })
  phone?: string;

  @Prop({ required: true })
  password: string;

  @Prop({ type: String, enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Prop({ default: true })
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
// Do not hide password here — callers control that via UsersService.toUser()
applyDocumentId(UserSchema);
