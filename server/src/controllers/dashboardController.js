import { InventoryItem } from '../models/InventoryItem.js';
import { Category } from '../models/Category.js';
import { StockTransaction } from '../models/StockTransaction.js';

// @desc    Get dynamic dashboard analytics and statistics
// @route   GET /api/dashboard/stats
export const getDashboardStats = async (req, res) => {
  try {
    // 1. Basic counts and aggregations
    const [
      totalItems,
      totalCategories,
      recentTransactions,
      stockStats
    ] = await Promise.all([
      InventoryItem.countDocuments(),
      Category.countDocuments(),
      StockTransaction.find()
        .populate('item', 'name itemCode unit')
        .sort({ timestamp: -1 })
        .limit(8)
        .lean(),
      InventoryItem.aggregate([
        {
          $facet: {
            // Overall quantity sums
            totals: [
              {
                $group: {
                  _id: null,
                  totalStockQuantity: { $sum: '$quantity' },
                  availableStock: {
                    $sum: {
                      $cond: [{ $gt: ['$quantity', 0] }, '$quantity', 0]
                    }
                  }
                }
              }
            ],
            // Status counts
            statusCounts: [
              {
                $project: {
                  status: {
                    $cond: [
                      { $eq: ['$quantity', 0] },
                      'Out of Stock',
                      {
                        $cond: [
                          { $lte: ['$quantity', '$minThreshold'] },
                          'Low Stock',
                          'In Stock'
                        ]
                      }
                    ]
                  }
                }
              },
              {
                $group: {
                  _id: '$status',
                  count: { $sum: 1 }
                }
              }
            ],
            // Low stock items list for alerts
            lowStockList: [
              {
                $match: {
                  $expr: { $lte: ['$quantity', '$minThreshold'] }
                }
              },
              { $sort: { quantity: 1 } },
              { $limit: 6 },
              {
                $project: {
                  name: 1,
                  itemCode: 1,
                  quantity: 1,
                  minThreshold: 1,
                  unit: 1,
                  department: 1,
                  location: 1
                }
              }
            ]
          }
        }
      ])
    ]);

    const totalsResult = stockStats[0]?.totals[0] || {
      totalStockQuantity: 0,
      availableStock: 0
    };

    const statusCountsMap = {
      'In Stock': 0,
      'Low Stock': 0,
      'Out of Stock': 0
    };

    if (stockStats[0]?.statusCounts) {
      stockStats[0].statusCounts.forEach(s => {
        if (s._id) statusCountsMap[s._id] = s.count;
      });
    }

    // 2. Category distribution
    const categoryDistribution = await InventoryItem.aggregate([
      {
        $group: {
          _id: '$category',
          itemCount: { $sum: 1 },
          totalStock: { $sum: '$quantity' }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryDetails'
        }
      },
      { $unwind: '$categoryDetails' },
      {
        $project: {
          _id: 1,
          name: '$categoryDetails.name',
          itemCount: 1,
          totalStock: 1
        }
      },
      { $sort: { itemCount: -1 } }
    ]);

    // 3. Department distribution
    const departmentDistribution = await InventoryItem.aggregate([
      {
        $group: {
          _id: '$department',
          itemCount: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' }
        }
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: 6 }
    ]);

    // Format stock status distribution for Recharts
    const stockStatusDistribution = [
      { name: 'In Stock', value: statusCountsMap['In Stock'], color: '#20B486' },
      { name: 'Low Stock', value: statusCountsMap['Low Stock'], color: '#F59E0B' },
      { name: 'Out of Stock', value: statusCountsMap['Out of Stock'], color: '#EF4444' }
    ];

    res.json({
      success: true,
      data: {
        summary: {
          totalItems,
          totalStockQuantity: totalsResult.totalStockQuantity || 0,
          availableStock: totalsResult.availableStock || 0,
          lowStockItems: statusCountsMap['Low Stock'],
          outOfStockItems: statusCountsMap['Out of Stock'],
          inStockItems: statusCountsMap['In Stock'],
          totalCategories
        },
        categoryDistribution,
        departmentDistribution,
        stockStatusDistribution,
        recentMovements: recentTransactions,
        lowStockAlerts: stockStats[0]?.lowStockList || []
      }
    });
  } catch (error) {
    console.error('Error generating dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard statistics',
      error: error.message
    });
  }
};

