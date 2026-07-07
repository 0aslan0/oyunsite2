import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async createReport(userId: string, createReportDto: CreateReportDto) {
    const { type, reportedUserId, reportedProductId, reason, description } = createReportDto;

    if (type === 'user' && !reportedUserId) {
      throw new BadRequestException('reportedUserId is required for user reports');
    }

    if (type === 'product' && !reportedProductId) {
      throw new BadRequestException('reportedProductId is required for product reports');
    }

    const report = await this.prisma.report.create({
      data: {
        reporterId: userId,
        reportedUserId,
        reportedProductId,
        type,
        reason,
        description
      },
      include: {
        reporter: true,
        reportedUser: true,
        reportedProduct: true
      }
    });

    return report;
  }

  async getReport(reportId: string) {
    return this.prisma.report.findUnique({
      where: { id: reportId },
      include: {
        reporter: true,
        reportedUser: true,
        reportedProduct: true,
        resolvedBy: true
      }
    });
  }

  async getUserReports(userId: string, params: {
    page?: number;
    limit?: number;
    status?: string;
  }) {
    const { page = 1, limit = 20, status } = params;
    const skip = (page - 1) * limit;

    const where: any = { reporterId: userId };

    if (status) {
      where.status = status;
    }

    const [reports, total] = await Promise.all([
      this.prisma.report.findMany({
        where,
        skip,
        take: limit,
        include: {
          reportedUser: true,
          reportedProduct: true
        },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.report.count({ where })
    ]);

    return {
      data: reports,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }
}
