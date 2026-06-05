import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { User } from "../modules/users/model";
import { Item } from "../modules/items/model";
import { Request as DonationRequest } from "../modules/requests/model";
import { logger } from "../utils/logger";

const seedDatabase = async () => {
  try {
    await connectDB();

    logger.info("Clearing existing collections...");
    await User.deleteMany({});
    await Item.deleteMany({});
    await DonationRequest.deleteMany({});
    logger.info("Collections cleared.");

    logger.info("Seeding Users...");
    // 1. Seed Contributors, Receivers, and Admins
    const admin = await User.create({
      fullName: "System Admin",
      email: "admin@sharespare.org",
      phone: "+92 300 1234567",
      password: "password123",
      role: "admin",
      city: "Karachi",
      isVerified: true,
      status: "active",
    });

    const contributor = await User.create({
      fullName: "Golden Harvest Restaurant",
      email: "contributor@goldenharvest.org",
      phone: "+92 321 9876543",
      password: "password123",
      role: "contributor",
      city: "Karachi",
      address: "DHA Phase 6, Karachi",
      location: {
        type: "Point",
        coordinates: [67.0681, 24.8087], // [longitude, latitude] (Karachi coords)
      },
      isVerified: true,
      status: "active",
      rating: 4.8,
      totalRatingsCount: 15,
    });

    const contributor2 = await User.create({
      fullName: "Community Pantry",
      email: "contributor2@example.com",
      phone: "+92 312 4567890",
      password: "password123",
      role: "contributor",
      city: "Karachi",
      address: "Clifton Block 5, Karachi",
      location: {
        type: "Point",
        coordinates: [67.0315, 24.8138],
      },
      isVerified: true,
      status: "active",
      rating: 4.5,
      totalRatingsCount: 5,
    });

    const receiver = await User.create({
      fullName: "Sarah Williams",
      email: "receiver@hopefoundation.org",
      phone: "+92 333 5555555",
      password: "password123",
      role: "receiver",
      city: "Karachi",
      address: "Gulshan-e-Iqbal, Karachi",
      location: {
        type: "Point",
        coordinates: [67.0984, 24.9180],
      },
      isVerified: true,
      status: "active",
    });

    logger.info("Users Seeded successfully.");

    logger.info("Seeding Item Listings...");
    // 2. Seed Items
    const item1 = await Item.create({
      contributorId: contributor.id,
      title: "Fresh Loaves of Bread",
      description: "20 loaves of freshly baked white bread from today's morning batch. High quality, wrapped, and clean.",
      category: "food",
      quantity: 20,
      unit: "loaves",
      condition: "Fresh",
      expiryDate: new Date(Date.now() + 48 * 60 * 60 * 1000), // Expiry 48 hours later
      images: ["https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600"],
      locationName: "DHA Phase 6, Karachi",
      location: {
        type: "Point",
        coordinates: [67.0681, 24.8087],
      },
      availabilityStatus: "available",
      pickupInstructions: "Please coordinate pickup at the back entrance of DHA Golden Harvest branch before 8 PM.",
    });

    const item2 = await Item.create({
      contributorId: contributor2.id,
      title: "Rice and Canned Goods Bundle",
      description: "5 bags of 5kg Basmati rice alongside canned peas, tomatoes, and organic beans.",
      category: "grocery",
      quantity: 5,
      unit: "bundles",
      condition: "Sealed/Packed",
      images: ["https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=600"],
      locationName: "Clifton Block 5, Karachi",
      location: {
        type: "Point",
        coordinates: [67.0315, 24.8138],
      },
      availabilityStatus: "available",
      pickupInstructions: "Pickup Clifton central storage desk between 9 AM to 5 PM.",
    });

    const item3 = await Item.create({
      contributorId: contributor.id,
      title: "Winter Jackets Bundle",
      description: "Assorted mix of warm winter jackets and sweaters in good condition for adults and teenagers.",
      category: "clothes",
      quantity: 15,
      unit: "pieces",
      condition: "Lightly Used",
      images: ["https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=600"],
      locationName: "DHA Phase 6, Karachi",
      location: {
        type: "Point",
        coordinates: [67.0681, 24.8087],
      },
      availabilityStatus: "available",
      pickupInstructions: "Wash and neatly folded. Ready to pickup.",
    });

    logger.info("Items Seeded successfully.");

    logger.info("Seeding Donation Claims...");
    // 3. Seed Requests
    await DonationRequest.create({
      itemId: item1.id,
      receiverId: receiver.id,
      contributorId: contributor.id,
      requestMessage: "Hi Golden Harvest, Hope Foundation would love to claim these loaves for our daily children lunch feeding camp in Clifton. Highly appreciated!",
      status: "pending",
    });

    await DonationRequest.create({
      itemId: item2.id,
      receiverId: receiver.id,
      contributorId: contributor2.id,
      requestMessage: "Hello Community Pantry, we are collecting canned goods for families affected in recent water-logged areas. This bundle would serve 5 families.",
      status: "approved",
      approvedAt: new Date(),
    });

    logger.info("Donation Claims Seeded successfully.");
    logger.info("===============================================");
    logger.info(" SEEDING INITIATION COMPLETED SUCCESSFULLY ");
    logger.info(" Contributor Email: contributor@goldenharvest.org ");
    logger.info(" Receiver Email: receiver@hopefoundation.org ");
    logger.info(" Admin Email: admin@sharespare.org ");
    logger.info(" Password for all accounts: password123 ");
    logger.info("===============================================");

    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    logger.error("Seeding procedure failed: %O", error);
    process.exit(1);
  }
};

seedDatabase();
