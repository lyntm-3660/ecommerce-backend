import { Controller, Get, UseGuards, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // Dashboard statistics
  @Get('stats')
  async getDashboardStats(
    @Query('period') period?: string,
    @Query('includeDetails') includeDetails?: string,
  ) {
    const includeDetailsBool = includeDetails === 'true';
    
    return {
      success: true,
      message: 'Lấy thống kê dashboard thành công',
      data: await this.adminService.getDashboardStats(period, includeDetailsBool),
    };
  }

  // Revenue statistics
  @Get('revenue')
  async getRevenueStats() {
    return {
      success: true,
      message: 'Lấy thống kê doanh thu thành công',
      data: await this.adminService.getRevenueStats(),
    };
  }

  // Recent activities
  @Get('activities')
  async getRecentActivities() {
    return {
      success: true,
      message: 'Lấy hoạt động gần đây thành công',
      data: await this.adminService.getRecentActivities(),
    };
  }

  // Test endpoint (no auth required)
  @Get('test-stats')
  async getTestStats() {
    return {
      success: true,
      message: 'Test stats endpoint',
      data: await this.adminService.getDashboardStats(undefined, false),
    };
  }
}
