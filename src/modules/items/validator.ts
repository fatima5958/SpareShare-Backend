import { z } from "zod";

export const CreateItemSchema = z.object({
  body: z.object({
    title: z.string({ required_error: "Title is required" }).min(3, "Title must be at least 3 characters"),
    description: z.string({ required_error: "Description is required" }),
    category: z.enum(["food", "grocery", "clothes", "household_essential", "appliance"], {
      required_error: "Invalid item category type",
    }),
    quantity: z.number({ required_error: "Quantity is required" }).positive("Quantity must be greater than zero"),
    unit: z.string({ required_error: "Unit type is required" }),
    condition: z.string({ required_error: "Condition details are required" }),
    expiryDate: z.string().optional(),
    images: z.array(z.string()).optional(),
    locationName: z.string({ required_error: "Pickup location name is required" }),
    latitude: z.number({ required_error: "Latitude is required for geocoding" }),
    longitude: z.number({ required_error: "Longitude is required for geocoding" }),
    pickupInstructions: z.string().optional(),
  }),
});

export const UpdateItemSchema = z.object({
  body: z.object({
    title: z.string().min(3).optional(),
    description: z.string().optional(),
    category: z.enum(["food", "grocery", "clothes", "household_essential", "appliance"]).optional(),
    quantity: z.number().positive().optional(),
    unit: z.string().optional(),
    condition: z.string().optional(),
    expiryDate: z.string().optional(),
    images: z.array(z.string()).optional(),
    locationName: z.string().optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    availabilityStatus: z.enum(["available", "claimed", "pending", "expired"]).optional(),
    pickupInstructions: z.string().optional(),
  }),
});
