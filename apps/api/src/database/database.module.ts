import { Injectable, Module, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
@Injectable()
export class DatabaseService extends PrismaClient implements OnModuleDestroy {
 constructor(){super({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:10000,query_timeout:10000})});}
 async onModuleDestroy(){await this.$disconnect();}
 async ready(){await this.$queryRaw`SELECT 1`;}
}
@Module({providers:[DatabaseService],exports:[DatabaseService]})
export class DatabaseModule {}
