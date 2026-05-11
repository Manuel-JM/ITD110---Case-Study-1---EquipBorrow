const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// 1. CONNECT TO MONGODB
mongoose.connect('mongodb://127.0.0.1:27017/equipborrow_db')
  .then(() => console.log('✅ Connected to MongoDB Compass!'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// 2. SCHEMAS
const equipmentSchema = new mongoose.Schema({
  equipmentId: String,
  name: String,
  imageUrl: String,
  category: String,
  totalQuantity: Number,
  availableQuantity: Number
});

const borrowingSchema = new mongoose.Schema({
  studentName: String,
  studentId: String,
  email: String,
  equipmentId: String, 
  equipmentName: String,
  borrowDate: { type: Date, default: Date.now }, 
  returnDate: { type: Date }, 
  status: { type: String, default: 'Borrowed' } 
});

const Equipment = mongoose.model('Equipment', equipmentSchema);
const Borrowing = mongoose.model('Borrowing', borrowingSchema);

// --- API ROUTES ---

// SEED ROUTE
app.get('/api/seed', async (req, res) => {
  const initialEquipment = [
    { equipmentId: "EQ-001", name: "Wacom Intuos Pro Drawing Tablet", imageUrl: "/wacom.jpg", category: "Digital Art", totalQuantity: 5, availableQuantity: 5 },
    { equipmentId: "EQ-002", name: "ASUS TUF A16 Gaming Laptop", imageUrl: "/laptop.png", category: "Computers", totalQuantity: 3, availableQuantity: 3 },
    { equipmentId: "EQ-003", name: "Canon EOS 90D DSLR Camera", imageUrl: "/camera.jpg", category: "Photography", totalQuantity: 2, availableQuantity: 2 },
    { equipmentId: "EQ-004", name: "Logitech MX Master 3S Mouse", imageUrl: "/mouse.jpg", category: "Peripherals", totalQuantity: 10, availableQuantity: 10 },
    { equipmentId: "EQ-005", name: "Keychron K2 Mechanical Keyboard", imageUrl: "/keyboard.jpg", category: "Peripherals", totalQuantity: 8, availableQuantity: 8 },
    { equipmentId: "EQ-006", name: "Apple 96W USB-C Power Adapter", imageUrl: "/charger.jpg", category: "Accessories", totalQuantity: 15, availableQuantity: 15 }
  ];
  try {
    await Equipment.deleteMany({});
    await Equipment.insertMany(initialEquipment);
    res.send('Database seeded successfully!');
  } catch (err) {
    res.status(500).json({ error: 'Failed to seed database' });
  }
});

app.get('/api/equipment', async (req, res) => {
  const equipment = await Equipment.find();
  res.json(equipment);
});

app.post('/api/borrow', async (req, res) => {
  // 🐛 FIX 1: We added 'borrowDate' to this list so the backend grabs it!
  const { studentName, studentId, email, equipmentId, borrowDate, returnDate } = req.body;
  const equipment = await Equipment.findOne({ equipmentId });
  
  if (equipment && equipment.availableQuantity > 0) {
    const newBorrowing = new Borrowing({ 
      studentName, studentId, email, equipmentId, 
      equipmentName: equipment.name, 
      borrowDate, // 🐛 FIX 2: We tell the database to actually save it here!
      returnDate 
    });
    await newBorrowing.save();
    
    equipment.availableQuantity -= 1;
    await equipment.save();
    res.json({ message: 'Item borrowed successfully!' });
  } else {
    res.status(400).json({ error: 'Item not available' });
  }
});

app.get('/api/borrowings', async (req, res) => {
  const borrowings = await Borrowing.find();
  res.json(borrowings);
});

app.put('/api/return/:id', async (req, res) => {
  const borrowing = await Borrowing.findById(req.params.id);
  if (borrowing && borrowing.status === 'Borrowed') {
    borrowing.status = 'Returned';
    await borrowing.save();
    
    const equipment = await Equipment.findOne({ equipmentId: borrowing.equipmentId });
    equipment.availableQuantity += 1;
    await equipment.save();
    res.json({ message: 'Item returned successfully!' });
  } else {
    res.status(400).json({ error: 'Invalid return request' });
  }
});

// UNDO RETURN 
app.put('/api/undo-return/:id', async (req, res) => {
  const borrowing = await Borrowing.findById(req.params.id);
  
  if (borrowing && borrowing.status === 'Returned') {
    borrowing.status = 'Borrowed';
    await borrowing.save();
    
    const equipment = await Equipment.findOne({ equipmentId: borrowing.equipmentId });
    equipment.availableQuantity -= 1;
    await equipment.save();
    
    res.json({ message: 'Return undone successfully!' });
  } else {
    res.status(400).json({ error: 'Invalid undo request' });
  }
});

// 🔥 SMART DELETE ROUTE (Fixes Inventory on Delete)
app.delete('/api/borrowings/:id', async (req, res) => {
  try {
    const borrowing = await Borrowing.findById(req.params.id);
    
    if (borrowing) {
      // If the item was still marked as "Borrowed", give the stock back!
      if (borrowing.status === 'Borrowed') {
        const equipment = await Equipment.findOne({ equipmentId: borrowing.equipmentId });
        if (equipment) {
          equipment.availableQuantity += 1;
          await equipment.save();
        }
      }
      
      // Delete the record from the database
      await Borrowing.findByIdAndDelete(req.params.id);
      res.json({ message: 'Record deleted and inventory updated' });
    } else {
      res.status(404).json({ error: 'Record not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Server error during deletion' });
  }
});

app.get('/api/backup', async (req, res) => {
  const data = await Borrowing.find();
  res.header("Content-Type", 'application/json');
  res.attachment("equipborrow_backup.json");
  res.send(JSON.stringify(data, null, 2));
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});