const FoodListing = require('../models/FoodListing');

const createFoodListing = async (req, res) => {
  try {
    const {
      title,
      description,
      foodType,
      quantity,
      address,
      pickupDeadline,
      expiresAt,
      coordinates,
    } = req.body;

    const finalExpiresAt = expiresAt || pickupDeadline;
    const coords =
      Array.isArray(coordinates) && coordinates.length === 2
        ? coordinates
        : [0, 0];

    const listing = await FoodListing.create({
      donorId: req.user._id,
      title,
      description,
      foodType,
      quantity,
      address,
      pickupDeadline,
      expiresAt: finalExpiresAt,
      location: {
        type: 'Point',
        coordinates: coords,
      },
      status: 'available',
    });

    const io = req.app.get('io');
    if (io) {
      io.to('ngo').emit('food:created', {
        message: `New surplus food posted: ${listing.title}`,
        listing,
      });
    }

    res.status(201).json(listing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getNearbyFood = async (req, res) => {
  try {
    const foods = await FoodListing.find({ status: 'available' })
      .populate('donorId', 'name phone')
      .sort({ createdAt: -1 });
    res.json(foods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyPosts = async (req, res) => {
  try {
    const posts = await FoodListing.find({ donorId: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteFoodListing = async (req, res) => {
  try {
    const food = await FoodListing.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Food listing not found' });
    }
    if (food.donorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (food.status !== 'available') {
      return res.status(400).json({ message: 'Cannot delete claimed/completed listing' });
    }
    await food.deleteOne();
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createFoodListing,
  getNearbyFood,
  getMyPosts,
  deleteFoodListing,
};