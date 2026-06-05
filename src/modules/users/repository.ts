import { User, IUser } from "./model";

export class UsersRepository {
  async findById(id: string): Promise<IUser | null> {
    return User.findById(id);
  }

  async find(filter: any): Promise<IUser[]> {
    return User.find(filter).sort({ createdAt: -1 });
  }

  async delete(id: string): Promise<IUser | null> {
    return User.findByIdAndDelete(id);
  }
}
export const usersRepository = new UsersRepository();
