import { Module } from '@nestjs/common';
import { AdminAuthModule } from './auth/admin-auth';
import { HealthModule } from './health/health.module';
import { MediaModule } from './media/media.module';
import { SquadModule } from './modules/squad/squad.module';
import { EditorialModule } from './modules/editorial/editorial.module';
import { FixturesModule } from './modules/fixtures/fixtures.module';
import { ClubModule } from './modules/club/club.module';
import { AdministratorsModule } from './modules/administrators/administrators.module';
import { TicketsModule } from './modules/tickets/tickets.module';

@Module({
  imports: [
    HealthModule,
    AdminAuthModule,
    MediaModule,
    SquadModule,
    EditorialModule,
    FixturesModule,
    ClubModule,
    AdministratorsModule,
    TicketsModule,
  ],
})
export class AppModule {}
