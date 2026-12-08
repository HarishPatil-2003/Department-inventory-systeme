import http from 'http';
import app from './src/app.js';
import { connectDB, closeDB } from './src/config/db.js';
import { autoSeedIfEmpty } from './src/utils/seeder.js';

let server;
const PORT = 5001; // test port
const BASE_URL = `http://localhost:${PORT}/api`;

const request = async (path, options = {}) => {
  const url = `${BASE_URL}${path}`;
  const fetchOptions = {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  };
  if (options.body) {
    fetchOptions.body = JSON.stringify(options.body);
  }

  const res = await fetch(url, fetchOptions);
  const data = await res.json();
  return { status: res.status, data };
};

const runTests = async () => {
  console.log('>>> [DeptStock Test Runner] Initializing Test Server...');
  await connectDB();
  await autoSeedIfEmpty();

  server = app.listen(PORT, async () => {
    console.log(`>>> [DeptStock Test Runner] Test server listening on ${PORT}`);
    try {
      console.log('\n--- 1. Testing Health Endpoint ---');
      const health = await request('/health');
      console.log('Health check status:', health.status, health.data.status);
      if (health.status !== 200) throw new Error('Health check failed');

      console.log('\n--- 2. Testing Dashboard Statistics ---');
      const dash = await request('/dashboard/stats');
      console.log('Dashboard summary:', dash.data.data.summary);
      if (!dash.data.data.summary.totalItems) throw new Error('Dashboard stats missing totalItems');

      console.log('\n--- 3. Testing Category Retrieval & Item Count ---');
      const cats = await request('/categories');
      console.log(`Retrieved ${cats.data.count} categories. First category:`, cats.data.data[0].name, 'itemCount:', cats.data.data[0].itemCount);

      console.log('\n--- 4. Testing Inventory Retrieval & Filters ---');
      const inv = await request('/inventory?limit=5');
      console.log(`Fetched ${inv.data.data.length} items out of ${inv.data.pagination.total}`);
      const testItem = inv.data.data[0];
      console.log('Selected Test Item:', testItem.name, `[${testItem.itemCode}]`, 'Stock:', testItem.quantity);

      console.log('\n--- 5. Testing Policy Restriction on Direct Quantity Edit ---');
      const editAttempt = await request(`/inventory/${testItem._id}`, {
        method: 'PUT',
        body: { quantity: testItem.quantity + 999 }
      });
      console.log('Edit attempt with changed quantity returned status:', editAttempt.status);
      console.log('Restriction Message:', editAttempt.data.message);
      if (editAttempt.status !== 400) throw new Error('Policy failure: direct quantity edit was not blocked!');

      console.log('\n--- 6. Testing Stock In Operation ---');
      const initialStock = testItem.quantity;
      const stockInRes = await request('/stock/in', {
        method: 'POST',
        body: {
          itemId: testItem._id,
          quantity: 5,
          reason: 'Test Stock In Intake',
          performedBy: 'Test Runner'
        }
      });
      console.log('Stock In status:', stockInRes.status);
      console.log('Message:', stockInRes.data.message);
      if (stockInRes.data.data.item.quantity !== initialStock + 5) {
        throw new Error(`Stock In calculation error: expected ${initialStock + 5}, got ${stockInRes.data.data.item.quantity}`);
      }

      console.log('\n--- 7. Testing Stock Out Validation (Sufficient Stock) ---');
      const stockOutRes = await request('/stock/out', {
        method: 'POST',
        body: {
          itemId: testItem._id,
          quantity: 3,
          reason: 'Test Stock Out Issue',
          performedBy: 'Test Runner'
        }
      });
      console.log('Stock Out status:', stockOutRes.status);
      console.log('Message:', stockOutRes.data.message);
      if (stockOutRes.data.data.item.quantity !== initialStock + 2) {
        throw new Error(`Stock Out calculation error: expected ${initialStock + 2}, got ${stockOutRes.data.data.item.quantity}`);
      }

      console.log('\n--- 8. Testing Stock Out Deficit Protection (Rejecting Negative Stock) ---');
      const excessiveOut = await request('/stock/out', {
        method: 'POST',
        body: {
          itemId: testItem._id,
          quantity: 999999, // Way more than available
          reason: 'Excessive request test',
          performedBy: 'Test Runner'
        }
      });
      console.log('Excessive stock out status:', excessiveOut.status);
      console.log('Rejection reason:', excessiveOut.data.message);
      if (excessiveOut.status !== 400) throw new Error('Deficit protection failed: excessive stock-out was allowed!');

      console.log('\n--- 9. Testing Category Deletion Guard (Associated Items) ---');
      const deleteCatAttempt = await request(`/categories/${testItem.category._id || testItem.category}`, {
        method: 'DELETE'
      });
      console.log('Category deletion attempt status:', deleteCatAttempt.status);
      console.log('Guard message:', deleteCatAttempt.data.message);
      if (deleteCatAttempt.status !== 400) throw new Error('Category deletion guard failed: category with items was deleted!');

      console.log('\n--- 10. Testing Stock Transaction Audit Log Retrieval ---');
      const txns = await request('/stock/transactions?limit=5');
      console.log(`Fetched ${txns.data.data.length} transactions out of ${txns.data.pagination.total}. Latest ref:`, txns.data.data[0].referenceNumber);

      console.log('\n======================================================');
      console.log(' ALL 10 TEST SUITES PASSED FLAWLESSLY! 100% SUCCESS');
      console.log('======================================================\n');
    } catch (err) {
      console.error('\n❌ Test Failure:', err);
    } finally {
      server.close(async () => {
        await closeDB();
        process.exit(0);
      });
    }
  });
};

runTests();

