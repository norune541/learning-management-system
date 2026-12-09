import { Module } from '@nestjs/common';
import { UserDao } from './user.dao.js';

@Module({
  providers: [UserDao],
  exports: [UserDao],
})
export class UserModule {}
