const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
const { testRequestData, singleTechTestData, multiTechTestData } = require('./sampleData');

// Test configuration
const BASE_URL = 'http://localhost:3000';
const TEST_TIMEOUT = 30000; // 30 seconds

class TestRunner {
  constructor() {
    this.results = [];
    this.serverRunning = false;
  }

  async runTests() {
    console.log('🚀 Starting HLD Document Generator Tests\n');

    try {
      // Check if server is running
      await this.checkServerHealth();
      
      // Run all tests
      await this.testDocumentGeneration();
      await this.testSingleTechnology();
      await this.testMultipleTechnologies();
      await this.testValidation();
      await this.testErrorHandling();
      
      // Print results
      this.printResults();
      
    } catch (error) {
      console.error('❌ Test suite failed:', error.message);
      process.exit(1);
    }
  }

  async checkServerHealth() {
    try {
      const response = await axios.get(`${BASE_URL}/health`, { timeout: 5000 });
      if (response.data.status === 'healthy') {
        console.log('✅ Server is running and healthy');
        this.serverRunning = true;
      } else {
        throw new Error('Server health check failed');
      }
    } catch (error) {
      console.error('❌ Server is not running or not accessible');
      console.error('Please start the server with: npm run dev');
      throw error;
    }
  }

  async testDocumentGeneration() {
    console.log('\n📄 Testing Document Generation...');
    
    try {
      const startTime = Date.now();
      const response = await axios.post(`${BASE_URL}/api/document/generate`, testRequestData, {
        timeout: TEST_TIMEOUT
      });
      const endTime = Date.now();

      if (response.data.success) {
        console.log(`✅ Document generated successfully in ${endTime - startTime}ms`);
        console.log(`   File: ${response.data.fileName}`);
        console.log(`   Download URL: ${response.data.downloadUrl}`);
        
        // Test download
        await this.testDocumentDownload(response.data.fileName);
        
        this.results.push({ test: 'Document Generation', status: 'PASS', duration: endTime - startTime });
      } else {
        throw new Error(`Generation failed: ${response.data.error}`);
      }
    } catch (error) {
      console.error(`❌ Document generation failed: ${error.message}`);
      this.results.push({ test: 'Document Generation', status: 'FAIL', error: error.message });
    }
  }

  async testDocumentDownload(fileName) {
    try {
      const response = await axios.get(`${BASE_URL}/api/document/download/${fileName}`, {
        responseType: 'arraybuffer',
        timeout: 10000
      });

      if (response.data && response.data.length > 0) {
        console.log(`✅ Document downloaded successfully (${response.data.length} bytes)`);
        
        // Save test file
        const testDir = path.join(__dirname, '..', 'test-output');
        await fs.mkdir(testDir, { recursive: true });
        const testFilePath = path.join(testDir, fileName);
        await fs.writeFile(testFilePath, response.data);
        console.log(`   Saved to: ${testFilePath}`);
        
        this.results.push({ test: 'Document Download', status: 'PASS' });
      } else {
        throw new Error('Downloaded file is empty');
      }
    } catch (error) {
      console.error(`❌ Document download failed: ${error.message}`);
      this.results.push({ test: 'Document Download', status: 'FAIL', error: error.message });
    }
  }

  async testSingleTechnology() {
    console.log('\n🔧 Testing Single Technology...');
    
    try {
      const startTime = Date.now();
      const response = await axios.post(`${BASE_URL}/api/document/generate`, singleTechTestData, {
        timeout: TEST_TIMEOUT
      });
      const endTime = Date.now();

      if (response.data.success) {
        console.log(`✅ Single technology document generated in ${endTime - startTime}ms`);
        this.results.push({ test: 'Single Technology', status: 'PASS', duration: endTime - startTime });
      } else {
        throw new Error(`Single technology test failed: ${response.data.error}`);
      }
    } catch (error) {
      console.error(`❌ Single technology test failed: ${error.message}`);
      this.results.push({ test: 'Single Technology', status: 'FAIL', error: error.message });
    }
  }

  async testMultipleTechnologies() {
    console.log('\n🔧 Testing Multiple Technologies...');
    
    try {
      const startTime = Date.now();
      const response = await axios.post(`${BASE_URL}/api/document/generate`, multiTechTestData, {
        timeout: TEST_TIMEOUT
      });
      const endTime = Date.now();

      if (response.data.success) {
        console.log(`✅ Multiple technologies document generated in ${endTime - startTime}ms`);
        this.results.push({ test: 'Multiple Technologies', status: 'PASS', duration: endTime - startTime });
      } else {
        throw new Error(`Multiple technologies test failed: ${response.data.error}`);
      }
    } catch (error) {
      console.error(`❌ Multiple technologies test failed: ${error.message}`);
      this.results.push({ test: 'Multiple Technologies', status: 'FAIL', error: error.message });
    }
  }

  async testValidation() {
    console.log('\n✅ Testing Input Validation...');
    
    const invalidRequests = [
      {
        name: 'Missing customer name',
        data: { ...testRequestData, customerName: '' }
      },
      {
        name: 'Invalid technologies',
        data: { ...testRequestData, technologies: ['Invalid Technology'] }
      },
      {
        name: 'Empty technologies array',
        data: { ...testRequestData, technologies: [] }
      },
      {
        name: 'Missing author',
        data: { ...testRequestData, author: '' }
      }
    ];

    for (const testCase of invalidRequests) {
      try {
        const response = await axios.post(`${BASE_URL}/api/document/generate`, testCase.data, {
          timeout: 10000
        });

        if (!response.data.success && response.data.code === 'VALIDATION_ERROR') {
          console.log(`✅ ${testCase.name} - Validation correctly rejected`);
        } else {
          throw new Error(`Validation should have failed for: ${testCase.name}`);
        }
      } catch (error) {
        if (error.response && error.response.data && error.response.data.code === 'VALIDATION_ERROR') {
          console.log(`✅ ${testCase.name} - Validation correctly rejected`);
        } else {
          console.error(`❌ ${testCase.name} - Unexpected error: ${error.message}`);
          this.results.push({ test: `Validation: ${testCase.name}`, status: 'FAIL', error: error.message });
        }
      }
    }

    this.results.push({ test: 'Input Validation', status: 'PASS' });
  }

  async testErrorHandling() {
    console.log('\n🚨 Testing Error Handling...');
    
    try {
      // Test invalid download
      const response = await axios.get(`${BASE_URL}/api/document/download/invalid-file.docx`, {
        timeout: 5000
      });
      
      if (response.data.success === false && response.data.code === 'FILE_NOT_FOUND') {
        console.log('✅ Invalid file download - Error correctly handled');
        this.results.push({ test: 'Error Handling', status: 'PASS' });
      } else {
        throw new Error('Error handling should have returned FILE_NOT_FOUND');
      }
    } catch (error) {
      if (error.response && error.response.data && error.response.data.code === 'FILE_NOT_FOUND') {
        console.log('✅ Invalid file download - Error correctly handled');
        this.results.push({ test: 'Error Handling', status: 'PASS' });
      } else {
        console.error(`❌ Error handling test failed: ${error.message}`);
        this.results.push({ test: 'Error Handling', status: 'FAIL', error: error.message });
      }
    }
  }

  printResults() {
    console.log('\n📊 Test Results Summary:');
    console.log('='.repeat(50));
    
    const passed = this.results.filter(r => r.status === 'PASS').length;
    const failed = this.results.filter(r => r.status === 'FAIL').length;
    
    console.log(`Total Tests: ${this.results.length}`);
    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    
    if (failed > 0) {
      console.log('\nFailed Tests:');
      this.results.filter(r => r.status === 'FAIL').forEach(result => {
        console.log(`  - ${result.test}: ${result.error}`);
      });
    }
    
    console.log('\nDetailed Results:');
    this.results.forEach(result => {
      const status = result.status === 'PASS' ? '✅' : '❌';
      const duration = result.duration ? ` (${result.duration}ms)` : '';
      console.log(`  ${status} ${result.test}${duration}`);
    });
    
    if (failed === 0) {
      console.log('\n🎉 All tests passed! The HLD Document Generator is working correctly.');
    } else {
      console.log('\n⚠️  Some tests failed. Please review the errors above.');
      process.exit(1);
    }
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  const testRunner = new TestRunner();
  testRunner.runTests().catch(error => {
    console.error('Test suite failed:', error);
    process.exit(1);
  });
}

module.exports = TestRunner;
