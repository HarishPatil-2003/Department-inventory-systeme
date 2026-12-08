import { Category } from '../models/Category.js';
import { InventoryItem } from '../models/InventoryItem.js';
import { StockTransaction } from '../models/StockTransaction.js';

const sampleCategories = [
  {
    name: 'Computer & Peripherals',
    description: 'Workstations, desktop monitors, mechanical keyboards, ergonomic mice, and external storage drives.'
  },
  {
    name: 'Networking Hardware',
    description: 'Managed switches, Wi-Fi 6 access points, enterprise routers, patch panels, and CAT6 cabling.'
  },
  {
    name: 'Laboratory Equipment',
    description: 'Digital storage oscilloscopes, function generators, DC regulated power supplies, and digital multimeters.'
  },
  {
    name: 'Audio-Visual & Smart Classroom',
    description: 'Laser projectors, interactive whiteboards, wireless presenter remotes, and PA audio systems.'
  },
  {
    name: 'Office & Faculty Furniture',
    description: 'Ergonomic task chairs, modular faculty desks, lockable storage pedestals, and whiteboard easels.'
  },
  {
    name: 'Robotics & Microcontrollers',
    description: 'Arduino Mega kits, Raspberry Pi 5 boards, motor drivers, sensor arrays, and battery packs.'
  }
];

export const seedDatabase = async () => {
  try {
    console.log('[DeptStock Seeder] Purging existing data for clean seed...');
    await Promise.all([
      Category.deleteMany({}),
      InventoryItem.deleteMany({}),
      StockTransaction.deleteMany({})
    ]);

    console.log('[DeptStock Seeder] Inserting categories...');
    const createdCategories = await Category.insertMany(sampleCategories);
    const catMap = {};
    createdCategories.forEach(cat => {
      catMap[cat.name] = cat._id;
    });

    console.log('[DeptStock Seeder] Inserting realistic department items...');
    const itemsData = [
      {
        name: 'Dell Precision 3660 Workstation',
        itemCode: 'CS-WS-101',
        category: catMap['Computer & Peripherals'],
        department: 'Computer Science & Engineering',
        description: 'Intel Core i7-13700, 32GB DDR5 RAM, 1TB NVMe SSD, Nvidia RTX A2000 for AI/ML Lab.',
        quantity: 24,
        minThreshold: 5,
        unit: 'Units',
        location: 'CS Lab 3 - Row A/B',
        condition: 'Good'
      },
      {
        name: 'LG UltraFine 27" 4K Monitor',
        itemCode: 'CS-MON-102',
        category: catMap['Computer & Peripherals'],
        department: 'Computer Science & Engineering',
        description: 'IPS 3840x2160 UHD monitors with USB-C 90W PD support for faculty and student projects.',
        quantity: 18,
        minThreshold: 4,
        unit: 'Units',
        location: 'CS Lab 3 - Peripheral Store',
        condition: 'Good'
      },
      {
        name: 'Cisco Catalyst 24-Port Gigabit Switch',
        itemCode: 'NET-SW-201',
        category: catMap['Networking Hardware'],
        department: 'Information Technology',
        description: 'Layer 2/3 Managed PoE+ switch with 4x 10G SFP+ uplinks.',
        quantity: 6,
        minThreshold: 2,
        unit: 'Units',
        location: 'Server Room - Rack 02',
        condition: 'Good'
      },
      {
        name: 'Ubiquiti UniFi U6 Pro Access Point',
        itemCode: 'NET-AP-202',
        category: catMap['Networking Hardware'],
        department: 'Information Technology',
        description: 'Dual-band Wi-Fi 6 access points supporting 300+ concurrent student devices.',
        quantity: 2, // Low stock on purpose for testing alerts
        minThreshold: 3,
        unit: 'Units',
        location: 'Network Ops Store - Box 4',
        condition: 'New'
      },
      {
        name: 'Rigol DS1054Z Digital Oscilloscope',
        itemCode: 'ECE-OSC-301',
        category: catMap['Laboratory Equipment'],
        department: 'Electronics & Communication',
        description: '50 MHz 4-channel digital storage oscilloscope with 1 GSa/s real-time sampling rate.',
        quantity: 12,
        minThreshold: 3,
        unit: 'Units',
        location: 'ECE Hardware Lab - Bench 1-6',
        condition: 'Good'
      },
      {
        name: 'Keysight 34461A 6½ Digit Multimeter',
        itemCode: 'ECE-DMM-302',
        category: catMap['Laboratory Equipment'],
        department: 'Electronics & Communication',
        description: 'True RMS digital bench multimeter with Truevolt technology for precision calibration.',
        quantity: 4,
        minThreshold: 2,
        unit: 'Units',
        location: 'Calibration Room - Cabinet C',
        condition: 'Good'
      },
      {
        name: 'Epson EB-L260F Full HD Laser Projector',
        itemCode: 'AV-PRJ-401',
        category: catMap['Audio-Visual & Smart Classroom'],
        department: 'MCA Seminar Hall',
        description: '4,600 lumens 1080p wireless laser projector for seminar presentations and viva sessions.',
        quantity: 3,
        minThreshold: 1,
        unit: 'Units',
        location: 'MCA Seminar Room 402',
        condition: 'Good'
      },
      {
        name: 'Logitech Spotlight Wireless Presenter',
        itemCode: 'AV-REM-402',
        category: catMap['Audio-Visual & Smart Classroom'],
        department: 'MCA Seminar Hall',
        description: 'Advanced presentation remote with virtual laser pointer and custom timer alarms.',
        quantity: 0, // Out of stock on purpose for testing
        minThreshold: 2,
        unit: 'Pieces',
        location: 'AV Equipment Locker - Tray 1',
        condition: 'Damaged'
      },
      {
        name: 'Raspberry Pi 5 (8GB RAM Edition)',
        itemCode: 'ROB-RPI-501',
        category: catMap['Robotics & Microcontrollers'],
        department: 'Robotics & IoT Center',
        description: 'Quad-core Arm Cortex-A76 SBCs for edge computing, computer vision, and robotics prototyping.',
        quantity: 15,
        minThreshold: 5,
        unit: 'Boxes',
        location: 'IoT Lab - Drawer 12B',
        condition: 'New'
      },
      {
        name: 'Arduino Mega 2560 Starter Kit',
        itemCode: 'ROB-ARD-502',
        category: catMap['Robotics & Microcontrollers'],
        department: 'Robotics & IoT Center',
        description: 'Includes sensors, servo motors, breadboards, LCD modules, and relay boards for microcontroller lab.',
        quantity: 3, // Low stock on purpose
        minThreshold: 5,
        unit: 'Kits',
        location: 'IoT Lab - Cabinet R4',
        condition: 'Good'
      },
      {
        name: 'Steelcase Gesture Ergonomic Chair',
        itemCode: 'OFF-CHR-601',
        category: catMap['Office & Faculty Furniture'],
        department: 'Administrative Office',
        description: 'Fully adjustable ergonomic mesh chair with lumbar support and 360-degree rotating armrests.',
        quantity: 8,
        minThreshold: 2,
        unit: 'Units',
        location: 'Faculty Lounge 2nd Floor',
        condition: 'Good'
      },
      {
        name: 'High-Density CAT6 UTP Cable Roll (305m)',
        itemCode: 'NET-CAB-203',
        category: catMap['Networking Hardware'],
        department: 'Information Technology',
        description: 'Pure copper 23 AWG gigabit network cable roll for departmental lab structured cabling.',
        quantity: 1, // Low stock on purpose
        minThreshold: 2,
        unit: 'Boxes',
        location: 'Hardware Storage - Rack 1',
        condition: 'New'
      }
    ];

    const createdItems = await InventoryItem.insertMany(itemsData);
    console.log(`[DeptStock Seeder] Inserted ${createdItems.length} inventory items.`);

    // Create Initial and follow-up stock transactions for realistic history
    console.log('[DeptStock Seeder] Generating historical stock transactions...');
    const transactions = [];

    createdItems.forEach((item, index) => {
      // If item current quantity is 0, simulate it was purchased as 2, then written off as 2
      const initialIntake = item.quantity === 0 ? 2 : item.quantity + (index % 3 === 0 ? 4 : 0);

      transactions.push({
        item: item._id,
        type: 'IN',
        quantity: initialIntake,
        previousQuantity: 0,
        newQuantity: initialIntake,
        reason: 'Annual Department Budget Procurement Intake',
        referenceNumber: `STK-IN-202611-${1000 + index}`,
        performedBy: 'Prof. Ramesh (Dept Store In-charge)',
        department: item.department,
        notes: `Procurement verified under Grant Code MCA-2026-EQ${index + 1}`,
        timestamp: new Date(Date.now() - (index + 2) * 86400000)
      });

      // If item was written off to 0
      if (item.quantity === 0) {
        transactions.push({
          item: item._id,
          type: 'OUT',
          quantity: initialIntake,
          previousQuantity: initialIntake,
          newQuantity: 0,
          reason: 'Damaged in transit / sent for manufacturer warranty replacement',
          referenceNumber: `STK-OUT-202611-${3000 + index}`,
          performedBy: 'MCA Lab In-charge',
          department: item.department,
          notes: 'Marked as damaged; replacement RMA requested',
          timestamp: new Date(Date.now() - 3600000)
        });
      } else if (index % 3 === 0) {
        transactions.push({
          item: item._id,
          type: 'OUT',
          quantity: 4,
          previousQuantity: initialIntake,
          newQuantity: item.quantity,
          reason: 'Issued to MCA Final Year Project Teams for Lab Testing',
          referenceNumber: `STK-OUT-202611-${2000 + index}`,
          performedBy: 'HOD Office / Lab Tech',
          department: item.department,
          notes: 'Equipment issued under Project Track CS-MCA-43',
          timestamp: new Date(Date.now() - index * 43200000)
        });
      }
    });

    await StockTransaction.insertMany(transactions);
    console.log(`[DeptStock Seeder] Inserted ${transactions.length} stock movement transactions.`);
    console.log('[DeptStock Seeder] Seeding completed successfully!');
  } catch (error) {
    console.error('[DeptStock Seeder] Error seeding data:', error);
  }
};

export const autoSeedIfEmpty = async () => {
  try {
    const itemCount = await InventoryItem.countDocuments();
    if (itemCount === 0) {
      console.log('[DeptStock DB] Database is empty. Running auto-seeder to populate initial sample department data...');
      await seedDatabase();
    } else {
      console.log(`[DeptStock DB] Database already contains ${itemCount} inventory items. Ready.`);
    }
  } catch (error) {
    console.error('[DeptStock DB] Error during auto-seed check:', error);
  }
};

// Standalone execution: node src/utils/seeder.js
if (process.argv[1]?.endsWith('seeder.js')) {
  import('../config/db.js').then(async ({ connectDB, closeDB }) => {
    import('dotenv').then(async dotenv => {
      dotenv.config();
      await connectDB();
      await seedDatabase();
      await closeDB();
      process.exit(0);
    });
  });
}
