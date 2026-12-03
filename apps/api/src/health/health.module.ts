import { Controller, Get, Module, ServiceUnavailableException } from '@nestjs/common';
import { DatabaseModule, DatabaseService } from '../database/database.module';
@Controller({path:'health',version:'1'})
export class HealthController {
 constructor(private readonly db:DatabaseService){}
 @Get('live') live(){return {status:'ok'};}
 @Get('ready') async ready(){
  try{await this.db.ready();return {status:'ok',checks:{application:'ok',database:'ok'}};}
  catch{throw new ServiceUnavailableException();}
 }
}
@Module({imports:[DatabaseModule],controllers:[HealthController]})
export class HealthModule {}
