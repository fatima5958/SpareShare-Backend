import { User, IUser } from "../users/model";

export class AuthRepository {
  async findByEmail(email: string, selectPassword = false): Promise<IUser | null> {
    const query = User.findOne({ email });
    if (selectPassword) {
      query.select("+password");
    }
    return query;
  }

  async createUser(userData: Partial<IUser>): Promise<IUser> {
    return User.create(userData);
  }

  async findById(id: string): Promise<IUser | null> {
    return User.findById(id);
  }

  async findByEmailWithVerification(email: string): Promise<IUser | null> {
    return User.findOne({ email }).select("+verificationCode +verificationCodeExpires");
  }
}
export const authRepository = new AuthRepository();
