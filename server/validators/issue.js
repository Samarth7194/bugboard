const { z } = require('zod');

const priority = z.enum(['low', 'medium', 'high']);
const status = z.enum(['open', 'in_progress', 'done']);

const createIssue = z.object({
  title: z.string('Title is required').trim().min(1, 'Title is required').max(120, 'Title must be 120 characters or less'),
  description: z.string().trim().max(2000, 'Description must be 2000 characters or less').optional(),
  priority: priority.optional(),
  status: status.optional(),
  assignee: z.string().trim().max(60, 'Assignee must be 60 characters or less').optional(),
});

const updateIssue = createIssue
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Send at least one field to update');

const listQuery = z.object({
  q: z.string().trim().max(100).optional(),
  status: status.optional(),
  priority: priority.optional(),
  sort: z.enum(['newest', 'oldest', 'priority']).default('newest'),
});

module.exports = { createIssue, updateIssue, listQuery };
