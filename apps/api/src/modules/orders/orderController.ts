import { Request, Response, NextFunction } from 'express';
import { db } from '../../services/supabase.js';

export const getOrderByNumber = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { orderNumber } = req.params;
    const order = await db.getOrderByNumber(orderNumber);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: `Order with number "${orderNumber}" was not found.`,
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};
