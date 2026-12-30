const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  createFoodListing,
  getNearbyFood,
  getMyPosts,
  deleteFoodListing,
} = require('../controllers/foodController');

router.get('/', protect, getNearbyFood);
router.post('/', protect, authorize('donor'), createFoodListing);
router.get('/my-posts', protect, authorize('donor'), getMyPosts);
router.delete('/:id', protect, authorize('donor'), deleteFoodListing);

module.exports = router;