import { Request, Response, NextFunction } from "express";
import { itemsService } from "./service";

export const createItem = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const item = await itemsService.postNewListing(req.user!.id, req.body, req.ip);

    res.status(201).json({
      success: true,
      message: "Listing posted successfully",
      data: { item },
    });
  } catch (error) {
    next(error);
  }
};

export const getItems = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const items = await itemsService.getListings(req.query);

    res.status(200).json({
      success: true,
      message: "Successfully retrieved donation listings",
      data: { items },
    });
  } catch (error) {
    next(error);
  }
};

export const getItemById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const item = await itemsService.getSingleListing(req.params.id);

    res.status(200).json({
      success: true,
      message: "Successfully retrieved listing details",
      data: { item },
    });
  } catch (error) {
    next(error);
  }
};

export const updateItem = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const item = await itemsService.updateListing(
      req.params.id, 
      req.user!.id, 
      req.user!.role, 
      req.body, 
      req.ip
    );

    res.status(200).json({
      success: true,
      message: "Listing updated successfully",
      data: { item },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteItem = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await itemsService.deleteListing(req.params.id, req.user!.id, req.user!.role, req.ip);

    res.status(200).json({
      success: true,
      message: "Listing deleted successfully",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
