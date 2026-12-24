export async function onRequestPost({ request, env }) {

  try {

    // Pastikan API Key tersedia

    if (!env.GEMINI_API_KEY) {

      return Response.json(

        { error: "API Key Gemini belum dikonfigurasi." },

        { status: 500 }

      );

    }

    // Ambil prompt dari website

    const body = await request.json();

    const prompt = body.prompt;

    if (!prompt || typeof prompt !== "string") {

      return Response.json(

        { error: "Prompt tidak valid." },

        { status: 400 }

      );

    }

    // Kirim permintaan ke Gemini

    const apiUrl =

      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent";

    const response = await fetch(apiUrl, {

      method: "POST",

      headers: {

        "Content-Type": "application/json",

        "x-goog-api-key": env.GEMINI_API_KEY

      },

      body: JSON.stringify({

        contents: [

          {

            role: "user",

            parts: [

              { text: prompt }

            ]

          }

        ],

        generationConfig: {

          responseModalities: ["IMAGE"],

          imageConfig: {

            aspectRatio: "4:5"

          }

        }

      })

    });

    const result = await response.json();

    if (!response.ok) {

      return Response.json(

        {

          error: result.error?.message || "Gemini API gagal memproses gambar."

        },

        { status: response.status }

      );

    }

    // Ambil hasil gambar

    const imagePart = result?.candidates?.[0]?.content?.parts?.find(

      part => part.inlineData?.data

    );

    if (!imagePart) {

      return Response.json(

        { error: "Gemini tidak menghasilkan gambar." },

        { status: 502 }

      );

    }

    const mimeType = imagePart.inlineData.mimeType || "image/png";

    const image = `data:${mimeType};base64,${imagePart.inlineData.data}`;

    return Response.json({ image });

  } catch (error) {

    return Response.json(

      { error: error.message || "Terjadi kesalahan server." },

      { status: 500 }

    );

  }

}