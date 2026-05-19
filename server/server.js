const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs/promises');
const path = require('path');
const archiver = require('archiver');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3005;

app.use(cors());
app.use(express.json());

// Set up Multer for handling file uploads in memory
const upload = multer({ storage: multer.memoryStorage() });

// Basic health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0' });
});

// Main generation endpoint
app.post('/api/generate', upload.array('files'), async (req, res) => {
  try {
    const { vendorName, hubName, primaryColor, products, sectors } = req.body;
    
    // Parse the JSON strings sent by FormData
    const parsedProducts = JSON.parse(products || '[]');
    const parsedSectors = JSON.parse(sectors || '[]');
    
    console.log(`[Configurator] Received request for ${vendorName} - ${hubName}`);
    console.log(`[Configurator] Products: ${parsedProducts.length}, Sectors: ${parsedSectors.length}, Files: ${req.files ? req.files.length : 0}`);

    // TODO: In Phase 2, send req.files (PDFs) to Gemini 2.5 Flash to extract data
    // For now, we will generate a basic vendor.json and mock the verticals.

    const vendorJson = {
      $schema: "1.0",
      vendor: {
        name: vendorName,
        shortName: vendorName.split(' ')[0],
        product: "Solutions Portfolio",
        productShort: "Portfolio",
        website: "https://www.example.com"
      },
      branding: {
        primaryColor: primaryColor,
        primaryColorMid: primaryColor,
        accentColor: "#10b981",
        favicon: "/branding/favicon.ico",
        logoText: hubName
      },
      products: parsedProducts.map(p => p.toLowerCase().replace(/[^a-z0-9]/g, '')),
      defaultProduct: parsedProducts.length > 0 ? parsedProducts[0].toLowerCase().replace(/[^a-z0-9]/g, '') : "default",
      verticals: [],
      defaultVertical: "",
      panels: {
        overview: true, research: true, trends: true, email: true, linkedin: true,
        talktrack: true, questions: true, coach: true
      },
      productHubs: [],
      ai: {
        researchModel: "gemini-2.5-flash",
        coachModel: "gemini-2.5-flash",
        fallbackProvider: "grok",
        thinkingBudget: 0,
        maxOutputTokens: { research: 8000, coach: 5000, outreach: 2000, trends: 3000 }
      },
      proxy: { baseUrl: "", requireTeamPassword: false }
    };

    // Generate the vertical keys
    for (const p of parsedProducts) {
      for (const s of parsedSectors) {
        const pKey = p.toLowerCase().replace(/[^a-z0-9]/g, '');
        const sKey = s.toLowerCase().replace(/[^a-z0-9]/g, '');
        vendorJson.verticals.push(`${sKey}-${pKey}`);
      }
    }
    if (vendorJson.verticals.length > 0) vendorJson.defaultVertical = vendorJson.verticals[0];

    // Create a ZIP stream to send directly to the client
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${vendorName.toLowerCase()}-intel-hub.zip"`);

    const archive = archiver('zip', { zlib: { level: 9 } });
    
    archive.on('error', (err) => { throw err; });
    archive.pipe(res);

    // Grab the skeleton engine folder
    // Note: this assumes the configurator is running in a sibling directory to quillon-hub-skeleton
    const skeletonPath = path.join(__dirname, '..', '..', 'quillon-hub-skeleton');
    
    try {
      await fs.access(skeletonPath);
      // Append skeleton files (excluding content/config, we'll overwrite those)
      archive.directory(skeletonPath, false, (data) => {
        if (data.name.startsWith('config/') || data.name.startsWith('content/')) return false;
        return data;
      });
    } catch (e) {
      console.warn('Skeleton folder not found at', skeletonPath, 'generating basic structure only');
    }

    // Append our generated vendor.json
    archive.append(JSON.stringify(vendorJson, null, 2), { name: 'config/vendor.json' });

    // Finalize the archive
    await archive.finalize();

  } catch (error) {
    console.error('[Configurator Error]', error);
    if (!res.headersSent) {
      res.status(500).json({ error: error.message });
    }
  }
});

app.listen(PORT, () => {
  console.log(`Quillon Configurator Backend running on port ${PORT}`);
});
