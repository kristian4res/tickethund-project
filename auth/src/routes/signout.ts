import express from 'express';

const router = express.Router();

router.post('/api/users/signOut', (req, res) => {
  // Destroy session
  req.session = null;

  res.send({});
});

export { router as signOutRouter };