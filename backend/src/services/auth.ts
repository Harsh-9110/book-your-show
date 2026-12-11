import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {UserRepository} from '../repositories/users';
export class AuthService {
  constructor(private users:UserRepository,private secret:string){}
  async register(input:{name:string;email:string;password:string}){
    const user=await this.users.create({name:input.name,email:input.email,passwordHash:await bcrypt.hash(input.password,10)});
    return {user:{id:user.id,name:user.name,email:user.email,role:user.role},token:jwt.sign({sub:user.id,role:user.role},this.secret,{expiresIn:'1h'})};
  }
}
