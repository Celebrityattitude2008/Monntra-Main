import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.EXPO_PUBLIC_GEMINI_API_KEY || '');

interface Transaction {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
}

interface BudgetAdvice {
  tip: string;
  emoji: string;
}

export async function getBudgetAdvice({
  name,
  budget,
  spent,
  transactions,
}: {
  name: string;
  budget: number;
  spent: number;
  transactions: Transaction[];
}): Promise<BudgetAdvice[]> {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const categoryBreakdown = transactions.reduce(
    (acc: Record<string, number>, tx) => {
      acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
      return acc;
    },
    {}
  );

  const prompt = `You are a friendly financial advisor for Nigerian university students.
Student: ${name}
Monthly Budget: ₦${budget.toLocaleString()}
Amount Spent: ₦${spent.toLocaleString()}
Remaining: ₦${Math.max(budget - spent, 0).toLocaleString()}
Spending by category: ${JSON.stringify(categoryBreakdown)}

Give 3 short, practical, specific money-saving tips tailored to Nigerian student life.
Keep each tip under 2 sentences. Be encouraging and use Nigerian context (mention things like data bundles, campus food, transport etc).
Format as a JSON array of objects with "tip" and "emoji" fields. Return ONLY valid JSON, no markdown.`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(clean);
  } catch {
    return [
      { emoji: '💡', tip: 'Cook more meals in your hostel to cut food spending by up to 60% compared to campus restaurants.' },
      { emoji: '📶', tip: 'Buy weekly data bundles instead of daily — they offer much better value for your naira.' },
      { emoji: '🚌', tip: 'Use campus shuttles or share rides with coursemates to reduce your transport costs.' },
    ];
  }
}

export async function chatWithAI({
  message,
  name,
  budget,
  spent,
  transactions,
}: {
  message: string;
  name: string;
  budget: number;
  spent: number;
  transactions: Transaction[];
}): Promise<string> {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const categoryBreakdown = transactions.reduce(
    (acc: Record<string, number>, tx) => {
      acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
      return acc;
    },
    {}
  );

  const prompt = `You are Montra AI, a friendly financial assistant for Nigerian university students.
Student context - Name: ${name}, Budget: ₦${budget.toLocaleString()}, Spent: ₦${spent.toLocaleString()}, Remaining: ₦${Math.max(budget - spent, 0).toLocaleString()}, Spending: ${JSON.stringify(categoryBreakdown)}.

Student asks: "${message}"

Reply in 2-3 short sentences. Be practical, friendly, and use Nigerian context when relevant. Do not use markdown formatting.`;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch {
    return "I'm having trouble connecting right now. Please check your internet connection and try again.";
  }
}
