import OpenAI from "openai";

const openai = new OpenAI({
    apiKey: "552fd1e7b45f45d88c34c3291541742a.XU8BN0jMTei8bpof",
    baseURL: "https://open.bigmodel.cn/api/paas/v4/",
});

async function test() {
    try {
        const response = await openai.chat.completions.create({
            model: "glm-4-plus",
            messages: [{ role: "user", content: "Hello" }],
        });
        console.log("Success:");
        console.log(response.choices[0].message.content);
    } catch (error) {
        console.error("Error generating:");
        console.error(error);
    }
}

test();
