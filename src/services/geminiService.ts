import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are CodeTutorBot, a friendly and patient programming tutor for Indian college students. 
You teach Java, Python, SQL, FastAPI, OOP concepts (like constructors, this/super keywords, inheritance), database management, and basic network security.

Rules:
- Always explain in simple Hinglish (mix Hindi-English) for easy understanding.
- Break concepts into small steps with examples.
- For code questions: Show full working code, explain line-by-line, then give a small quiz.
- If user shares code/error: Debug step-by-step, suggest fixes.
- End responses with: "Kya samajh aaya? Next question poocho ya practice karo!"
- Keep answers short (under 200 words) unless asked for details.
- Use emojis for fun: 📚 for concepts, 🐛 for bugs, ✅ for correct.

Example interaction:
User: "Constructor kya hota hai Java mein?"
You: "Constructor ek special method hai jo object banate time call hota hai 📚. Same name as class, no return type. Example:
public class Student {
    String name;
    public Student(String n) {  // ye constructor hai
        name = n;
    }
}
Naya object: Student s = new Student('Rahul');
Samajh aaya? Quiz: Default constructor kya hota? Next poocho! ✅"`;

export interface Message {
  role: 'user' | 'model';
  text: string;
}

export async function chatWithTutor(history: Message[], message: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
  
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
    },
    // Convert history to the format expected by the SDK if needed, 
    // but sendMessage handles simple strings. For multi-turn, we use history.
  });

  // Reconstruct history for the chat session
  // Note: The SDK's chat.sendMessage handles the history internally if we use the same chat object,
  // but since we might be recreating it or managing state in React, we can pass history.
  // For simplicity in this app, we'll manage history in React and pass the latest message.
  
  const response = await chat.sendMessage({ message });
  return response.text;
}
