import { itemsRepository } from "./repository";
import { IItem } from "./model";
import { NotFoundError, BadRequestError, ForbiddenError } from "../../utils/errors";
import { AuditLog } from "../admin/saved-listings-and-audit";

export class ItemsService {
  async postNewListing(contributorId: string, itemData: any, ipAddress?: string): Promise<IItem> {
    const { 
      title, description, category, quantity, unit, condition, 
      expiryDate, images, locationName, latitude, longitude, pickupInstructions 
    } = itemData;

    const parsedExpiry = expiryDate ? new Date(expiryDate) : undefined;

    const newItem = await itemsRepository.create({
      contributorId: contributorId as any,
      title,
      description,
      category,
      quantity,
      unit,
      condition,
      expiryDate: parsedExpiry,
      images: images || [],
      locationName,
      location: {
        type: "Point",
        coordinates: [longitude, latitude], // MongoDB maps [lon, lat]
      },
      pickupInstructions: pickupInstructions || "",
    });

    await AuditLog.create({
      userId: contributorId,
      action: "CREATE_LISTING",
      details: `Created listing titled: ${title} in category: ${category}`,
      ipAddress,
    });

    return newItem;
  }

  async getListings(queryFilters: any): Promise<IItem[]> {
    const { category, status, search, city, radius, latitude, longitude, contributorId } = queryFilters;
    const query: any = {};

    // 1. Availability Filter
    if (status && status !== "all") {
      query.availabilityStatus = status;
    } else if (!status) {
      query.availabilityStatus = "available";
    }

    // 2. Contributor Filter
    if (contributorId) {
      query.contributorId = contributorId;
    }

    // 3. Category Filter
    if (category && category !== "all") {
      query.category = category;
    }

    // 3. Location/City Text Filter
    if (city) {
      query.locationName = new RegExp(city as string, "i");
    }

    // 4. Full Text Search
    if (search) {
      query.$text = { $search: search as string };
    }

    // 5. Geospatial Near Search
    if (radius && latitude && longitude) {
      const radiusInKm = parseFloat(radius as string);
      const lat = parseFloat(latitude as string);
      const lon = parseFloat(longitude as string);

      if (isNaN(radiusInKm) || isNaN(lat) || isNaN(lon)) {
        throw new BadRequestError("Invalid geospatial parameters.");
      }

      query.location = {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [lon, lat],
          },
          $maxDistance: radiusInKm * 1000, // MongoDB distance is mapped in meters!
        },
      };
    }

    return itemsRepository.find(query);
  }

  async getSingleListing(itemId: string): Promise<IItem> {
    const item = await itemsRepository.findByIdWithContributor(itemId);
    if (!item) {
      throw new NotFoundError("Listing not found.");
    }
    return item;
  }

  async updateListing(itemId: string, contributorId: string, role: string, updateData: any, ipAddress?: string): Promise<IItem> {
    const item = await itemsRepository.findById(itemId);
    if (!item) {
      throw new NotFoundError("Listing not found.");
    }

    // Owner checks or Admin checks
    if (item.contributorId.toString() !== contributorId && role !== "admin") {
      throw new ForbiddenError("You are not authorized to update this listing.");
    }

    const { 
      title, description, category, quantity, unit, condition, 
      expiryDate, images, locationName, latitude, longitude, availabilityStatus, pickupInstructions 
    } = updateData;

    if (title) item.title = title;
    if (description) item.description = description;
    if (category) item.category = category;
    if (quantity !== undefined) item.quantity = quantity;
    if (unit) item.unit = unit;
    if (condition) item.condition = condition;
    if (expiryDate) item.expiryDate = new Date(expiryDate);
    if (images) item.images = images;
    if (locationName) item.locationName = locationName;
    if (availabilityStatus) item.availabilityStatus = availabilityStatus;
    if (pickupInstructions !== undefined) item.pickupInstructions = pickupInstructions;

    if (latitude !== undefined && longitude !== undefined) {
      item.location = {
        type: "Point",
        coordinates: [longitude, latitude],
      };
    }

    await item.save();

    await AuditLog.create({
      userId: contributorId,
      action: "UPDATE_LISTING",
      details: `Updated listing titled: ${item.title} (ID: ${item.id})`,
      ipAddress,
    });

    return item;
  }

  async deleteListing(itemId: string, contributorId: string, role: string, ipAddress?: string): Promise<void> {
    const item = await itemsRepository.findById(itemId);
    if (!item) {
      throw new NotFoundError("Listing not found.");
    }

    if (item.contributorId.toString() !== contributorId && role !== "admin") {
      throw new ForbiddenError("You are not authorized to delete this listing.");
    }

    await itemsRepository.delete(itemId);

    await AuditLog.create({
      userId: contributorId,
      action: "DELETE_LISTING",
      details: `Deleted listing titled: ${item.title} (ID: ${item.id})`,
      ipAddress,
    });
  }
}

export const itemsService = new ItemsService();
