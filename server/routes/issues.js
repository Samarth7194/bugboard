const router = require('express').Router();
const { isValidObjectId } = require('mongoose');
const issues = require('../controllers/issues');

router.param('id', (req, res, next, id) => {
  if (!isValidObjectId(id)) return next(Object.assign(new Error('Invalid issue id'), { status: 400 }));
  next();
});

router.get('/', issues.list);
router.get('/stats', issues.stats); // must stay above /:id
router.post('/', issues.create);
router.get('/:id', issues.get);
router.patch('/:id', issues.update);
router.delete('/:id', issues.remove);

module.exports = router;
