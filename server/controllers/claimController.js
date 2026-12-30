const Claim = require('../models/Claim');
const FoodListing = require('../models/FoodListing');

const generateOtp = () => String(Math.floor(1000 + Math.random() * 9000));

const createClaim = async (req, res) => {
  try {
    const food = await FoodListing.findById(req.params.foodId);
    if (!food) {
      return res.status(404).json({ message: 'Food listing not found' });
    }
    if (food.status !== 'available') {
      return res.status(400).json({ message: 'Food is no longer available' });
    }

    const pickupOtp = generateOtp();
    const claim = await Claim.create({
      foodId: food._id,
      ngoId: req.user._id,
      pickupOtp,
      status: 'accepted',
    });

    food.status = 'claimed';
    await food.save();

    const io = req.app.get('io');
    if (io) {
      io.to('donor').emit('food:claimed', {
        message: `${req.user.name || 'An NGO'} claimed "${food.title}"`,
        foodId: food._id,
        claimId: claim._id,
      });
      io.to('ngo').emit('food:unavailable', { foodId: food._id });
    }

    res.status(201).json({
      message: 'Food claimed successfully',
      claim,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyClaims = async (req, res) => {
  try {
    const claims = await Claim.find({ ngoId: req.user._id })
      .populate('foodId', 'title address status foodType quantity')
      .sort({ createdAt: -1 });
    res.json(claims);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getClaimByFoodId = async (req, res) => {
  try {
    const claim = await Claim.findOne({ foodId: req.params.foodId }).populate(
      'ngoId',
      'name phone'
    );
    if (!claim) {
      return res.status(404).json({ message: 'No claim found for this listing' });
    }
    res.json(claim);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const completeClaim = async (req, res) => {
  try {
    const { otp } = req.body;
    const claim = await Claim.findById(req.params.claimId).populate('foodId');

    if (!claim) {
      return res.status(404).json({ message: 'Claim not found' });
    }
    if (!claim.foodId) {
      return res.status(404).json({ message: 'Associated food listing not found' });
    }
    if (claim.foodId.donorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the donor can verify pickup' });
    }
    if (claim.status === 'completed') {
      return res.status(400).json({ message: 'Pickup already completed' });
    }
    if (claim.pickupOtp !== String(otp).trim()) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    claim.status = 'completed';
    await claim.save();

    await FoodListing.findByIdAndUpdate(claim.foodId._id, {
      status: 'picked_up',
    });

    const io = req.app.get('io');
    if (io) {
      io.to('ngo').emit('pickup:completed', {
        message: `Pickup verified for "${claim.foodId.title}"`,
        claimId: claim._id,
        foodId: claim.foodId._id,
      });
    }

    res.json({
      message: 'Pickup verified and completed!',
      claim,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createClaim,
  getMyClaims,
  getClaimByFoodId,
  completeClaim,
};