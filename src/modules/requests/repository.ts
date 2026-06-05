import { Request as DonationRequest, IRequest } from "./model";

export class RequestsRepository {
  async create(requestData: Partial<IRequest>): Promise<IRequest> {
    return DonationRequest.create(requestData);
  }

  async findById(id: string): Promise<IRequest | null> {
    return DonationRequest.findById(id);
  }

  async findOne(query: any): Promise<IRequest | null> {
    return DonationRequest.findOne(query);
  }

  async find(filter: any): Promise<IRequest[]> {
    return DonationRequest.find(filter)
      .populate("itemId")
      .populate("receiverId", "fullName email phone profileImage locationName")
      .populate("contributorId", "fullName email phone profileImage locationName")
      .sort({ createdAt: -1 });
  }

  async findByIdWithDetails(id: string): Promise<IRequest | null> {
    return DonationRequest.findById(id)
      .populate("itemId")
      .populate("receiverId", "fullName email phone profileImage locationName")
      .populate("contributorId", "fullName email phone profileImage locationName");
  }
}
export const requestsRepository = new RequestsRepository();
