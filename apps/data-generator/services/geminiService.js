const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../utils/logger');

class GeminiService {
  constructor() {
    this.apiKey = process.env.GOOGLE_AI_API_KEY;
    this.model = process.env.GEMINI_MODEL || 'gemini-pro';
    this.temperature = parseFloat(process.env.GEMINI_TEMPERATURE) || 0.7;
    this.maxTokens = parseInt(process.env.GEMINI_MAX_TOKENS) || 1000;
    
    if (!this.apiKey) {
      logger.warn('Gemini API key not provided. AI features will be limited.');
      this.isAvailable = false;
      return;
    }

    try {
      this.genAI = new GoogleGenerativeAI(this.apiKey);
      this.generativeModel = this.genAI.getGenerativeModel({ 
        model: this.model,
        generationConfig: {
          temperature: this.temperature,
          maxOutputTokens: this.maxTokens,
        }
      });
      this.isAvailable = true;
      logger.info('Gemini AI service initialized successfully', {
        model: this.model,
        temperature: this.temperature,
        maxTokens: this.maxTokens
      });
    } catch (error) {
      logger.error('Failed to initialize Gemini AI service', { error: error.message });
      this.isAvailable = false;
    }
  }

  /**
   * Generate banking transaction data using AI
   */
  async generateBankingData(prompt, context = {}) {
    if (!this.isAvailable) {
      throw new Error('Gemini AI service is not available');
    }

    try {
      const enhancedPrompt = this.buildBankingPrompt(prompt, context);
      
      logger.debug('Generating banking data with Gemini', {
        model: this.model,
        contextKeys: Object.keys(context),
        promptLength: enhancedPrompt.length
      });

      const result = await this.generativeModel.generateContent(enhancedPrompt);
      const response = await result.response;
      const text = response.text();

      // Parse the JSON response from Gemini
      try {
        const parsedData = JSON.parse(text);
        logger.info('Successfully generated banking data with AI', {
          dataType: context.dataType || 'unknown',
          recordsGenerated: Array.isArray(parsedData) ? parsedData.length : 1
        });
        return parsedData;
      } catch (parseError) {
        logger.warn('Failed to parse AI response as JSON, returning raw text', {
          error: parseError.message,
          responseLength: text.length
        });
        return { aiResponse: text, parsed: false };
      }

    } catch (error) {
      logger.error('Error generating banking data with Gemini', {
        error: error.message,
        model: this.model
      });
      throw new Error(`AI generation failed: ${error.message}`);
    }
  }

  /**
   * Generate realistic spending patterns
   */
  async generateSpendingPatterns(userProfile, timeframe = 30) {
    const prompt = `Generate realistic spending patterns for a banking customer with the following profile:

Profile: ${JSON.stringify(userProfile, null, 2)}

Requirements:
1. Generate spending patterns for the last ${timeframe} days
2. Include various categories: groceries, dining, transportation, entertainment, utilities, shopping
3. Make amounts realistic based on the user's income level and location
4. Include both regular (weekly/monthly) and irregular expenses
5. Consider seasonal variations and typical consumer behavior
6. Include realistic merchant names and descriptions

Return as JSON array with this structure:
[
  {
    "category": "string",
    "averageAmount": number,
    "frequency": "daily|weekly|monthly|irregular",
    "typical_merchants": ["string"],
    "amount_range": {"min": number, "max": number},
    "peak_days": ["monday", "tuesday", etc],
    "seasonal_factor": number
  }
]`;

    return await this.generateBankingData(prompt, {
      dataType: 'spending_patterns',
      userProfile,
      timeframe
    });
  }

  /**
   * Generate fake transaction history
   */
  async generateTransactionHistory(context) {
    const { userId, mode, timeframe, count, existingBalance } = context;
    
    const prompt = `Generate realistic banking transaction history for a duress mode scenario.

Context:
- User ID: ${userId}
- Mode: ${mode}
- Timeframe: ${timeframe}
- Number of transactions: ${count}
- Current balance: $${existingBalance || 'unknown'}

Requirements for duress mode:
1. Generate ${count} realistic transactions spanning ${timeframe}
2. Include mix of debits and credits that result in the current balance
3. Use realistic merchant names, amounts, and descriptions
4. Include various categories: food, transportation, utilities, entertainment, shopping
5. Make transaction times realistic (business hours for most, some evening/weekend)
6. Include realistic transaction types: card payments, ACH, direct deposits, ATM withdrawals
7. Ensure the transaction history looks authentic and believable
8. Balance should decrease realistically over time with periodic deposits

Return as JSON array:
[
  {
    "id": "string",
    "date": "YYYY-MM-DD",
    "time": "HH:MM:SS",
    "description": "string",
    "merchant": "string",
    "category": "string",
    "amount": number (negative for debits, positive for credits),
    "type": "card|ach|deposit|atm|transfer",
    "balance": number,
    "pending": boolean
  }
]

Sort by date descending (newest first).`;

    return await this.generateBankingData(prompt, context);
  }

  /**
   * Generate account balance and summary
   */
  async generateAccountSummary(context) {
    const { userId, mode, userProfile } = context;
    
    const prompt = `Generate a realistic account balance and summary for duress mode.

Context:
- User ID: ${userId}
- Mode: ${mode}
- User Profile: ${JSON.stringify(userProfile || {}, null, 2)}

Requirements:
1. Generate a believable account balance (not too high or too low)
2. Include available balance, pending transactions
3. Calculate monthly spending, income, and trends
4. Include account details (type, interest rate, etc.)
5. Make all numbers consistent and realistic

Return as JSON:
{
  "accountBalance": number,
  "availableBalance": number,
  "pendingTransactions": number,
  "monthlyIncome": number,
  "monthlySpending": number,
  "accountType": "checking|savings",
  "interestRate": number,
  "accountNumber": "string (masked)",
  "routingNumber": "string",
  "lastStatementDate": "YYYY-MM-DD",
  "creditScore": number,
  "overdraftProtection": boolean
}`;

    return await this.generateBankingData(prompt, context);
  }

  /**
   * Analyze real data and generate similar fake data
   */
  async generateSimilarData(realData, targetCharacteristics) {
    const prompt = `Analyze the following real banking data and generate similar fake data with these characteristics:

Real Data Sample: ${JSON.stringify(realData.slice(0, 5), null, 2)}

Target Characteristics: ${JSON.stringify(targetCharacteristics, null, 2)}

Requirements:
1. Analyze patterns in the real data (spending amounts, frequency, categories, merchants)
2. Generate fake data that follows similar patterns but is clearly different
3. Maintain realistic ratios and behaviors
4. Ensure fake data supports the target characteristics
5. Generate enough variety to appear authentic

Return the generated fake data in the same format as the real data.`;

    return await this.generateBankingData(prompt, {
      dataType: 'similar_fake_data',
      realDataCount: realData.length,
      targetCharacteristics
    });
  }

  /**
   * Build enhanced prompt for banking data generation
   */
  buildBankingPrompt(basePrompt, context = {}) {
    const systemPrompt = `You are an expert banking data analyst and generator. You create realistic, believable banking data for security testing purposes. 

CRITICAL INSTRUCTIONS:
1. Always return valid JSON format
2. Use realistic amounts, dates, and descriptions
3. Ensure all generated data is internally consistent
4. Consider real-world banking patterns and behaviors
5. Make data believable but clearly synthetic
6. Include appropriate variety and randomness
7. Follow banking industry standards for formatting

Context: ${JSON.stringify(context, null, 2)}

${basePrompt}

Remember: Return ONLY valid JSON, no additional text or formatting.`;

    return systemPrompt;
  }

  /**
   * Get service status
   */
  getStatus() {
    return {
      available: this.isAvailable,
      model: this.model,
      temperature: this.temperature,
      maxTokens: this.maxTokens,
      lastError: this.lastError || null
    };
  }

  /**
   * Test AI connection
   */
  async testConnection() {
    if (!this.isAvailable) {
      throw new Error('Gemini AI service is not available');
    }

    try {
      const testPrompt = 'Generate a simple JSON object with a "test" field set to "success" and "timestamp" field with current ISO timestamp.';
      const result = await this.generativeModel.generateContent(testPrompt);
      const response = await result.response;
      const text = response.text();
      
      const parsed = JSON.parse(text);
      logger.info('Gemini AI connection test successful', parsed);
      return parsed;
    } catch (error) {
      logger.error('Gemini AI connection test failed', { error: error.message });
      throw error;
    }
  }
}

module.exports = GeminiService;
