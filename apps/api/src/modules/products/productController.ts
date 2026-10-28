import { Request, Response, NextFunction } from 'express';
import { db } from '../../services/supabase.js';
import { productQuerySchema } from '@bunlo/shared';

export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = productQuerySchema.parse(req.query);
    const products = await db.getProducts(query.category, query.limit, query.offset);
    res.json({
      success: true,
      data: products,
    });
  } catch (err) {
    next(err);
  }
};

export const getProductBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;
    const product = await db.getProductBySlug(slug);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: `Product with slug "${slug}" was not found.`,
      });
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (err) {
    next(err);
  }
};
