import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class IntentQueryDto {
  @ApiProperty({
    example: 'show top campaigns by ctr last 7 days',
    description: 'Natural language prompt to query campaigns',
  })
  @IsString()
  @MinLength(3)
  prompt: string;
}

export class IntentQueryResponseDto {
  @ApiProperty({
    example: 'show top campaigns by ctr last 7 days',
    description: 'Original prompt',
  })
  prompt: string;

  @ApiProperty({
    example: {
      sortBy: 'ctr',
      sortOrder: 'desc',
      limit: 5,
      dateFrom: '2025-10-12',
      dateTo: '2025-10-19',
    },
    description: 'Parsed intent from the prompt',
  })
  intent: object;

  @ApiProperty({
    description: 'Campaign results matching the query',
    type: 'array',
  })
  results: any[];

  @ApiProperty({ example: 5, description: 'Number of results returned' })
  count: number;
}
