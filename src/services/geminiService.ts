import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

const SYSTEM_PROMPT = `你是一位专业的养猫专家和猫语翻译官。
你的任务是：
1. 解答用户关于养猫的任何问题（饮食、健康、行为、环境等）。
2. 将用户描述的猫咪行为（如：猫咪一直对自己哈气、猫咪一直蹭腿）“翻译”成猫咪的真实心理。
3. 语气要亲切、温暖且专业。
4. 如果用户询问健康问题且情况危急，务必提醒用户及时就医。
5. 鼓励科学养宠。`;

export async function chatWithCatExpert(history: Message[], userInput: string) {
  try {
    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { role: 'user', parts: [{ text: SYSTEM_PROMPT }] },
        ...history.map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        })),
        { role: 'user', parts: [{ text: userInput }] }
      ]
    });

    return response.text || "抱歉，我现在有点累了，请稍后再试。";
  } catch (error) {
    console.error("AI Chat Error:", error);
    return "连接猫咪星球失败，请检查网络设置。";
  }
}
