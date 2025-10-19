import { Controller, Get, Post, Body, Param, Query, HttpCode } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { CampaignsService } from './campaigns.service';
import {
  GetCampaignsQueryDto,
  PaginatedCampaignsResponseDto,
  CampaignResponseDto,
  CreateEventDto,
} from '../common/dto/campaign.dto';

@ApiTags('campaigns')
@ApiSecurity('api-key')
@Controller('campaigns')
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Get()
  @ApiOperation({
    summary: 'List campaigns',
    description: 'Get all campaigns with optional filters and pagination',
  })
  @ApiResponse({
    status: 200,
    description: 'Campaigns retrieved successfully',
    type: PaginatedCampaignsResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid query parameters' })
  @ApiResponse({ status: 401, description: 'Invalid or missing API key' })
  findAll(@Query() query: GetCampaignsQueryDto): PaginatedCampaignsResponseDto {
    const { campaigns, total } = this.campaignsService.findAll(query);
    const page = query.page || 1;
    const limit = query.limit || 10;

    return {
      campaigns,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get campaign by ID',
    description: 'Get detailed campaign information including metrics series',
  })
  @ApiParam({ name: 'id', description: 'Campaign ID', example: 'cmp_001' })
  @ApiResponse({
    status: 200,
    description: 'Campaign details retrieved successfully',
    type: CampaignResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  @ApiResponse({ status: 401, description: 'Invalid or missing API key' })
  findOne(@Param('id') id: string): CampaignResponseDto {
    return this.campaignsService.findOne(id);
  }
}

@ApiTags('events')
@ApiSecurity('api-key')
@Controller('events')
export class EventsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Post()
  @HttpCode(201)
  @ApiOperation({
    summary: 'Ingest event data',
    description: 'Add or update daily statistics for a campaign',
  })
  @ApiBody({ type: CreateEventDto })
  @ApiResponse({ status: 201, description: 'Event ingested successfully' })
  @ApiResponse({ status: 400, description: 'Invalid event data' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  @ApiResponse({ status: 401, description: 'Invalid or missing API key' })
  createEvent(@Body() createEventDto: CreateEventDto) {
    this.campaignsService.addEvent(createEventDto.campaignId, createEventDto.stats);
    return {
      message: 'Event ingested successfully',
      campaignId: createEventDto.campaignId,
      date: createEventDto.stats.date,
    };
  }
}
