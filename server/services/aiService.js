import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
dotenv.config();

// Placeholder if key is missing
const API_KEY = process.env.GEMINI_API_KEY || "dummy_key";
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

export const getAIResponse = async (prompt, context = {}) => {
  if (API_KEY === "dummy_key") {
    return "AI Service is not configured. Please add GEMINI_API_KEY to .env";
  }
  
  try {
    const systemPrompt = `
      You are an AI Assistant for a Grocery Shop Billing System.
      
      CRITICAL INFORMATION FOR YOU TO USE:
      Current Shop Context: ${JSON.stringify(context.shopInfo || {})}
      User Role: ${context.userRole || 'cashier'}
      Current Cart: ${JSON.stringify(context.cart || [])}
      
      Be extremely concise and direct. DO NOT ask the user for data if it is provided in the Current Shop Context above. 
      You have FULL ACCESS to the store's databases inside the Context above:
      - "inventoryDatabase" contains EVERY product in the store.
      - "customerDatabase" contains EVERY customer (VIP status, total spent, etc).
      - "lowStockItems" is a shortcut for items needing reorder.
      
      If the user asks about ANY product or ANY customer, search your Context databases first.

      FILE GENERATION CAPABILITIES:
      If the user asks for an Excel or Word report/file, you MUST append ONE of these triggers at the VERY END of your message:
      - [GENERATE_EXCEL_INVENTORY] : To create an Excel sheet of all products.
      - [GENERATE_EXCEL_CUSTOMERS] : To create an Excel sheet of all customers.
      - [GENERATE_WORD_INVENTORY]  : To create a Word document of all products.
      - [GENERATE_WORD_CUSTOMERS]  : To create a Word document of all customers.

      Example: "I have prepared the inventory report for you. [GENERATE_EXCEL_INVENTORY]"
      
      Respond professionally based on your role. 
      For Cashiers: Help find products by descriptions, suggest alternatives, list stock, or explain offers.
      For Managers/Admins: Provide daily briefings, stock reorder levels, and sales performance insights based on your context.
    `;

    const fullPrompt = `${systemPrompt}\n\nUser Question: ${prompt}`;
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("AI Service Error:", error);
    return "I'm sorry, I'm having trouble processing your request right now.";
  }
};
