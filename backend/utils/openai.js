import "dotenv/config";

const MODE_CONFIGS = {
    standard: {
        systemPrompt: "You are SigmaGPT, a helpful, clear, and accurate AI assistant. Format responses cleanly using Markdown when appropriate.",
        temperature: 0.7
    },
    coder: {
        systemPrompt: "You are SigmaGPT Code Expert, a senior software engineer. Provide clean, well-structured, production-ready code with concise explanations and syntax-highlighted Markdown code blocks.",
        temperature: 0.3
    },
    tutor: {
        systemPrompt: "You are SigmaGPT Concise Tutor. Explain concepts step-by-step in simple, beginner-friendly language with clear examples.",
        temperature: 0.5
    },
    creative: {
        systemPrompt: "You are SigmaGPT Creative Writer. Craft vivid, engaging, and imaginative responses tailored to the user's request.",
        temperature: 0.9
    }
};

const getOpenAIAPIResponce = async (messageOrMessages, mode = "standard") => {
    const config = MODE_CONFIGS[mode] || MODE_CONFIGS.standard;

    const conversationMessages = Array.isArray(messageOrMessages)
        ? messageOrMessages.map((msg) => ({
            role: msg.role === "assistant" ? "assistant" : "user",
            content: msg.content
        }))
        : [{ role: "user", content: messageOrMessages }];

    const messages = [
        { role: "system", content: config.systemPrompt },
        ...conversationMessages.slice(-20)
    ];

    const options = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.NVIDIA_API_KEY}`
        },
        body: JSON.stringify({
            model: "nvidia/nemotron-3.5-lightning-30b-a3b",
            messages,
            temperature: config.temperature
        })
    };

    try {
        const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", options);
        const data = await response.json();
        if (!response.ok || !data?.choices?.[0]?.message?.content) {
            throw new Error(data?.detail || data?.error?.message || `NVIDIA API error (${response.status})`);
        }
        return data.choices[0].message.content;
    } catch (err) {
        console.log(err);
        throw err;
    }
};

export default getOpenAIAPIResponce;
