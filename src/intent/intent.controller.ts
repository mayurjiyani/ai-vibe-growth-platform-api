import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiSecurity, ApiBody } from '@nestjs/swagger';
import { IntentService } from './intent.service';
import { IntentQueryDto, IntentQueryResponseDto } from '../common/dto/intent.dto';

@ApiTags('intent')
@ApiSecurity('api-key')
@Controller('intent')
export class IntentController {
  constructor(private readonly intentService: IntentService) {}

  @Post('query')
  @ApiOperation({
    summary: 'Query campaigns with natural language',
    description:
      'Convert natural language prompts into structured campaign queries without external AI',
  })
  @ApiBody({ type: IntentQueryDto })
  @ApiResponse({
    status: 200,
    description: 'Query executed successfully',
    type: IntentQueryResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Unable to parse prompt',
    schema: {
      example: {
        error: 'Unable to parse prompt',
        details: ['Could not understand the query intent'],
        hints: [
          'Try: "show top campaigns by ctr"',
          'Try: "list paused campaigns"',
          'Try: "best performing campaign"',
          'Try: "campaigns from last 7 days"',
        ],
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid or missing API key' })
  query(@Body() intentQueryDto: IntentQueryDto): IntentQueryResponseDto {
    return this.intentService.query(intentQueryDto.prompt);
  }
}
