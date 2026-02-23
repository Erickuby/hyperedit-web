import OpenAI from "openai";

const openai = new OpenAI({
    apiKey: "e508ecf6a422026850c95fbd7e5be415.4c1x0W11H3YQfIin",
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
        console.error("Error:");
        console.error(error);
    }
}

test();
