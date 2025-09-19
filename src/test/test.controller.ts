import { Controller, Get } from '@nestjs/common';
import { AdminService } from '../admin/admin.service';

@Controller('test')
export class TestController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  async getTestStats() {
    return {
      success: true,
      message: 'Test stats endpoint - No auth required',
      data: await this.adminService.getDashboardStats(undefined, false),
    };
  }
}

