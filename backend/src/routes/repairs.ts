import { Router, Response } from 'express';
import db from '../db';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

router.post('/', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { location, description } = req.body;

    if (!location || !description) {
      res.status(400).json({ error: '故障位置和描述不能为空' });
      return;
    }

    if (location.length > 100) {
      res.status(400).json({ error: '故障位置不能超过100个字符' });
      return;
    }

    if (description.length > 500) {
      res.status(400).json({ error: '故障描述不能超过500个字符' });
      return;
    }

    const result = db.prepare(
      `INSERT INTO equipment_repairs (user_id, location, description) VALUES (?, ?, ?)`
    ).run(userId, location, description);

    res.json({
      message: '报修提交成功',
      id: result.lastInsertRowid
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/my', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const records = db.prepare(`
      SELECT * FROM equipment_repairs
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(userId);

    res.json(records);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
