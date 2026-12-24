export default {

  async fetch(request, env) {

    const url = new URL(request.url);

    if (url.pathname === "/api/generate" && request.method === "POST") {

      try {

        if (!env.GEMINI_API_KEY) {

          return Response.json(

            { error: "API Key belum dikonfigurasi." },

            { status: 500 }

          );

        }

        const { prompt } = await request.json();

        if (!prompt || typeof prompt !== "string") {

          return Response.json(

            { error: "Prompt tidak valid." },

            { status: 400 }

          );

        }

        const response = await fetch(

          "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent",

          {

            method: "POST",

            headers: {

              "Content-Type": "application/json",

              "x-goog-api-key": env.GEMINI_API_KEY

            },

            body: JSON.stringify({

              contents: [{

                role: "user",

                parts: [{ text: prompt }]

              }],

              generationConfig: {

                responseModalities: ["IMAGE"],

                imageConfig: { aspectRatio: "4:5" }

              }

            })

          }

        );

        const result = await response.json();

        if (!response.ok) {

          return Response.json(

            { error: result.error?.message || "Gemini API gagal." },

            { status: response.status }

          );

        }

        const part = result?.candidates?.[0]?.content?.parts?.find(

          p => p.inlineData?.data

        );

        if (!part) {

          return Response.json(

            { error: "Gambar tidak ditemukan." },

            { status: 502 }

          );

        }

        return Response.json({

          image: `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`

        });

      } catch (error) {

        return Response.json(

          { error: error.message },

          { status: 500 }

        );

      }

    }

    return env.ASSETS.fetch(request);

  }

};
