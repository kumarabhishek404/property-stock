import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ListingRequestsService } from './listing-requests.service';
import {
  CreateListingRequestDto,
  ReviewListingRequestDto,
} from './dto/listing-request.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/enums';
import { User } from '../users/entities/user.entity';

@Controller('listing-requests')
@UseGuards(JwtAuthGuard)
export class ListingRequestsController {
  constructor(private readonly listingRequestsService: ListingRequestsService) {}

  @Post()
  create(@Body() dto: CreateListingRequestDto, @CurrentUser() user: User) {
    return this.listingRequestsService.create(dto, user);
  }

  @Get('mine')
  mine(@CurrentUser() user: User) {
    return this.listingRequestsService.findMine(user.id);
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  findAllAdmin() {
    return this.listingRequestsService.findAllAdmin();
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  one(@Param('id') id: string) {
    return this.listingRequestsService.findById(id);
  }

  @Post(':id/approve')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  approve(
    @Param('id') id: string,
    @Body() dto: ReviewListingRequestDto,
    @CurrentUser() admin: User,
  ) {
    return this.listingRequestsService.approve(id, admin, dto);
  }

  @Post(':id/reject')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  reject(
    @Param('id') id: string,
    @Body() dto: ReviewListingRequestDto,
    @CurrentUser() admin: User,
  ) {
    return this.listingRequestsService.reject(id, admin, dto);
  }
}
