/**
 * Analyze PDF reports and extract data
 */

const PDFParser = require('pdf-parse');
const fs = require('fs');
const path = require('path');

async function analyzePDFs() {
  console.log("📊 Analyzing PDF reports...\n");

  try {
    const reportsDir = path.join(__dirname, 'professional_reports');
    const pdfFiles = fs.readdirSync(reportsDir).filter(f => f.endsWith('.pdf'));

    console.log(`Found ${pdfFiles.length} PDF files\n`);

    for (const pdfFile of pdfFiles) {
      const pdfPath = path.join(reportsDir, pdfFile);
      console.log(`📄 ${pdfFile}`);
      
      try {
        const dataBuffer = fs.readFileSync(pdfPath);
        const data = await PDFParser(dataBuffer);
        
        console.log(`   Pages: ${data.numpages}`);
        console.log(`   Size: ${(dataBuffer.length / 1024).toFixed(2)} KB`);
        
        // Extract scores if available
        const scoreMatch = data.text.match(/(\d+\.?\d*)\s*\/\s*10/);
        if (scoreMatch) {
          console.log(`   Score: ${scoreMatch[1]}/10`);
        }
      } catch (error) {
        console.log(`   ❌ Error: ${error.message}`);
      }
      console.log();
    }

    console.log("✅ Analysis complete!");
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

analyzePDFs();
