import { NextRequest, NextResponse } from "next/server";

// Simulated AI Backend for AlgoPrep
// In a real-world scenario, this would connect to an LLM like OpenAI, Anthropic, or a custom trained model.
export async function POST(req: NextRequest) {
  try {
    const { code, language, problemTitle } = await req.json();

    if (!code || !language) {
      return NextResponse.json({ error: "Code and language are required" }, { status: 400 });
    }

    // Simulate AI processing delay
    await new Promise((resolve) => setTimeout(resolve, 2500));

    // Basic heuristic to provide different mock responses based on code length/content
    let responseText = "";
    
    if (code.length < 50) {
      responseText = "It looks like you're just getting started! For **" + problemTitle + "**, try to think about the core data structure that would best fit this problem. Don't worry about syntax first, try to write down the pseudo-code for your approach.";
    } else if (code.includes("for") && code.includes("for")) {
      responseText = "You have nested loops in your code, which likely results in an **O(n²)** time complexity. While this might solve the problem, can you think of a way to optimize it to **O(n)** or **O(n log n)**? Consider using a Hash Map or a Two-Pointer technique if applicable.";
    } else if (code.includes("return")) {
      responseText = "You're on the right track! Make sure you are handling all edge cases. For instance, what happens if the input is empty or has only one element? Also, double-check your return type matches the expected output.";
    } else {
      responseText = "Your code is taking shape! As a hint for **" + problemTitle + "**, consider the time and space complexity trade-offs of your current approach. Often, allocating some extra space (like a Set or Map) can drastically reduce your time complexity.";
    }

    return NextResponse.json({
      hint: responseText,
      analysis: {
        timeComplexity: code.includes("for") && code.includes("for") ? "O(n²)" : "O(n)",
        spaceComplexity: "O(n)",
        confidenceScore: 0.89,
      }
    });
  } catch (error) {
    console.error("AI Hint error:", error);
    return NextResponse.json({ error: "Failed to generate AI hint" }, { status: 500 });
  }
}
