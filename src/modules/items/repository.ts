import { Item, IItem } from "./model";

export class ItemsRepository {
  async create(itemData: Partial<IItem>): Promise<IItem> {
    return Item.create(itemData);
  }

  async findById(id: string): Promise<IItem | null> {
    return Item.findById(id);
  }

  async find(query: any): Promise<IItem[]> {
    return Item.find(query)
      .populate("contributorId", "fullName email phone rating profileImage")
      .sort({ createdAt: -1 });
  }

  async findByIdWithContributor(id: string): Promise<IItem | null> {
    return Item.findById(id).populate(
      "contributorId",
      "fullName email phone rating totalRatingsCount profileImage"
    );
  }

  async delete(id: string): Promise<IItem | null> {
    return Item.findByIdAndDelete(id);
  }
}
export const itemsRepository = new ItemsRepository();
