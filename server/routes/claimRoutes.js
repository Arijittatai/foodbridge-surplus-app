const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  createClaim,
  getMyClaims,
  getClaimByFoodId,
  completeClaim,
} = require('../controllers/claimController');

router.post('/:foodId', protect, authorize('ngo'), createClaim);
router.get('/my-claims', protect, authorize('ngo'), getMyClaims);
router.get('/food/:foodId', protect, authorize('donor'), getClaimByFoodId);
router.patch('/:claimId/complete', protect, authorize('donor'), completeClaim);

module.exports = router;