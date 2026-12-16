import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './entities/user.entity';
import { UserRole } from '../common/enums';
import { RegisterDto } from '../auth/dto/auth.dto';
import { getDocId } from '../common/mongoose/document-id';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly usersModel: Model<UserDocument>,
  ) {}

  async create(dto: RegisterDto): Promise<User> {
    const existing = await this.usersModel
      .findOne({ email: dto.email.toLowerCase() })
      .exec();
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const password = await bcrypt.hash(dto.password, 10);
    const user = await this.usersModel.create({
      name: dto.name,
      email: dto.email.toLowerCase(),
      phone: dto.phone,
      password,
      role: dto.role === UserRole.ADMIN ? UserRole.ADMIN : UserRole.USER,
    });
    return this.toUser(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.usersModel
      .findOne({ email: email.toLowerCase() })
      .exec();
    return user ? this.toUser(user, true) : null;
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.usersModel.findById(id).exec();
    return user ? this.toUser(user) : null;
  }

  async findByIdOrFail(id: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findAll(): Promise<User[]> {
    const users = await this.usersModel
      .find()
      .select('name email phone role isActive createdAt')
      .sort({ createdAt: -1 })
      .exec();
    return users.map((u) => this.toUser(u));
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    if (!password || !user.password) {
      return false;
    }
    return bcrypt.compare(password, user.password);
  }

  async ensureSeedAdmin(): Promise<void> {
    const adminEmail = 'admin@propertystock.com';
    const existing = await this.usersModel.findOne({ email: adminEmail }).exec();
    if (!existing) {
      await this.create({
        name: 'Platform Admin',
        email: adminEmail,
        password: 'Admin@123',
        phone: '9999999999',
        role: UserRole.ADMIN,
      });
      return;
    }

    // Keep seeded admin credentials reliable across deploys/DB migrations
    existing.name = existing.name || 'Platform Admin';
    existing.role = UserRole.ADMIN;
    existing.isActive = true;
    existing.password = await bcrypt.hash('Admin@123', 10);
    await existing.save();
  }

  async ensurePassword(email: string, plainPassword: string): Promise<void> {
    const user = await this.usersModel
      .findOne({ email: email.toLowerCase() })
      .exec();
    if (!user) return;
    user.password = await bcrypt.hash(plainPassword, 10);
    user.isActive = true;
    await user.save();
  }

  private toUser(doc: UserDocument, includePassword = false): User {
    const passwordHash = doc.get('password') as string | undefined;
    const plain = doc.toObject() as User;
    plain.id = getDocId(doc);
    if (includePassword) {
      plain.password = passwordHash || plain.password;
    } else {
      delete (plain as { password?: string }).password;
    }
    return plain;
  }
}
