import { getAIResponse } from '../services/aiService.js';
import ChatSession from '../models/ChatSession.js';
import { generateExcelReport, generateWordReport } from '../services/fileService.js';
import Product from '../models/Product.js';
import Customer from '../models/Customer.js';

export const handleAIChat = async (req, res) => {
  try {
    const { message, context } = req.body;
    const userId = req.user.userId;

    // Get response from Gemini
    const aiText = await getAIResponse(message, {
      ...context,
      userRole: req.user.role
    });

    // 2. Intercept File Generation Triggers
    let finalAiText = aiText;
    const baseURL = `${req.protocol}://${req.get('host')}`;

    // Handle Excel Triggers
    if (finalAiText.includes('[GENERATE_EXCEL_INVENTORY]')) {
      const products = await Product.find({}, 'name stock price sku unit category');
      const fileUrl = await generateExcelReport('inventory', products);
      finalAiText = finalAiText.replace('[GENERATE_EXCEL_INVENTORY]', `\n\n**[Download Excel Inventory Report](${baseURL}${fileUrl})**`);
    }
    if (finalAiText.includes('[GENERATE_EXCEL_CUSTOMERS]')) {
      const customers = await Customer.find({}, 'name email phone status visits totalSpent lastVisit');
      const fileUrl = await generateExcelReport('customers', customers);
      finalAiText = finalAiText.replace('[GENERATE_EXCEL_CUSTOMERS]', `\n\n**[Download Excel Customer Report](${baseURL}${fileUrl})**`);
    }

    // Handle Word Triggers
    if (finalAiText.includes('[GENERATE_WORD_INVENTORY]')) {
      const products = await Product.find({}, 'name stock price sku unit category');
      const fileUrl = await generateWordReport('inventory', products);
      finalAiText = finalAiText.replace('[GENERATE_WORD_INVENTORY]', `\n\n**[Download Word Inventory Report](${baseURL}${fileUrl})**`);
    }
    if (finalAiText.includes('[GENERATE_WORD_CUSTOMERS]')) {
      const customers = await Customer.find({}, 'name email phone status visits totalSpent lastVisit');
      const fileUrl = await generateWordReport('customers', customers);
      finalAiText = finalAiText.replace('[GENERATE_WORD_CUSTOMERS]', `\n\n**[Download Word Customer Report](${baseURL}${fileUrl})**`);
    }

    // Save to history (optimized: find last session or create)
    let session = await ChatSession.findOne({ userId }).sort({ updatedAt: -1 });
    if (!session || (Date.now() - session.updatedAt > 1000 * 60 * 60)) { // New session if > 1hr old
      session = new ChatSession({ userId, messages: [] });
    }
    
    session.messages.push({ role: 'user', content: message });
    session.messages.push({ role: 'assistant', content: finalAiText });
    await session.save();

    res.json({ reply: finalAiText });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getHistory = async (req, res) => {
    try {
        const session = await ChatSession.findOne({ userId: req.user.userId }).sort({ updatedAt: -1 });
        res.json(session ? session.messages : []);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
