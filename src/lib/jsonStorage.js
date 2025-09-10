const fs = require('fs');
const path = require('path');

// Path to the data.json file at project root
const DATA_FILE_PATH = path.join(process.cwd(), 'data.json');

/**
 * Reads data from data.json file
 * Creates the file with default structure if it doesn't exist
 * @returns {Object} Parsed JSON data
 */
function readData() {
  try {
    // Check if data.json exists
    if (!fs.existsSync(DATA_FILE_PATH)) {
      // Create default structure if file doesn't exist
      const defaultData = {
        "users": []
      };
      
      // Write default data to file
      fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(defaultData, null, 2), 'utf8');
      return defaultData;
    }
    
    // Read and parse existing file
    const fileContent = fs.readFileSync(DATA_FILE_PATH, 'utf8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error('Error reading data.json:', error);
    
    // Return default structure on error
    const defaultData = {
      "users": []
    };
    
    try {
      // Try to write default data
      fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(defaultData, null, 2), 'utf8');
    } catch (writeError) {
      console.error('Error creating default data.json:', writeError);
    }
    
    return defaultData;
  }
}

/**
 * Writes data to data.json file
 * Overwrites the entire file with formatted JSON (2 spaces indentation)
 * @param {Object} data - Data object to write to file
 * @returns {boolean} Success status
 */
function writeData(data) {
  try {
    // Write data to file with 2-space formatting
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing to data.json:', error);
    return false;
  }
}

module.exports = {
  readData,
  writeData
};
