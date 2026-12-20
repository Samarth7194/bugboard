const Issue = require('../models/Issue');
const { createIssue, updateIssue, listQuery } = require('../validators/issue');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const priorityRank = { high: 3, medium: 2, low: 1 };

const notFound = () => Object.assign(new Error('Issue not found'), { status: 404 });

exports.list = async (req, res) => {
  const { q, status, priority, sort } = listQuery.parse(req.query);
  const filter = {};
  if (q) filter.title = { $regex: escapeRegex(q), $options: 'i' };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const issues = await Issue.find(filter).sort({ createdAt: sort === 'oldest' ? 1 : -1 }).lean();
  // ponytail: sorted in memory since there is no pagination; use an aggregation if lists get large
  if (sort === 'priority') issues.sort((a, b) => priorityRank[b.priority] - priorityRank[a.priority]);
  res.json(issues);
};

exports.stats = async (req, res) => {
  const counts = await Issue.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const stats = { open: 0, in_progress: 0, done: 0 };
  counts.forEach(({ _id, count }) => (stats[_id] = count));
  res.json(stats);
};

exports.get = async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) throw notFound();
  res.json(issue);
};

exports.create = async (req, res) => {
  const issue = await Issue.create(createIssue.parse(req.body));
  res.status(201).json(issue);
};

exports.update = async (req, res) => {
  const data = updateIssue.parse(req.body);
  const issue = await Issue.findByIdAndUpdate(req.params.id, data, { returnDocument: 'after', runValidators: true });
  if (!issue) throw notFound();
  res.json(issue);
};

exports.remove = async (req, res) => {
  const issue = await Issue.findByIdAndDelete(req.params.id);
  if (!issue) throw notFound();
  res.status(204).end();
};
