import { Router } from 'express';
import Group from '../models/Group.js';
import { calculateBalances, suggestSettlements } from '../utils/balances.js';

const router = Router();

router.get('/', async (_req, res) => {
  const groups = await Group.find().sort({ updatedAt: -1 }).select('name members createdAt updatedAt');
  res.json(groups);
});

router.post('/', async (req, res) => {
  try {
    const { name, members } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ error: 'Group name is required' });
    }

    const cleaned = [...new Set((members || []).map((m) => m.trim()).filter(Boolean))];
    if (cleaned.length < 2) {
      return res.status(400).json({ error: 'Add at least 2 unique members' });
    }

    const group = await Group.create({ name: name.trim(), members: cleaned });
    res.status(201).json(group);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  const group = await Group.findById(req.params.id);
  if (!group) return res.status(404).json({ error: 'Group not found' });

  const balances = calculateBalances(group.members, group.expenses);
  const settlements = suggestSettlements(balances);

  res.json({ group, balances, settlements });
});

router.post('/:id/expenses', async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });

    const { description, amount, paidBy, splitAmong } = req.body;
    const value = Number(amount);

    if (!description?.trim() || !Number.isFinite(value) || value <= 0) {
      return res.status(400).json({ error: 'Valid description and amount are required' });
    }
    if (!group.members.includes(paidBy)) {
      return res.status(400).json({ error: 'paidBy must be a group member' });
    }

    const split = (splitAmong?.length ? splitAmong : group.members).filter((m) =>
      group.members.includes(m)
    );
    if (!split.length) {
      return res.status(400).json({ error: 'splitAmong must include group members' });
    }

    group.expenses.push({
      description: description.trim(),
      amount: value,
      paidBy,
      splitAmong: split,
    });
    await group.save();

    const balances = calculateBalances(group.members, group.expenses);
    const settlements = suggestSettlements(balances);

    res.status(201).json({ group, balances, settlements });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
