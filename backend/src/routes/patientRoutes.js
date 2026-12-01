const router = require('express').Router();
const c = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/').get(c.list).post(c.create);
router.route('/:id').get(c.get).put(c.update).delete(authorize('Hospital Admin'), c.remove);

module.exports = router;
