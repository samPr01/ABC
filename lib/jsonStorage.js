// lib/jsonStorage.js
import fs from "fs";
import path from "path";

const dataDir = process.env.FS_DATA_DIR || "./data";

export function readData(file) {
  try {
    const filePath = path.join(dataDir, file);
    if (!fs.existsSync(filePath)) {
      return [];
    }
    const content = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(content);
  } catch (err) {
    console.error("Error reading data:", err);
    return [];
  }
}

export function writeData(file, data) {
  try {
    const filePath = path.join(dataDir, file);
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (err) {
    console.error("Error writing data:", err);
    return false;
  }
}
